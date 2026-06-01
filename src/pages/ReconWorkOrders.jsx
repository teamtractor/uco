import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Plus, Loader2, FileText, AlertCircle } from "lucide-react";

const STATUS_COLORS = {
  Draft: "bg-gray-100 text-gray-600",
  "Pending Approval": "bg-yellow-100 text-yellow-800",
  Approved: "bg-green-100 text-green-700",
  "In Progress": "bg-blue-100 text-blue-800",
  Complete: "bg-indigo-100 text-indigo-700",
  Rejected: "bg-red-100 text-red-700",
};

function NewWODialog({ onClose, onCreate }) {
  const [units, setUnits] = useState([]);
  const [selectedUnitId, setSelectedUnitId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    base44.entities.UnitCard.list("-created_date", 500)
      .then(u => { setUnits(u || []); setLoading(false); });
  }, []);

  const filtered = units.filter(u => {
    const q = search.toLowerCase();
    return (
      (u.stock_number || "").toLowerCase().includes(q) ||
      (u.make || "").toLowerCase().includes(q) ||
      (u.model || "").toLowerCase().includes(q)
    );
  });

  const handleCreate = async () => {
    if (!selectedUnitId) return;
    setCreating(true);
    try {
      const [user, count] = await Promise.all([
        base44.auth.me().catch(() => null),
        base44.entities.Workplan.list().then(r => r.length).catch(() => 0),
      ]);
      const wp = await base44.entities.Workplan.create({
        unit_card_id: selectedUnitId,
        status: "Draft",
        tier: "Standard",
        line_items: [],
        wo_number: `WO-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`,
        submitted_by: user?.email,
      });
      onCreate(wp.id);
    } catch (e) {
      alert("Failed to create work order: " + e.message);
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-bold text-gray-900">New Recon Work Order</h2>
          <p className="text-sm text-gray-500 mt-0.5">Select a unit to attach this work order to.</p>
        </div>
        <div className="p-5 space-y-3">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by stock #, make, model..."
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          {loading ? (
            <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
          ) : (
            <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
              {filtered.slice(0, 50).map(u => (
                <label key={u.id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 cursor-pointer">
                  <input type="radio" name="unit" value={u.id} checked={selectedUnitId === u.id}
                    onChange={() => setSelectedUnitId(u.id)} className="shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">
                      {[u.year, u.make, u.model].filter(Boolean).join(" ") || "Unknown Unit"}
                    </div>
                    <div className="text-xs text-gray-400 font-mono">{u.stock_number || "—"}</div>
                  </div>
                  {u.current_status && (
                    <span className="text-xs text-gray-500 shrink-0">{u.current_status}</span>
                  )}
                </label>
              ))}
              {filtered.length === 0 && (
                <div className="py-6 text-center text-sm text-gray-400">No units found.</div>
              )}
            </div>
          )}
        </div>
        <div className="px-5 py-4 border-t border-gray-200 flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!selectedUnitId || creating}
            className="px-4 py-2 text-sm font-semibold bg-[#C0392B] text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Work Order"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ReconWorkOrders() {
  const navigate = useNavigate();
  const [workplans, setWorkplans] = useState([]);
  const [unitMap, setUnitMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [wps, units] = await Promise.all([
        base44.entities.Workplan.list("-created_date"),
        base44.entities.UnitCard.list(),
      ]);
      setWorkplans(wps || []);
      const map = {};
      (units || []).forEach(u => { map[u.id] = u; });
      setUnitMap(map);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const STATUS_TABS = ["All", "Draft", "Pending Approval", "Approved", "In Progress", "Complete", "Rejected"];
  const filtered = statusFilter === "All" ? workplans : workplans.filter(w => w.status === statusFilter);

  return (
    <div className="max-w-7xl mx-auto">
      {showDialog && (
        <NewWODialog
          onClose={() => setShowDialog(false)}
          onCreate={(id) => navigate(`/ReconWorkOrderCanvas?id=${id}`)}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">Recon Work Orders</h1>
          <p className="text-sm text-[#64748B]">Manage work orders for used equipment reconditioning.</p>
        </div>
        <button
          onClick={() => setShowDialog(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#C0392B] text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Recon Work Order
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          <button onClick={loadData} className="ml-auto text-xs underline">Retry</button>
        </div>
      )}

      {/* Status tabs */}
      <div className="flex gap-1 border-b border-[#E2E8F0] mb-4 overflow-x-auto">
        {STATUS_TABS.map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${statusFilter === s ? "border-[#0D2137] text-[#0D2137]" : "border-transparent text-[#64748B] hover:text-gray-800"}`}>
            {s}
            {s !== "All" && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500">
                {workplans.filter(w => w.status === s).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-12 gap-3 text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Loading work orders...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-10 h-10 text-[#E2E8F0] mx-auto mb-3" />
            <p className="text-sm text-[#94A3B8]">No work orders found.</p>
            <button onClick={() => setShowDialog(true)} className="mt-3 text-sm text-blue-600 hover:underline">
              Create first Recon Work Order →
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm divide-y divide-[#E2E8F0]">
              <thead style={{ backgroundColor: "#0D2137" }}>
                <tr>
                  {["WO #", "Unit", "Stock #", "Status", "Tier", "Est Cost", "Approved", "Actual", "Submitted", ""].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map(wp => {
                  const unit = unitMap[wp.unit_card_id];
                  const daysAgo = wp.created_date ? Math.floor((Date.now() - new Date(wp.created_date)) / 86400000) : null;
                  return (
                    <tr key={wp.id}
                      className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                      onClick={() => navigate(`/ReconWorkOrderCanvas?id=${wp.id}`)}>
                      <td className="px-4 py-3 font-mono font-bold text-[#0D2137]">{wp.wo_number || "—"}</td>
                      <td className="px-4 py-3 text-[#334155]">{unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm text-[#334155]">{unit?.stock_number || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[wp.status] || "bg-gray-100 text-gray-600"}`}>
                          {wp.status || "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">{wp.tier || "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm">{wp.est_total_cost ? `$${Number(wp.est_total_cost).toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm">{wp.approved_cost ? `$${Number(wp.approved_cost).toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm">{wp.actual_cost ? `$${Number(wp.actual_cost).toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{wp.submitted_date ? new Date(wp.submitted_date).toLocaleDateString() : (daysAgo != null ? `${daysAgo}d ago` : "—")}</td>
                      <td className="px-4 py-3 text-right text-xs text-blue-600 font-medium">Open →</td>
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