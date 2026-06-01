import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { FileText, ArrowLeft, Plus, Trash2, ChevronRight, CheckCircle } from "lucide-react";

const STATUS_COLORS = {
  Draft: "bg-gray-100 text-gray-600",
  "Pending Approval": "bg-yellow-100 text-yellow-800",
  Approved: "bg-green-100 text-green-700",
  "In Progress": "bg-blue-100 text-blue-800",
  Complete: "bg-indigo-100 text-indigo-700",
  Rejected: "bg-red-100 text-red-700"
};

const STATUS_TABS = ["All", "Draft", "Pending Approval", "Approved", "In Progress", "Complete"];

// ─── Workplan Builder ─────────────────────────────────────────────
function WorkplanBuilder({ unit, workplan, onSave, onCancel }) {
  const [lineItems, setLineItems] = useState(workplan?.line_items || []);
  const [newItem, setNewItem] = useState({ description: "", category: "Labor", qty: 1, unit_cost: "" });
  const [notes, setNotes] = useState(workplan?.notes || "");
  const [tier, setTier] = useState(workplan?.tier || "Standard");
  const [evalRating, setEvalRating] = useState(workplan?.eval_rating || "");
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const estLaborCost = lineItems.filter((i) => i.category === "Labor").reduce((s, i) => s + (parseFloat(i.unit_cost) || 0) * (parseFloat(i.qty) || 1), 0);
  const estPartsCost = lineItems.filter((i) => i.category !== "Labor").reduce((s, i) => s + (parseFloat(i.unit_cost) || 0) * (parseFloat(i.qty) || 1), 0);
  const estTotal = estLaborCost + estPartsCost;

  const addLine = () => {
    if (!newItem.description.trim()) return;
    setLineItems((prev) => [...prev, { ...newItem, unit_cost: parseFloat(newItem.unit_cost) || 0, id: Date.now() }]);
    setNewItem({ description: "", category: "Labor", qty: 1, unit_cost: "" });
  };

  const removeLine = (idx) => setLineItems((prev) => prev.filter((_, i) => i !== idx));

  const buildPayload = (status) => ({
    unit_card_id: unit.id,
    status,
    tier,
    eval_rating: evalRating || undefined,
    line_items: lineItems,
    est_labor_hours: lineItems.filter((i) => i.category === "Labor").reduce((s, i) => s + (parseFloat(i.qty) || 0), 0),
    est_parts_cost: estPartsCost,
    est_total_cost: estTotal,
    target_list_price: unit.target_list_price || undefined,
    notes
  });

  const handleSaveDraft = async () => {
    setSaving(true);
    const user = await base44.auth.me().catch(() => null);
    const payload = { ...buildPayload("Draft"), submitted_by: user?.email };
    if (workplan?.id) {
      await base44.entities.Workplan.update(workplan.id, payload);
    } else {
      const count = await base44.entities.Workplan.list().then((r) => r.length).catch(() => 0);
      payload.wo_number = `WO-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;
      await base44.entities.Workplan.create(payload);
    }
    setSaving(false);
    onSave();
  };

  const handleSubmitApproval = async () => {
    setSubmitting(true);
    const user = await base44.auth.me().catch(() => null);
    const payload = {
      ...buildPayload("Pending Approval"),
      submitted_by: user?.email,
      submitted_date: new Date().toISOString()
    };
    if (workplan?.id) {
      await base44.entities.Workplan.update(workplan.id, payload);
    } else {
      const count = await base44.entities.Workplan.list().then((r) => r.length).catch(() => 0);
      payload.wo_number = `WO-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;
      await base44.entities.Workplan.create(payload);
    }
    setSubmitting(false);
    onSave();
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">{workplan ? `Edit Workplan — ${workplan.wo_number}` : "Build Workplan"}</h2>
          <p className="text-xs text-[#64748B]">{[unit.year, unit.make, unit.model].filter(Boolean).join(" ")} · STK {unit.stock_number || "—"}</p>
        </div>
      </div>

      {/* Header fields */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 mb-4">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-3">Workplan Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="input-label">Complexity Tier</label>
            <select value={tier} onChange={(e) => setTier(e.target.value)} className="input-field">
              {["Minor", "Standard", "Complex", "Major"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Eval Rating</label>
            <select value={evalRating} onChange={(e) => setEvalRating(e.target.value)} className="input-field">
              <option value="">—</option>
              {["A", "B", "C", "D"].map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Est. List Price</label>
            <div className="px-3 py-2 bg-gray-50 border border-[#E2E8F0] rounded-sm text-sm text-[#64748B]">
              {unit.target_list_price ? `$${unit.target_list_price.toLocaleString()}` : "Not set"}
            </div>
          </div>
        </div>
      </div>

      {/* Line items */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 mb-4">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-3">Work Line Items</h3>

        {/* Add item row */}
        <div className="grid grid-cols-12 gap-2 mb-3 items-end">
          <div className="col-span-5">
            <label className="input-label">Description</label>
            <input value={newItem.description} onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && addLine()}
            placeholder="e.g. Replace hydraulic hose" className="input-field" />
          </div>
          <div className="col-span-2">
            <label className="input-label">Category</label>
            <select value={newItem.category} onChange={(e) => setNewItem((p) => ({ ...p, category: e.target.value }))} className="input-field">
              {["Labor", "Parts", "Fluid", "Sublet", "Other"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="input-label">Qty / Hrs</label>
            <input type="number" value={newItem.qty} onChange={(e) => setNewItem((p) => ({ ...p, qty: e.target.value }))} className="input-field" />
          </div>
          <div className="col-span-2">
            <label className="input-label">Unit Cost</label>
            <input type="number" value={newItem.unit_cost} onChange={(e) => setNewItem((p) => ({ ...p, unit_cost: e.target.value }))}
            placeholder="$" className="input-field" />
          </div>
          <div className="col-span-1 flex items-end">
            <button onClick={addLine} className="w-full h-9 bg-[#0D2137] text-white rounded-sm hover:bg-[#1B3A5C] flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Line items table */}
        {lineItems.length > 0 ?
        <div className="border border-[#E2E8F0] rounded-lg overflow-hidden">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {["#", "Description", "Category", "Qty", "Unit Cost", "Line Total", ""].map((h) =>
                <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-[#64748B] uppercase">{h}</th>
                )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {lineItems.map((item, i) => {
                const total = (parseFloat(item.unit_cost) || 0) * (parseFloat(item.qty) || 1);
                return (
                  <tr key={i} className="hover:bg-gray-50">
                      <td className="px-3 py-2 text-xs text-gray-400 font-mono">{i + 1}</td>
                      <td className="px-3 py-2 text-[#334155]">{item.description}</td>
                      <td className="px-3 py-2"><span className="px-2 py-0.5 text-xs rounded bg-gray-100 text-gray-600">{item.category}</span></td>
                      <td className="px-3 py-2 text-[#334155]">{item.qty}</td>
                      <td className="px-3 py-2 text-[#334155]">${(parseFloat(item.unit_cost) || 0).toLocaleString()}</td>
                      <td className="px-3 py-2 font-semibold text-[#0D2137]">${total.toLocaleString()}</td>
                      <td className="px-3 py-2">
                        <button onClick={() => removeLine(i)} className="text-red-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      </td>
                    </tr>);

              })}
              </tbody>
            </table>
          </div> :

        <p className="text-sm text-[#94A3B8] py-4 text-center">No line items yet. Add work items above.</p>
        }

        {/* Totals */}
        {lineItems.length > 0 &&
        <div className="mt-3 flex justify-end gap-6 text-sm">
            <div className="text-right">
              <div className="text-xs text-[#64748B] uppercase font-semibold">Labor</div>
              <div className="font-mono font-bold text-[#334155]">${estLaborCost.toLocaleString()}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#64748B] uppercase font-semibold">Parts</div>
              <div className="font-mono font-bold text-[#334155]">${estPartsCost.toLocaleString()}</div>
            </div>
            <div className="text-right border-l border-[#E2E8F0] pl-6">
              <div className="text-xs text-[#64748B] uppercase font-semibold">Est. Total</div>
              <div className="font-mono font-bold text-lg text-[#0D2137]">${estTotal.toLocaleString()}</div>
            </div>
          </div>
        }
      </div>

      {/* Notes */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 mb-4">
        <label className="input-label">Notes</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Additional notes for approver…"
        className="input-field resize-none" />
      </div>

      <div className="flex justify-between gap-3">
        <button onClick={onCancel} className="px-5 py-2.5 border border-[#E2E8F0] text-[#334155] text-sm font-semibold rounded-lg hover:bg-gray-50">
          Cancel
        </button>
        <div className="flex gap-3">
          <button onClick={handleSaveDraft} disabled={saving} className="px-5 py-2.5 border border-[#0D2137] text-[#0D2137] text-sm font-semibold rounded-lg hover:bg-blue-50 disabled:opacity-60">
            {saving ? "Saving…" : "Save as Draft"}
          </button>
          <button onClick={handleSubmitApproval} disabled={submitting || lineItems.length === 0} className="px-5 py-2.5 bg-[#C0392B] text-white text-sm font-bold rounded-lg hover:bg-[#a93226] disabled:opacity-60">
            {submitting ? "Submitting…" : "Submit for Approval"}
          </button>
        </div>
      </div>
    </div>);

}

// ─── Workplan Detail View ─────────────────────────────────────────
function WorkplanDetail({ workplan, unit, onBack, onEdit }) {
  const lineItems = workplan.line_items || [];
  const estTotal = lineItems.reduce((s, i) => s + (parseFloat(i.unit_cost) || 0) * (parseFloat(i.qty) || 1), 0);

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-[#1E293B]">{workplan.wo_number}</h2>
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[workplan.status] || "bg-gray-100 text-gray-600"}`}>{workplan.status}</span>
          </div>
          <p className="text-xs text-[#64748B]">{unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") + ` · STK ${unit.stock_number || "—"}` : "—"}</p>
        </div>
        {["Draft", "Approved"].includes(workplan.status) &&
        <button onClick={onEdit} className="px-4 py-2 text-sm font-semibold border border-[#0D2137] text-[#0D2137] rounded-lg hover:bg-blue-50">
            Edit
          </button>
        }
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
        {[
        { label: "Est. Cost", value: `$${(workplan.est_total_cost || estTotal).toLocaleString()}` },
        { label: "Approved Cost", value: workplan.approved_cost ? `$${workplan.approved_cost.toLocaleString()}` : "—" },
        { label: "Actual Cost", value: workplan.actual_cost ? `$${workplan.actual_cost.toLocaleString()}` : "—" },
        { label: "Tier", value: workplan.tier || "—" }].
        map(({ label, value }) =>
        <div key={label} className="bg-white rounded-xl border border-[#E2E8F0] p-4">
            <div className="text-xs text-[#64748B] uppercase font-semibold mb-1">{label}</div>
            <div className="font-bold text-[#1E293B]">{value}</div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 mb-4">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-3">Line Items</h3>
        {lineItems.length > 0 ?
        <div className="border border-[#E2E8F0] rounded-lg overflow-hidden">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {["#", "Description", "Category", "Qty", "Unit Cost", "Line Total"].map((h) =>
                <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-[#64748B] uppercase">{h}</th>
                )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {lineItems.map((item, i) => {
                const total = (parseFloat(item.unit_cost) || 0) * (parseFloat(item.qty) || 1);
                return (
                  <tr key={i}>
                      <td className="px-3 py-2 text-xs text-gray-400 font-mono">{i + 1}</td>
                      <td className="px-3 py-2 text-[#334155]">{item.description}</td>
                      <td className="px-3 py-2"><span className="px-2 py-0.5 text-xs rounded bg-gray-100 text-gray-600">{item.category}</span></td>
                      <td className="px-3 py-2 text-[#334155]">{item.qty}</td>
                      <td className="px-3 py-2 text-[#334155]">${(parseFloat(item.unit_cost) || 0).toLocaleString()}</td>
                      <td className="px-3 py-2 font-semibold text-[#0D2137]">${total.toLocaleString()}</td>
                    </tr>);

              })}
              </tbody>
            </table>
          </div> :
        <p className="text-sm text-[#94A3B8]">No line items.</p>}
      </div>

      {workplan.notes &&
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 mb-4">
          <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-2">Notes</h3>
          <p className="text-sm text-[#334155] whitespace-pre-wrap">{workplan.notes}</p>
        </div>
      }

      {workplan.approval_decision &&
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-2">Approval Record</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-xs text-[#64748B] uppercase font-semibold block">Decision</span>{workplan.approval_decision}</div>
            <div><span className="text-xs text-[#64748B] uppercase font-semibold block">By</span>{workplan.approved_by || "—"}</div>
            <div><span className="text-xs text-[#64748B] uppercase font-semibold block">Date</span>{workplan.approved_date ? new Date(workplan.approved_date).toLocaleDateString() : "—"}</div>
          </div>
          {workplan.approval_notes && <p className="text-sm text-[#334155] mt-2 italic">{workplan.approval_notes}</p>}
        </div>
      }
    </div>);

}

// ─── Main Page ────────────────────────────────────────────────────
export default function Workplans() {
  const navigate = useNavigate();
  const [workplans, setWorkplans] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [view, setView] = useState(null); // null | { mode: 'build'|'detail'|'edit', workplan?, unit }

  const loadData = () => {
    setLoading(true);
    Promise.all([
    base44.entities.Workplan.list("-created_date"),
    base44.entities.UnitCard.list()]
    ).then(([w, u]) => {
      setWorkplans(w);
      setUnits(u);
      setLoading(false);
    });
  };

  useEffect(() => {loadData();}, []);

  const unitMap = useMemo(() => {
    const m = {};
    units.forEach((u) => {m[u.id] = u;});
    return m;
  }, [units]);

  const eligibleUnits = useMemo(() =>
  units.filter((u) => u.current_status === "In Recon" || u.current_status === "Retail Ready"),
  [units]
  );

  const filtered = useMemo(() =>
  statusFilter === "All" ? workplans : workplans.filter((w) => w.status === statusFilter),
  [workplans, statusFilter]
  );

  const daysAgo = (date) => {
    if (!date) return null;
    return Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  };

  if (view?.mode === "build") {
    return (
      <div className="max-w-5xl mx-auto">
        <WorkplanBuilder unit={view.unit} workplan={null} onSave={() => {loadData();setView(null);}} onCancel={() => setView(null)} />
      </div>);

  }
  if (view?.mode === "edit") {
    return (
      <div className="max-w-5xl mx-auto">
        <WorkplanBuilder unit={view.unit} workplan={view.workplan} onSave={() => {loadData();setView(null);}} onCancel={() => setView(null)} />
      </div>);

  }
  if (view?.mode === "detail") {
    return (
      <div className="max-w-5xl mx-auto">
        <WorkplanDetail
          workplan={view.workplan}
          unit={view.unit}
          onBack={() => setView(null)}
          onEdit={() => setView({ mode: "edit", workplan: view.workplan, unit: view.unit })} />
        
      </div>);

  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B] mb-1">Work Orders</h1>
          <p className="text-sm text-[#64748B]">Build, manage, and track work orders for units in recon.</p>
        </div>
      </div>

      {/* Build Workplan banner for eligible units */}
      {eligibleUnits.length > 0 &&
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
          <div className="text-xs font-bold text-blue-800 uppercase mb-2">Units Ready for Workplan</div>
          <div className="flex flex-wrap gap-2">
            {eligibleUnits.slice(0, 6).map((u) =>
          <button key={u.id} onClick={() => setView({ mode: "build", unit: u })}
          className="flex items-center gap-2 px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm hover:bg-blue-50 transition-colors">
                <span className="font-mono font-bold text-[#0D2137]">{u.stock_number || "—"}</span>
                <span className="text-[#64748B]">{[u.make, u.model].filter(Boolean).join(" ")}</span>
                <ChevronRight className="w-3 h-3 text-blue-400" />
              </button>
          )}
            {eligibleUnits.length > 6 && <span className="text-xs text-blue-600 self-center">+{eligibleUnits.length - 6} more</span>}
          </div>
        </div>
      }

      {/* Status tabs */}
      <div className="flex gap-1 border-b border-[#E2E8F0] mb-4 overflow-x-auto">
        {STATUS_TABS.map((s) =>
        <button key={s} onClick={() => setStatusFilter(s)}
        className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${statusFilter === s ? "border-[#0D2137] text-[#0D2137]" : "border-transparent text-[#64748B] hover:text-gray-800"}`}>
            {s}
            {s !== "All" &&
          <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500">
                {workplans.filter((w) => w.status === s).length}
              </span>
          }
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
        {loading ?
        <div className="p-12 text-center text-[#94A3B8] text-sm">Loading workplans…</div> :
        filtered.length === 0 ?
        <div className="p-12 text-center">
            <FileText className="w-10 h-10 text-[#E2E8F0] mx-auto mb-3" />
            <p className="text-sm text-[#94A3B8]">No workplans found.</p>
          </div> :

        <div className="overflow-x-auto">
            <table className="min-w-full text-sm divide-y divide-[#E2E8F0]">
              <thead style={{ backgroundColor: "#0D2137" }}>
                <tr>
                  {["WO #", "Stock #", "Make / Model", "Status", "Est. Cost", "Approved", "Actual", "Days", ""].map((h) =>
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
                )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map((wp) => {
                const unit = unitMap[wp.unit_card_id];
                const days = daysAgo(wp.created_date);
                return (
                  <tr key={wp.id} className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                  onClick={() => navigate(`/ReconWorkOrderCanvas/${wp.id}`)}>
                      <td className="px-4 py-3 font-mono font-bold text-[#0D2137]">{wp.wo_number || "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm text-[#334155]">{unit?.stock_number || "—"}</td>
                      <td className="px-4 py-3 text-[#334155]">{unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[wp.status] || "bg-gray-100 text-gray-600"}`}>{wp.status}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-[#334155]">{wp.est_total_cost ? `$${wp.est_total_cost.toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm text-[#334155]">{wp.approved_cost ? `$${wp.approved_cost.toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm text-[#334155]">{wp.actual_cost ? `$${wp.actual_cost.toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{days !== null ? `${days}d` : "—"}</td>
                      <td className="px-4 py-3 text-right text-xs text-blue-600 font-medium">View →</td>
                    </tr>);

              })}
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>);

}