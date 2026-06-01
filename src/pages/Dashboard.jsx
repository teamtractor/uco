import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { getAllInventoryUnits, deleteInventoryUnit } from "@/api/recon";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  PlusCircle, ChevronUp, ChevronDown, ChevronsUpDown, Filter, RefreshCw,
  Upload, Layers, ChevronRight, Tag, Package, Zap, Search, Trash2, Database
} from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";
import ColumnCustomizer, { useColumnConfig } from "../components/dashboard/ColumnCustomizer";
import ScanFindModal from "../components/dashboard/ScanFindModal";
import BatchPrintModal from "../components/dashboard/BatchPrintModal";
import ScanStatisticsPanel from "../components/dashboard/ScanStatisticsPanel";
import DeleteSelectedModal from "../components/dashboard/DeleteSelectedModal";
import ExportDropdown from "../components/dashboard/ExportDropdown";
import BulkEditModal from "../components/dashboard/BulkEditModal";

// Airtable status values mapped to badge colors
const STATUS_COLORS = {
  "Awaiting Inspection":  "bg-yellow-100 text-yellow-800",
  "Inspection Needed":    "bg-yellow-100 text-yellow-800",
  "Intake Needed":        "bg-orange-100 text-orange-800",
  "In Recon":             "bg-orange-100 text-orange-800",
  "Recon Needed":         "bg-red-100 text-red-700",
  "Ready for Photos":     "bg-purple-100 text-purple-800",
  "Ready for Sale":       "bg-green-100 text-green-800",
  "Retail Ready":         "bg-green-100 text-green-800",
  "Listed":               "bg-blue-100 text-blue-800",
  "Listed-Active":        "bg-blue-100 text-blue-800",
  "Under Contract":       "bg-indigo-100 text-indigo-800",
  "Sold":                 "bg-gray-200 text-gray-500",
  "Archived":             "bg-gray-100 text-gray-400",
  "Wholesale":            "bg-red-100 text-red-700",
  "Received":             "bg-gray-100 text-gray-700",
};

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return <ChevronsUpDown className="w-3 h-3 text-gray-400 ml-1 inline" />;
  return sortDir === "asc"
    ? <ChevronUp className="w-3 h-3 text-blue-600 ml-1 inline" />
    : <ChevronDown className="w-3 h-3 text-blue-600 ml-1 inline" />;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [units, setUnits]       = useState([]);
  const [scanLogs, setScanLogs] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [dataSource, setDataSource] = useState(null);
  const [loadError, setLoadError]   = useState(null);

  const [filterStatus, setFilterStatus]   = useState("All");
  const [filterFamily, setFilterFamily]   = useState("All");
  const [filterType, setFilterType]       = useState("All");
  const [sortField, setSortField]         = useState("stock_number");
  const [sortDir, setSortDir]             = useState("asc");
  const [groupBy, setGroupBy]             = useState(null);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [selectedIds, setSelectedIds]     = useState([]);
  const [showDeleteModal, setShowDeleteModal]     = useState(false);
  const [showBulkEditModal, setShowBulkEditModal] = useState(false);
  const [showScanModal, setShowScanModal]         = useState(false);
  const [showBatchPrintModal, setShowBatchPrintModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [staleFilterActive, setStaleFilterActive] = useState(false);
  const [staleLastScanMap, setStaleLastScanMap]   = useState({});
  const [userRole, setUserRole] = useState("admin");
  const { columns: colDefs, visible: visibleCols, toggleVisible, reorder } = useColumnConfig();

  useEffect(() => {
    base44.auth.me().then(u => setUserRole(u?.role || "user"));
  }, []);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [sbUnits, scanData] = await Promise.all([
        getAllInventoryUnits(),
        base44.entities.ScanLog.list(),
      ]);
      setUnits(sbUnits);
      setScanLogs(scanData || []);
      setDataSource({ name: "Supabase public.inventory_units", count: sbUnits.length });
    } catch (e) {
      setLoadError(e.message || "Failed to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSelected = async () => {
    for (const id of selectedIds) {
      try {
        await deleteInventoryUnit(id);
      } catch (_) {}
    }
    setShowDeleteModal(false);
    setSelectedIds([]);
    await loadData();
  };

  const lastScanMap = useMemo(() => {
    const map = {};
    scanLogs.forEach(log => {
      // match by unit_card_id stored on Supabase unit
      const uid = log.unit_card_id;
      if (!uid) return;
      if (!map[uid] || new Date(log.scanned_at) > new Date(map[uid])) map[uid] = log.scanned_at;
    });
    return map;
  }, [scanLogs]);

  const daysInStock = (unit) => {
    if (!unit.acquisition_date) return null;
    return differenceInDays(new Date(), parseISO(unit.acquisition_date));
  };

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  // Unique filter options computed from data
  const allStatuses = useMemo(() => [...new Set(units.map(u => u.current_status).filter(Boolean))].sort(), [units]);
  const allFamilies = useMemo(() => [...new Set(units.map(u => u.equipment_family).filter(Boolean))].sort(), [units]);
  const allTypes    = useMemo(() => {
    if (filterFamily === "All") return [...new Set(units.map(u => u.equipment_type_name).filter(Boolean))].sort();
    return [...new Set(units.filter(u => u.equipment_family === filterFamily).map(u => u.equipment_type_name).filter(Boolean))].sort();
  }, [units, filterFamily]);

  const filtered = useMemo(() => {
    let data = [...units];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      data = data.filter(u =>
        (u.stock_number || "").toLowerCase().includes(q) ||
        (u.make || "").toLowerCase().includes(q) ||
        (u.model || "").toLowerCase().includes(q) ||
        (u.serial_pin_vin || "").toLowerCase().includes(q) ||
        (u.equipment_type_name || "").toLowerCase().includes(q) ||
        (u.equipment_family || "").toLowerCase().includes(q)
      );
    }
    if (filterStatus !== "All") data = data.filter(u => u.current_status === filterStatus);
    if (filterFamily !== "All") data = data.filter(u => u.equipment_family === filterFamily);
    if (filterType   !== "All") data = data.filter(u => u.equipment_type_name === filterType);
    if (staleFilterActive) {
      data = data.filter(u => {
        const last = staleLastScanMap[u.unit_card_id || u.id];
        if (!last) return true;
        return differenceInDays(new Date(), parseISO(last)) >= 30;
      });
    }
    data.sort((a, b) => {
      let av = a[sortField], bv = b[sortField];
      if (sortField === "days_in_stock") { av = daysInStock(a) ?? 9999; bv = daysInStock(b) ?? 9999; }
      if (av == null) av = ""; if (bv == null) bv = "";
      if (typeof av === "string") av = av.toLowerCase();
      if (typeof bv === "string") bv = bv.toLowerCase();
      return av < bv ? (sortDir === "asc" ? -1 : 1) : av > bv ? (sortDir === "asc" ? 1 : -1) : 0;
    });
    return data;
  }, [units, searchQuery, filterStatus, filterFamily, filterType, sortField, sortDir, staleFilterActive, staleLastScanMap]);

  const statusCounts = useMemo(() => {
    const map = {};
    units.forEach(u => { map[u.current_status] = (map[u.current_status] || 0) + 1; });
    return map;
  }, [units]);

  const stats = useMemo(() => {
    const active = units.filter(u => !["Sold", "Archived"].includes(u.current_status));
    const withAcq = units.filter(u => u.acquisition_date);
    const avgDays = withAcq.length
      ? Math.round(withAcq.reduce((s, u) => s + (daysInStock(u) || 0), 0) / withAcq.length)
      : 0;
    return {
      total:      units.length,
      active:     active.length,
      inRecon:    units.filter(u => u.current_status === "In Recon").length,
      readyPhoto: units.filter(u => u.current_status === "Ready for Photos" || u.sub_status === "Ready for Photos").length,
      readySale:  units.filter(u => ["Ready for Sale", "Retail Ready"].includes(u.current_status)).length,
      listed:     units.filter(u => ["Listed", "Listed-Active"].includes(u.current_status)).length,
      sold:       units.filter(u => u.current_status === "Sold").length,
      avgDays,
    };
  }, [units]);

  const renderCell = (key, unit) => {
    switch (key) {
      case "photo_thumbnail": {
        const url = (unit.photo_urls || [])[0];
        return url
          ? <img src={url} alt="" className="w-14 h-10 object-cover rounded border border-gray-200" />
          : <div className="w-14 h-10 bg-gray-100 rounded border border-gray-200 flex items-center justify-center text-gray-300 text-xs">—</div>;
      }
      case "photos": {
        const url = (unit.photo_urls || [])[0];
        const count = (unit.photo_urls || []).length;
        return (
          <div className="flex items-center gap-2">
            {url
              ? <img src={url} alt="" className="w-10 h-8 object-cover rounded border border-gray-200 shrink-0" />
              : <div className="w-10 h-8 bg-gray-100 rounded border border-gray-200 shrink-0" />}
            {count > 0 && <span className="text-xs font-semibold text-green-600">{count}</span>}
          </div>
        );
      }
      case "stock_number":
        return <span className="font-mono text-lg font-black text-blue-900 tracking-wide">{unit.stock_number || <span className="text-gray-400 font-normal text-xs">—</span>}</span>;
      case "year":
        return <span className="text-gray-800">{unit.year || unit.model_year || "—"}</span>;
      case "make":
        return <span className="text-gray-800 font-medium">{unit.make || "—"}</span>;
      case "model":
        return <span className="text-gray-800">{unit.model || "—"}</span>;
      case "equipment_class":
      case "equipment_category":
      case "equipment_type":
        return <span className="text-gray-600 text-xs">{unit.equipment_type_name || unit.equipment_type || unit.equipment_family || "—"}</span>;
      case "current_status":
        return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[unit.current_status] || "bg-gray-100 text-gray-600"}`}>{unit.current_status || "—"}</span>;
      case "days_in_stock": {
        const d = daysInStock(unit);
        return d !== null
          ? <span className={`tabular-nums ${d > 90 ? "text-red-600 font-semibold" : "text-gray-700"}`}>{d}d</span>
          : <span className="text-gray-400">—</span>;
      }
      case "purchase_trade_value":
        return <span className="text-gray-800 tabular-nums">{unit.purchase_trade_value ? `$${parseFloat(unit.purchase_trade_value).toLocaleString()}` : "—"}</span>;
      case "total_cost_basis": {
        const t = (parseFloat(unit.purchase_trade_value) || 0) + (parseFloat(unit.transport_cost) || 0) + (parseFloat(unit.other_costs) || 0);
        return <span className="text-gray-800 tabular-nums">{t > 0 ? `$${t.toLocaleString()}` : "—"}</span>;
      }
      case "serial_vin":
        return <span className="font-mono text-xs text-gray-700">{unit.serial_pin_vin || unit.serial_number || <span className="text-gray-300">—</span>}</span>;
      case "condition":
        return <span className="text-gray-700 text-xs">{unit.condition || "—"}</span>;
      case "hours_mileage":
        return <span className="text-gray-700">{unit.current_hours ?? "—"}</span>;
      case "location_lot_bay": {
        const loc = unit.location_lot_bay ||
          [unit.location_aisle, unit.location_slot].filter(Boolean).join("-") || null;
        return <span className="text-gray-700 text-xs">{loc || "—"}</span>;
      }
      case "source_type":
        return <span className="text-gray-700 text-xs">{unit.source_type || "—"}</span>;
      case "acquisition_date":
        return <span className="text-gray-700 text-xs tabular-nums">{unit.acquisition_date || "—"}</span>;
      case "last_scanned": {
        const key = unit.unit_card_id || unit.id;
        const last = lastScanMap[key];
        if (!last) return <span className="text-gray-400 text-xs">Never</span>;
        const d = differenceInDays(new Date(), parseISO(last));
        const color = d > 30 ? "text-red-600 font-semibold" : d > 7 ? "text-yellow-600" : "text-green-600";
        return <span className={`text-xs tabular-nums ${color}`}>{d}d ago</span>;
      }
      case "milestone_retail_ready":
        return <span className="text-gray-400 text-xs">—</span>;
      case "qr_status":
        return <span className="text-gray-300 text-xs">—</span>;
      default:
        return <span className="text-gray-700">{unit[key] ?? "—"}</span>;
    }
  };

  // Supabase units passed as-is to ScanStatisticsPanel (it reads unit.id which maps to unit_card_id for scan matching)
  const unitsForScan = useMemo(() => units.map(u => ({ ...u, id: u.unit_card_id || u.id })), [units]);

  return (
    <div>
      {showDeleteModal && (
        <DeleteSelectedModal
          count={selectedIds.length}
          onConfirm={handleDeleteSelected}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}

      {/* Page header */}
      <div className="mb-4">
        <div className="mb-2">
          <h1 className="text-xl font-bold text-gray-900">Inventory List</h1>
          <p className="text-sm text-gray-500 mt-0.5">{units.length} units · Tractor Ranch Phoenix</p>
        </div>

        {/* Diagnostic source banner */}
        {dataSource && (
          <div className="mb-3 flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-lg text-xs text-indigo-700">
            <Database className="w-3.5 h-3.5 shrink-0" />
            <span>Source: <strong>{dataSource.name}</strong> · <strong>{dataSource.count}</strong> rows</span>
          </div>
        )}
        {loadError && (
          <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            ⚠ Load error: {loadError}
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <ColumnCustomizer columns={colDefs} visible={visibleCols} toggleVisible={toggleVisible} reorder={reorder} />
          <ExportDropdown
            units={filtered}
            categoryMap={{}}
            typeMap={{}}
            filterStatus={filterStatus}
            filterCategory={filterFamily}
            filterType={filterType}
            filterMissingPhotos={false}
          />
          <button
            onClick={() => navigate(createPageUrl("ReceivingStation"))}
            className="h-9 px-4 bg-white border border-[#E2E8F0] text-[#334155] rounded-md text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F8FAFC] hover:border-[#94A3B8] transition-colors whitespace-nowrap shrink-0"
          >
            <Package className="w-4 h-4 text-[#64748B]" /> Receiving Station
          </button>
          <button
            onClick={() => navigate(createPageUrl("QRLabelManagement"))}
            className="h-9 px-4 bg-white border border-[#E2E8F0] text-[#334155] rounded-md text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F8FAFC] hover:border-[#94A3B8] transition-colors whitespace-nowrap shrink-0"
          >
            <Tag className="w-4 h-4 text-[#64748B]" /> Print QR Labels
          </button>
          <button
            onClick={() => navigate(createPageUrl("ScanFindUnit"))}
            className="h-9 px-4 bg-white border border-[#E2E8F0] text-[#334155] rounded-md text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F8FAFC] hover:border-[#94A3B8] transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="w-4 h-4 text-[#64748B]" /> Scan / Find Unit
          </button>
          <button
            onClick={() => navigate(createPageUrl("ImportUnits"))}
            className="h-9 px-4 bg-white border border-[#E2E8F0] text-[#334155] rounded-md text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F8FAFC] hover:border-[#94A3B8] transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4 text-[#64748B]" /> Import Units
          </button>
          {selectedIds.length > 0 && (
            <button
              onClick={() => setShowBulkEditModal(true)}
              className="h-9 px-4 bg-[#0D2137] text-white rounded-md text-sm font-medium inline-flex items-center gap-2 hover:bg-[#1B3A5C] transition-colors whitespace-nowrap shrink-0"
            >
              Edit Selected ({selectedIds.length})
            </button>
          )}
          {selectedIds.length > 0 && userRole === "admin" && (
            <button
              onClick={() => setShowDeleteModal(true)}
              className="h-9 px-4 bg-white border border-[#EF4444] text-[#EF4444] rounded-md text-sm font-medium inline-flex items-center gap-2 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-4 h-4" /> Delete Selected ({selectedIds.length})
            </button>
          )}
          <Link
            to="/CreateUnit"
            className="h-9 px-4 bg-[#0D2137] text-white rounded-md text-sm font-medium inline-flex items-center gap-2 hover:bg-[#1B3A5C] transition-colors whitespace-nowrap shrink-0 ml-auto"
          >
            <PlusCircle className="w-4 h-4" /> New Unit Card
          </Link>
        </div>
      </div>

      {/* Scan Statistics Panel */}
      <ScanStatisticsPanel
        units={unitsForScan}
        onStaleUnitsFilter={(lsm) => { setStaleLastScanMap(lsm); setStaleFilterActive(true); }}
      />

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-4">
        {[
          { label: "Total Units",     value: stats.total,      color: "text-gray-900" },
          { label: "Active",          value: stats.active,     color: "text-blue-700" },
          { label: "In Recon",        value: stats.inRecon,    color: "text-orange-600" },
          { label: "Ready for Photos", value: stats.readyPhoto, color: "text-purple-700" },
          { label: "Ready for Sale",  value: stats.readySale,  color: "text-green-700" },
          { label: "Listed",          value: stats.listed,     color: "text-emerald-600" },
          { label: "Sold",            value: stats.sold,       color: "text-gray-500" },
          { label: "Avg Days",        value: stats.avgDays ? `${stats.avgDays}d` : "—", color: "text-indigo-700" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded border border-gray-200 px-3 py-2.5">
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-500 mt-0.5 leading-tight">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded border border-gray-200 px-4 py-3 mb-3 flex flex-wrap items-center gap-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search stock #, make, model, serial..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 w-64"
          />
        </div>
        <Filter className="w-4 h-4 text-gray-400 shrink-0" />
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-500 whitespace-nowrap">Status:</label>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="text-sm border border-gray-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500">
            <option value="All">All ({units.length})</option>
            {allStatuses.map(s => <option key={s} value={s}>{s} ({statusCounts[s] || 0})</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-500 whitespace-nowrap">Family:</label>
          <select value={filterFamily} onChange={e => { setFilterFamily(e.target.value); setFilterType("All"); }}
            className="text-sm border border-gray-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500">
            <option value="All">All</option>
            {allFamilies.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-500 whitespace-nowrap">Type:</label>
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            className="text-sm border border-gray-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            disabled={false}>
            <option value="All">All Types</option>
            {allTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#E2E8F0] text-xs font-medium text-[#64748B]">
          <Layers className="w-3.5 h-3.5" />
          Group by:
          <button onClick={() => setGroupBy(null)} className={!groupBy ? "font-bold text-[#0D2137]" : ""}>None</button> /
          <button onClick={() => setGroupBy("family")} className={groupBy === "family" ? "font-bold text-[#0D2137]" : ""}>Family</button> /
          <button onClick={() => setGroupBy("type")} className={groupBy === "type" ? "font-bold text-[#0D2137]" : ""}>Type</button>
        </div>
        {staleFilterActive && (
          <button onClick={() => { setStaleFilterActive(false); setStaleLastScanMap({}); }}
            className="px-2 py-1 text-xs bg-red-100 text-red-700 border border-red-300 rounded hover:bg-red-200">
            Clear Stale Filter
          </button>
        )}
        <button onClick={loadData} className="ml-auto flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700">
          <RefreshCw className="w-3 h-3" /> Refresh
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto w-full" style={{ WebkitOverflowScrolling: "touch", maxHeight: "calc(100vh - 340px)", overflowY: "auto" }}>
          {(() => {
            const activeCols = colDefs.filter(c => visibleCols.has(c.key));
            const allFilteredIds = filtered.map(u => u.id);
            const allSelected = allFilteredIds.length > 0 && allFilteredIds.every(id => selectedIds.includes(id));

            const thead = (
              <thead style={{ backgroundColor: "#0D2137" }}>
                <tr>
                  <th className="px-3 py-2.5 w-8">
                    <input type="checkbox" checked={allSelected}
                      onChange={e => setSelectedIds(e.target.checked ? allFilteredIds : [])}
                      className="w-3.5 h-3.5 accent-white cursor-pointer" />
                  </th>
                  {activeCols.map(col => (
                    <th key={col.key}
                      className="px-3 py-2.5 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider cursor-pointer select-none whitespace-nowrap hover:text-white"
                      onClick={() => handleSort(col.sortField)}>
                      {col.label}<SortIcon field={col.sortField} sortField={sortField} sortDir={sortDir} />
                    </th>
                  ))}
                  <th className="px-3 py-2.5 sticky right-0" style={{ backgroundColor: "#0D2137" }} />
                </tr>
              </thead>
            );

            const renderRow = (unit) => (
              <tr key={unit.id} className={`hover:bg-gray-50 transition-colors ${selectedIds.includes(unit.id) ? "bg-blue-50" : ""}`}>
                <td className="px-3 py-2.5 w-8">
                  <input type="checkbox" checked={selectedIds.includes(unit.id)}
                    onChange={e => setSelectedIds(ids => e.target.checked ? [...ids, unit.id] : ids.filter(i => i !== unit.id))}
                    className="w-3.5 h-3.5 accent-blue-600 cursor-pointer" />
                </td>
                {activeCols.map(col => (
                  <td key={col.key} className="px-3 py-2.5">{renderCell(col.key, unit)}</td>
                ))}
                <td className="px-3 py-2.5 sticky right-0 bg-white shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.08)]">
                  <Link to={`/UsedUnitDetail?id=${unit.id}`}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap">
                    Open →
                  </Link>
                </td>
              </tr>
            );

            if (loading) return (
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                {thead}
                <tbody className="divide-y divide-gray-100">
                  {Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      {Array(activeCols.length + 2).fill(0).map((_, j) => (
                        <td key={j} className="px-3 py-3"><div className="h-3 bg-gray-100 rounded w-20" /></td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            );

            if (!loading && units.length === 0) return (
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                {thead}
                <tbody>
                  <tr>
                    <td colSpan={activeCols.length + 2} className="px-4 py-12 text-center text-gray-400 text-sm">
                      {loadError
                        ? `Error loading data: ${loadError}`
                        : "No inventory units found in Supabase. Go to Airtable Sync → Import AT → Supabase to populate."}
                    </td>
                  </tr>
                </tbody>
              </table>
            );

            if (filtered.length === 0) return (
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                {thead}
                <tbody>
                  <tr>
                    <td colSpan={activeCols.length + 2} className="px-4 py-12 text-center text-gray-400 text-sm">
                      No units match the current filters.
                    </td>
                  </tr>
                </tbody>
              </table>
            );

            if (!groupBy) return (
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                {thead}
                <tbody className="divide-y divide-gray-100">{filtered.map(renderRow)}</tbody>
              </table>
            );

            // Group by family or type
            const groupMap = {};
            filtered.forEach(u => {
              const key = groupBy === "family"
                ? (u.equipment_family || "__none__")
                : (u.equipment_type_name || "__none__");
              if (!groupMap[key]) groupMap[key] = [];
              groupMap[key].push(u);
            });
            const sortedGroups = Object.entries(groupMap).sort((a, b) => a[0].localeCompare(b[0]));

            return (
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                {thead}
                <tbody className="divide-y divide-gray-100">
                  {sortedGroups.map(([groupKey, rows]) => {
                    const label = groupKey === "__none__" ? "Uncategorized" : groupKey;
                    const collapsed = collapsedGroups[groupKey];
                    return [
                      <tr key={`group-${groupKey}`} className="bg-gray-50 cursor-pointer hover:bg-gray-100"
                        onClick={() => setCollapsedGroups(c => ({ ...c, [groupKey]: !c[groupKey] }))}>
                        <td colSpan={activeCols.length + 2} className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <ChevronRight className={`w-3.5 h-3.5 text-gray-400 transition-transform ${collapsed ? "" : "rotate-90"}`} />
                            <span className="text-xs font-bold text-gray-700 uppercase tracking-wide">{label}</span>
                            <span className="text-xs text-gray-400 ml-1">({rows.length} unit{rows.length !== 1 ? "s" : ""})</span>
                          </div>
                        </td>
                      </tr>,
                      ...(!collapsed ? rows.map(renderRow) : [])
                    ];
                  })}
                </tbody>
              </table>
            );
          })()}
        </div>
        {!loading && filtered.length > 0 && (
          <div className="px-4 py-2 border-t border-[#E2E8F0] text-xs text-[#94A3B8] flex items-center justify-between">
            <span>Showing {filtered.length} of {units.length} units</span>
            {selectedIds.length > 0 && (
              <span className="text-[#0D2137] font-medium">
                {selectedIds.length} selected —{" "}
                <button onClick={() => setShowBatchPrintModal(true)} className="underline hover:no-underline text-[#0D2137]">Print QR Labels</button>
                {" · "}
                <button onClick={() => setSelectedIds([])} className="underline hover:no-underline text-[#94A3B8]">Clear</button>
              </span>
            )}
          </div>
        )}
      </div>

      {showBulkEditModal && (
        <BulkEditModal
          selectedIds={selectedIds}
          units={units}
          userRole={userRole}
          onClose={() => setShowBulkEditModal(false)}
          onSaved={() => { setSelectedIds([]); loadData(); }}
        />
      )}
      {showScanModal && <ScanFindModal onClose={() => setShowScanModal(false)} />}
      {showBatchPrintModal && (
        <BatchPrintModal
          units={units}
          categories={[]}
          types={[]}
          selectedIds={selectedIds}
          onClose={() => { setShowBatchPrintModal(false); loadData(); }}
        />
      )}
    </div>
  );
}