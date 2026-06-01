import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Search as SearchIcon, Filter, X } from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";

const STATUS_COLORS = {
  "Received": "bg-gray-100 text-gray-700",
  "In Inspection": "bg-yellow-100 text-yellow-800",
  "In Recon": "bg-orange-100 text-orange-800",
  "Retail Ready": "bg-green-100 text-green-800",
  "Listed-Active": "bg-blue-100 text-blue-800",
  "Under Contract": "bg-purple-100 text-purple-800",
  "Sold": "bg-gray-200 text-gray-500",
  "Wholesale": "bg-red-100 text-red-700",
};

export default function Search() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Advanced filters
  const [filterFamily, setFilterFamily] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterMake, setFilterMake] = useState("All");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    base44.entities.UnitCard.list().then(u => {
      setUnits(u);
      setLoading(false);
    });
  }, []);

  const uniqueMakes = useMemo(() => [...new Set(units.map(u => u.make).filter(Boolean))].sort(), [units]);
  const uniqueFamilies = useMemo(() => [...new Set(units.map(u => u.equipment_family).filter(Boolean))].sort(), [units]);
  const uniqueTypes = useMemo(() => {
    const base = filterFamily === "All" ? units : units.filter(u => u.equipment_family === filterFamily);
    return [...new Set(base.map(u => u.equipment_type_name).filter(Boolean))].sort();
  }, [units, filterFamily]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return units.filter(u => {
      if (q) {
        const serial = u.serial_data ? Object.values(u.serial_data).join(" ").toLowerCase() : "";
        const matches =
          u.stock_number?.toLowerCase().includes(q) ||
          u.make?.toLowerCase().includes(q) ||
          u.model?.toLowerCase().includes(q) ||
          u.year?.toString().includes(q) ||
          u.condition?.toLowerCase().includes(q) ||
          u.source_name?.toLowerCase().includes(q) ||
          u.location_lot_bay?.toLowerCase().includes(q) ||
          u.hours_mileage?.toLowerCase().includes(q) ||
          u.general_notes?.toLowerCase().includes(q) ||
          u.qr_code_id?.toLowerCase().includes(q) ||
          u.equipment_family?.toLowerCase().includes(q) ||
          u.equipment_type_name?.toLowerCase().includes(q) ||
          serial.includes(q);
        if (!matches) return false;
      }
      if (filterStatus !== "All" && u.current_status !== filterStatus) return false;
      if (filterMake !== "All" && u.make !== filterMake) return false;
      if (filterFamily !== "All" && u.equipment_family !== filterFamily) return false;
      if (filterType !== "All" && u.equipment_type_name !== filterType) return false;
      if (filterDateFrom && u.acquisition_date && u.acquisition_date < filterDateFrom) return false;
      if (filterDateTo && u.acquisition_date && u.acquisition_date > filterDateTo) return false;
      return true;
    });
  }, [units, query, filterStatus, filterMake, filterFamily, filterType, filterDateFrom, filterDateTo]);

  const daysInStock = (unit) => {
    if (!unit.acquisition_date) return null;
    return differenceInDays(new Date(), parseISO(unit.acquisition_date));
  };

  const getSerial = (unit) => {
    const s = unit.serial_data || {};
    return s.primary_serial || s.vin || s.pin || s.serial || s.lot_number || null;
  };

  const activeFilterCount = [filterFamily, filterType, filterStatus, filterMake].filter(f => f !== "All").length + (filterDateFrom ? 1 : 0) + (filterDateTo ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0;

  const clearFilters = () => {
    setFilterFamily("All");
    setFilterType("All");
    setFilterStatus("All");
    setFilterMake("All");
    setFilterDateFrom("");
    setFilterDateTo("");
  };

  const statuses = ["Received", "In Inspection", "In Recon", "Retail Ready", "Listed-Active", "Under Contract", "Sold", "Wholesale"];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1E293B] mb-1">Search Inventory</h1>
        <p className="text-sm text-[#64748B]">Search across all unit fields — stock #, make, model, serial, location, notes, and more.</p>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by stock #, make, model, serial, or keyword…"
          className="w-full pl-12 pr-12 py-4 bg-white border border-[#E2E8F0] rounded-xl text-base text-[#1E293B] placeholder-[#94A3B8] focus:outline-none focus:border-[#0D2137] focus:ring-2 focus:ring-[#0D2137]/10 shadow-sm"
        />
        {query && (
          <button onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filters Toggle */}
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-[#64748B]">
          {loading ? (
            <span>Loading…</span>
          ) : (
            <span>
              {query || hasActiveFilters
                ? <><span className="font-semibold text-[#0D2137]">{results.length}</span> unit{results.length !== 1 ? "s" : ""} found{query ? ` matching "${query}"` : ""}</>
                : <span>{units.length} total units</span>
              }
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button onClick={clearFilters} className="text-xs text-red-600 hover:text-red-800 font-medium">
              Clear filters
            </button>
          )}
          <button
            onClick={() => setShowFilters(f => !f)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border transition-colors ${showFilters || hasActiveFilters ? "bg-[#0D2137] text-white border-[#0D2137]" : "bg-white text-[#64748B] border-[#E2E8F0] hover:bg-gray-50"}`}
          >
            <Filter className="w-3.5 h-3.5" />
            Filters {hasActiveFilters ? `(${activeFilterCount})` : ""}
          </button>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 mb-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div>
            <label className="text-xs font-semibold text-[#64748B] uppercase mb-1 block">Status</label>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="w-full text-sm border border-[#E2E8F0] rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-[#0D2137]">
              <option value="All">All</option>
              {statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#64748B] uppercase mb-1 block">Make</label>
            <select value={filterMake} onChange={e => setFilterMake(e.target.value)} className="w-full text-sm border border-[#E2E8F0] rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-[#0D2137]">
              <option value="All">All Makes</option>
              {uniqueMakes.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#64748B] uppercase mb-1 block">Equipment Family</label>
            <select value={filterFamily} onChange={e => { setFilterFamily(e.target.value); setFilterType("All"); }} className="w-full text-sm border border-[#E2E8F0] rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-[#0D2137]">
              <option value="All">All Families</option>
              {uniqueFamilies.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#64748B] uppercase mb-1 block">Equipment Type</label>
            <select value={filterType} onChange={e => setFilterType(e.target.value)} className="w-full text-sm border border-[#E2E8F0] rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-[#0D2137]">
              <option value="All">All Types</option>
              {uniqueTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#64748B] uppercase mb-1 block">Acq. From</label>
            <input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className="w-full text-sm border border-[#E2E8F0] rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-[#0D2137]" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#64748B] uppercase mb-1 block">Acq. To</label>
            <input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className="w-full text-sm border border-[#E2E8F0] rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-[#0D2137]" />
          </div>
        </div>
      )}

      {/* Results Table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-[#94A3B8] text-sm">Loading inventory…</div>
        ) : results.length === 0 ? (
          <div className="p-12 text-center">
            <SearchIcon className="w-10 h-10 text-[#E2E8F0] mx-auto mb-3" />
            <p className="text-[#94A3B8] text-sm">
              {query || hasActiveFilters ? "No units match your search." : "Start typing to search inventory."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm divide-y divide-[#E2E8F0]">
              <thead style={{ backgroundColor: "#0D2137" }}>
                <tr>
                  {["Stock #", "Year", "Make", "Model", "Serial / Lot", "Equipment Family", "Equipment Type", "Status", "Days in Stock"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {results.map(unit => {
                  const days = daysInStock(unit);
                  return (
                    <tr
                      key={unit.id}
                      onClick={() => navigate(createPageUrl("UnitCard") + `?id=${unit.id}`)}
                      className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3">
                        <span className="font-mono font-bold text-[#0D2137]">{unit.stock_number || <span className="text-gray-300 font-normal">—</span>}</span>
                      </td>
                      <td className="px-4 py-3 text-[#334155]">{unit.year || "—"}</td>
                      <td className="px-4 py-3 font-medium text-[#334155]">{unit.make || "—"}</td>
                      <td className="px-4 py-3 text-[#334155]">{unit.model || "—"}</td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-[#64748B]">{getSerial(unit) || <span className="text-gray-300">—</span>}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{unit.equipment_family || "—"}</td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{unit.equipment_type_name || "—"}</td>
                      <td className="px-4 py-3">
                        {unit.current_status ? (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[unit.current_status] || "bg-gray-100 text-gray-600"}`}>
                            {unit.current_status}
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {days !== null ? (
                          <span className={`tabular-nums font-medium text-xs ${days > 90 ? "text-red-600" : days > 30 ? "text-yellow-600" : "text-[#334155]"}`}>
                            {days}d
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-xs text-blue-600 font-medium whitespace-nowrap">Open →</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}