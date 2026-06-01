import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { listInventoryUnitsForTab, getInventoryStats, refreshInventoryPhotos } from "@/api/recon";
import { Search, Plus, RefreshCw, AlertCircle, Package, Loader2, Filter, X, ImageIcon } from "lucide-react";

const TABS = [
  "All Active", "Intake Needed", "Inspection Needed", "Recon Needed",
  "In Recon", "Ready for Photos", "Ready for Sale", "Listed", "Sold", "Missing Required Data",
];
const CONDITION_OPTIONS = ["", "Excellent", "Good", "Fair", "Poor", "As-Is"];

function StatusBadge({ status }) {
  const colors = {
    "Listed":               "bg-green-100 text-green-700",
    "Sold":                 "bg-gray-100 text-gray-600",
    "In Recon":             "bg-blue-100 text-blue-700",
    "Ready for Sale":       "bg-emerald-100 text-emerald-700",
    "Inspection Needed":    "bg-yellow-100 text-yellow-700",
    "Intake Needed":        "bg-orange-100 text-orange-700",
    "Recon Needed":         "bg-red-100 text-red-700",
    "Ready for Photos":     "bg-purple-100 text-purple-700",
  };
  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${colors[status] || "bg-gray-100 text-gray-500"}`}>
      {status || "—"}
    </span>
  );
}

function DashCard({ label, value, color = "text-slate-800" }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col gap-1">
      <div className={`text-2xl font-bold ${color}`}>{value ?? "—"}</div>
      <div className="text-xs text-gray-500 uppercase tracking-wide">{label}</div>
    </div>
  );
}

function UnitCard({ unit, onClick }) {
  const allUrls = Array.isArray(unit.photo_urls) ? unit.photo_urls.filter(Boolean) : [];
  const [urlIdx, setUrlIdx] = useState(0);
  const imgUrl = urlIdx < allUrls.length ? allUrls[urlIdx] : null;
  const handleImgError = () => {
    if (import.meta.env.DEV) {
      console.log(`[Photo] STK#${unit.stock_number} URL[${urlIdx}/${allUrls.length}] failed: ${allUrls[urlIdx]?.substring(0, 60)}`);
    }
    setUrlIdx(i => i + 1);
  };
  const daysInStock = unit.acquisition_date
    ? Math.floor((new Date() - new Date(unit.acquisition_date)) / (1000 * 60 * 60 * 24))
    : null;
  const daysColor = daysInStock !== null
    ? daysInStock < 60 ? "text-green-600"
    : daysInStock < 90 ? "text-yellow-600"
    : "text-red-600"
    : "text-gray-400";
  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-lg overflow-hidden cursor-pointer hover:shadow-md hover:border-blue-300 transition-all flex flex-col"
    >
      <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
        {imgUrl ? (
          <img src={imgUrl} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" onError={handleImgError} />
        ) : (
          <div className="flex flex-col items-center gap-1 text-gray-300">
            <Package className="w-10 h-10" />
            <span className="text-xs text-gray-400">No Photo</span>
          </div>
        )}
      </div>
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-bold text-sm text-gray-900">
              {[unit.year, unit.make, unit.model].filter(Boolean).join(" ") || "Unknown Unit"}
            </div>
            {unit.stock_number && (
              <div className="text-xs text-gray-400 font-mono">STK# {unit.stock_number}</div>
            )}
          </div>
          <StatusBadge status={unit.current_status} />
        </div>
        {unit.serial_pin_vin && <div className="text-xs text-gray-500">SN: {unit.serial_pin_vin}</div>}
        {unit.equipment_type_name && <div className="text-xs text-gray-400">{unit.equipment_type_name}</div>}
        <div className="flex items-center justify-between mt-auto pt-1 gap-2">
          {unit.location_lot_bay && <span className="text-xs text-gray-400 truncate">{unit.location_lot_bay}</span>}
          {daysInStock !== null && (
            <span className={`text-xs font-semibold ${daysColor} ml-auto`}>
              {daysInStock} day{daysInStock !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        {unit.condition && <div className="text-xs text-gray-400">Condition: {unit.condition}</div>}
      </div>
    </div>
  );
}

export default function UsedInventory() {
  const navigate = useNavigate();
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("All Active");
  const [search, setSearch] = useState("");
  const [filterCondition, setFilterCondition] = useState("");
  const [filterType, setFilterType] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({});
  const [refreshingPhotos, setRefreshingPhotos] = useState(false);
  const [photoRefreshResult, setPhotoRefreshResult] = useState(null);

  const handleRefreshPhotos = async () => {
    setRefreshingPhotos(true);
    setPhotoRefreshResult(null);
    try {
      const result = await refreshInventoryPhotos();
      setPhotoRefreshResult(result);
      loadUnits(activeTab, search);
    } catch (e) {
      setPhotoRefreshResult({ error: e.message });
    } finally {
      setRefreshingPhotos(false);
    }
  };

  const loadUnits = useCallback(async (tab, searchQuery = "") => {
    setLoading(true);
    setError(null);
    try {
      const units = await listInventoryUnitsForTab(tab, searchQuery);
      setUnits(units || []);
    } catch (e) {
      setError(e.message || "Failed to load inventory from Supabase.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const data = await getInventoryStats();
      setStats(data || {});
    } catch (e) {
      // Stats failure is non-blocking
    }
  }, []);

  useEffect(() => {
    loadUnits(activeTab, "");
    loadStats();
  }, [activeTab]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadUnits(activeTab, search);
  };

  const handleClearSearch = () => {
    setSearch("");
    loadUnits(activeTab, "");
  };

  // Client-side condition / type filter
  const filtered = units.filter((u) => {
    if (filterCondition && u.condition !== filterCondition) return false;
    if (filterType && u.equipment_type_name !== filterType) return false;
    return true;
  });

  const allTypes = [...new Set(units.map((u) => u.equipment_type_name).filter(Boolean))];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Inventory Units</h1>
            <p className="text-xs text-gray-500 mt-0.5">Source of record: Supabase public.inventory_units</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefreshPhotos}
              disabled={refreshingPhotos}
              title="Pull latest photos from Airtable"
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              {refreshingPhotos ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
              {refreshingPhotos ? "Refreshing..." : "Refresh Photos"}
            </button>
            <button
              onClick={() => { loadUnits(activeTab, search); loadStats(); }}
              className="p-2 text-gray-500 hover:text-gray-800 border border-gray-200 rounded-lg"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate("/AddUsedUnit")}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#C0392B] text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Unit
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
        {/* Photo refresh result */}
        {photoRefreshResult && (
          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border ${photoRefreshResult.error ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700"}`}>
            {photoRefreshResult.error
              ? `Photo refresh failed: ${photoRefreshResult.error}`
              : `Photos refreshed: ${photoRefreshResult.refreshed || 0} units updated, ${photoRefreshResult.skipped || 0} skipped.`}
            <button onClick={() => setPhotoRefreshResult(null)} className="ml-auto text-xs underline">Dismiss</button>
          </div>
        )}

        {/* Dashboard Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <DashCard label="Active Units"       value={stats.active}    color="text-blue-700" />
          <DashCard label="In Recon"            value={stats.inRecon}   color="text-orange-600" />
          <DashCard label="Listed"              value={stats.listed}    color="text-green-700" />
          <DashCard label="Sold"                value={stats.sold}      color="text-gray-600" />
          <DashCard label="Total Purchase Cost" value={stats.totalCost  ? `$${(stats.totalCost  / 1000).toFixed(0)}K` : "—"} color="text-slate-800" />
          <DashCard label="Est. Recon Budget"   value={stats.totalRecon ? `$${(stats.totalRecon / 1000).toFixed(0)}K` : "—"} color="text-slate-800" />
        </div>

        {/* Search + Filter Bar */}
        <div className="bg-white border border-gray-200 rounded-lg p-3 flex flex-col sm:flex-row gap-2">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Stock #, Make, Model, Serial..."
                className="w-full pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              {search && (
                <button type="button" onClick={handleClearSearch} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button type="submit" className="px-4 py-2 bg-[#0D2137] text-white text-sm rounded-lg font-medium hover:bg-blue-900">
              Search
            </button>
          </form>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border transition-colors ${
              showFilters ? "bg-blue-50 border-blue-300 text-blue-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Filter className="w-4 h-4" /> Filters
            {(filterCondition || filterType) && <span className="ml-1 w-2 h-2 rounded-full bg-blue-600" />}
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-white border border-gray-200 rounded-lg p-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Condition</label>
              <select value={filterCondition} onChange={(e) => setFilterCondition(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none">
                {CONDITION_OPTIONS.map((c) => <option key={c} value={c}>{c || "All Conditions"}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Product Type</label>
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none">
                <option value="">All Types</option>
                {allTypes.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => { setFilterCondition(""); setFilterType(""); }}
                className="text-sm text-blue-600 hover:underline"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}

        {/* Status Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSearch(""); }}
              className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? "bg-[#0D2137] text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
            <button onClick={() => loadUnits(activeTab, search)} className="ml-auto text-xs underline">Retry</button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20 gap-3 text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-sm">Loading from Supabase...</span>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
            <Package className="w-12 h-12 text-gray-200" />
            <div className="text-gray-500 font-medium">No units found</div>
            <div className="text-sm text-gray-400">
              {search ? "Try a different search term or clear the search." : "No records match the current filters."}
            </div>
            {activeTab !== "All Active" && (
              <button onClick={() => setActiveTab("All Active")} className="text-sm text-blue-600 hover:underline">
                View all active units
              </button>
            )}
          </div>
        )}

        {/* Grid */}
        {!loading && filtered.length > 0 && (
          <>
            <div className="text-xs text-gray-400">{filtered.length} unit{filtered.length !== 1 ? "s" : ""}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((unit) => (
                <UnitCard
                  key={unit.id}
                  unit={unit}
                  onClick={() => navigate(`/UsedUnitDetail?id=${unit.id}`)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}