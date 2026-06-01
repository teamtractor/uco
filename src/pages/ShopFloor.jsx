import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { Package, Wrench, User, Clock, AlertTriangle, CheckCircle, BarChart2 } from "lucide-react";

const KANBAN_COLUMNS = [
  { key: "Parts Ordering", label: "Parts Ordering", color: "border-yellow-400", headerBg: "bg-yellow-400" },
  { key: "Teardown",       label: "Teardown",       color: "border-orange-400", headerBg: "bg-orange-400" },
  { key: "Mechanical",     label: "Mechanical",     color: "border-blue-500",   headerBg: "bg-blue-500"   },
  { key: "Body Shop",      label: "Body Shop",      color: "border-purple-500", headerBg: "bg-purple-500" },
  { key: "Detail",         label: "Detail",         color: "border-teal-500",   headerBg: "bg-teal-500"   },
  { key: "Final",          label: "Final",          color: "border-green-500",  headerBg: "bg-green-500"  },
];

const PART_STATUS_COLORS = {
  Ordered:  "bg-yellow-100 text-yellow-800",
  Received: "bg-green-100 text-green-700",
  Kitted:   "bg-blue-100 text-blue-700",
  Blocking: "bg-red-100 text-red-700",
};

// ─── Unit Card on Kanban ──────────────────────────────────────────
function KanbanCard({ unit, workplan, onMoveStep }) {
  const lineItems = workplan?.line_items || [];
  const completed = lineItems.filter(i => i.done).length;
  const pct = lineItems.length > 0 ? Math.round((completed / lineItems.length) * 100) : 0;
  const daysInStep = unit.shop_step_since
    ? Math.floor((Date.now() - new Date(unit.shop_step_since).getTime()) / 86400000)
    : null;

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-3 select-none">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="font-mono font-bold text-xs text-[#0D2137]">{unit.stock_number || "—"}</div>
          <div className="text-xs text-[#64748B] mt-0.5 leading-tight">{[unit.year, unit.make, unit.model].filter(Boolean).join(" ") || "—"}</div>
        </div>
        {daysInStep !== null && (
          <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${daysInStep > 5 ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500"}`}>
            {daysInStep}d
          </span>
        )}
      </div>

      {lineItems.length > 0 && (
        <div className="mb-2">
          <div className="flex justify-between text-xs text-[#64748B] mb-1">
            <span>{completed}/{lineItems.length} items</span>
            <span>{pct}%</span>
          </div>
          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${pct === 100 ? "bg-green-500" : "bg-blue-500"}`} style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {unit.assigned_tech && (
        <div className="flex items-center gap-1 text-xs text-[#64748B]">
          <User className="w-3 h-3" />{unit.assigned_tech}
        </div>
      )}

      <div className="flex gap-1 mt-2">
        <select
          value={unit.shop_step || ""}
          onChange={e => onMoveStep(unit, e.target.value)}
          onClick={e => e.stopPropagation()}
          className="flex-1 text-xs border border-[#E2E8F0] rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-[#0D2137]"
        >
          <option value="">Move to…</option>
          {KANBAN_COLUMNS.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
          <option value="QA">→ Final QA</option>
        </select>
      </div>
    </div>
  );
}

// ─── Parts Status View ────────────────────────────────────────────
function PartsView({ units, workplans }) {
  const wpMap = useMemo(() => {
    const m = {};
    workplans.forEach(w => { m[w.unit_card_id] = w; });
    return m;
  }, [workplans]);

  const partsRows = useMemo(() => {
    const rows = [];
    units.forEach(unit => {
      const wp = wpMap[unit.id];
      if (!wp) return;
      (wp.line_items || []).forEach((item, i) => {
        if (item.category !== "Parts") return;
        rows.push({ unit, item, idx: i, wp });
      });
    });
    return rows;
  }, [units, wpMap]);

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
      <div className="px-4 py-3 bg-gray-50 border-b border-[#E2E8F0]">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider">Parts Status</h3>
      </div>
      {partsRows.length === 0 ? (
        <p className="p-8 text-center text-sm text-[#94A3B8]">No parts line items found for active units.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm divide-y divide-[#F1F5F9]">
            <thead className="bg-gray-50">
              <tr>
                {["Stock #", "Unit", "Part Description", "Qty", "Est. Cost", "Status"].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-[#64748B] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {partsRows.map(({ unit, item, idx }) => {
                const status = item.parts_status || "Ordered";
                return (
                  <tr key={`${unit.id}-${idx}`} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-2.5 font-mono font-bold text-xs text-[#0D2137]">{unit.stock_number || "—"}</td>
                    <td className="px-4 py-2.5 text-xs text-[#64748B]">{[unit.make, unit.model].filter(Boolean).join(" ")}</td>
                    <td className="px-4 py-2.5 text-sm text-[#334155]">{item.description}</td>
                    <td className="px-4 py-2.5 text-sm text-[#334155]">{item.qty}</td>
                    <td className="px-4 py-2.5 font-mono text-sm text-[#334155]">${(parseFloat(item.unit_cost) || 0).toLocaleString()}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded ${PART_STATUS_COLORS[status] || "bg-gray-100 text-gray-600"}`}>
                        {status}
                      </span>
                      {status === "Blocking" && <AlertTriangle className="inline w-3.5 h-3.5 text-red-500 ml-1" />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Workload View ────────────────────────────────────────────────
function WorkloadView({ units }) {
  const techMap = useMemo(() => {
    const m = {};
    units.forEach(u => {
      if (!u.assigned_tech) return;
      if (!m[u.assigned_tech]) m[u.assigned_tech] = { units: 0, est_hrs: 0 };
      m[u.assigned_tech].units += 1;
      m[u.assigned_tech].est_hrs += parseFloat(u.est_recon_budget || 0) / 85; // rough hrs
    });
    return m;
  }, [units]);

  const techs = Object.entries(techMap);
  const MAX_HOURS = 40;

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm">
      <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-4">Technician Workload</h3>
      {techs.length === 0 ? (
        <p className="text-sm text-[#94A3B8]">No technicians assigned yet.</p>
      ) : (
        <div className="space-y-4">
          {techs.map(([tech, data]) => {
            const pct = Math.min(Math.round((data.est_hrs / MAX_HOURS) * 100), 100);
            const overCapacity = pct >= 90;
            return (
              <div key={tech}>
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#EFF6FF] flex items-center justify-center">
                      <User className="w-4 h-4 text-[#0D2137]" />
                    </div>
                    <span className="text-sm font-semibold text-[#1E293B]">{tech}</span>
                    <span className="text-xs text-[#64748B]">{data.units} unit{data.units !== 1 ? "s" : ""}</span>
                  </div>
                  <span className={`text-xs font-bold ${overCapacity ? "text-red-600" : "text-[#334155]"}`}>
                    ~{Math.round(data.est_hrs)}h / {MAX_HOURS}h
                  </span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${overCapacity ? "bg-red-500" : pct > 70 ? "bg-yellow-500" : "bg-green-500"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {overCapacity && <p className="text-xs text-red-600 mt-1 font-medium">⚠ Over capacity</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function ShopFloor() {
  const [units, setUnits] = useState([]);
  const [workplans, setWorkplans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("kanban"); // kanban | parts | workload

  useEffect(() => {
    Promise.all([
      base44.entities.UnitCard.filter({ current_status: "In Recon" }),
      base44.entities.Workplan.filter({ status: "In Progress" }),
    ]).then(([u, w]) => {
      setUnits(u);
      setWorkplans(w);
      setLoading(false);
    });
  }, []);

  const wpMap = useMemo(() => {
    const m = {};
    workplans.forEach(w => { m[w.unit_card_id] = w; });
    return m;
  }, [workplans]);

  const columnUnits = useMemo(() => {
    const map = {};
    KANBAN_COLUMNS.forEach(c => { map[c.key] = []; });
    map["Unassigned"] = [];
    units.forEach(u => {
      const col = u.shop_step;
      if (col && map[col] !== undefined) map[col].push(u);
      else map["Unassigned"].push(u);
    });
    return map;
  }, [units]);

  const handleMoveStep = async (unit, newStep) => {
    if (!newStep) return;
    const newStatus = newStep === "QA" ? "Retail Ready" : "In Recon";
    await base44.entities.UnitCard.update(unit.id, {
      shop_step: newStep === "QA" ? null : newStep,
      shop_step_since: new Date().toISOString(),
      current_status: newStatus,
    });
    setUnits(prev => newStep === "QA"
      ? prev.filter(u => u.id !== unit.id)
      : prev.map(u => u.id === unit.id ? { ...u, shop_step: newStep, shop_step_since: new Date().toISOString() } : u)
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B] mb-1">Shop Floor</h1>
          <p className="text-sm text-[#64748B]">{units.length} unit{units.length !== 1 ? "s" : ""} in active recon</p>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {[
            { key: "kanban",   label: "Board",    Icon: Wrench },
            { key: "parts",    label: "Parts",    Icon: Package },
            { key: "workload", label: "Workload", Icon: BarChart2 },
          ].map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setActiveView(key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                activeView === key ? "bg-white shadow text-[#0D2137]" : "text-[#64748B] hover:text-gray-800"
              }`}>
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-16 text-center text-[#94A3B8] text-sm">Loading shop floor…</div>
      ) : activeView === "kanban" ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-3 min-w-max">
            {/* Unassigned column if any */}
            {columnUnits["Unassigned"]?.length > 0 && (
              <div className="w-52 shrink-0">
                <div className="rounded-t-lg px-3 py-2 text-xs font-bold text-white uppercase bg-gray-400 flex items-center justify-between">
                  Unassigned
                  <span className="bg-white/20 text-white text-xs rounded-full px-1.5">{columnUnits["Unassigned"].length}</span>
                </div>
                <div className="bg-gray-50 rounded-b-lg border border-t-0 border-gray-200 p-2 space-y-2 min-h-[200px]">
                  {columnUnits["Unassigned"].map(u => (
                    <KanbanCard key={u.id} unit={u} workplan={wpMap[u.id]} onMoveStep={handleMoveStep} />
                  ))}
                </div>
              </div>
            )}

            {KANBAN_COLUMNS.map(col => (
              <div key={col.key} className="w-52 shrink-0">
                <div className={`rounded-t-lg px-3 py-2 text-xs font-bold text-white uppercase ${col.headerBg} flex items-center justify-between`}>
                  {col.label}
                  <span className="bg-white/20 text-white text-xs rounded-full px-1.5">{columnUnits[col.key]?.length || 0}</span>
                </div>
                <div className={`bg-gray-50 rounded-b-lg border-l-2 border-r border-b border-[#E2E8F0] ${col.color} p-2 space-y-2 min-h-[200px]`}>
                  {(columnUnits[col.key] || []).map(u => (
                    <KanbanCard key={u.id} unit={u} workplan={wpMap[u.id]} onMoveStep={handleMoveStep} />
                  ))}
                  {(columnUnits[col.key] || []).length === 0 && (
                    <div className="flex items-center justify-center h-16 text-xs text-gray-300">Empty</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : activeView === "parts" ? (
        <PartsView units={units} workplans={workplans} />
      ) : (
        <WorkloadView units={units} />
      )}
    </div>
  );
}