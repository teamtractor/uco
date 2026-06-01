import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle, XCircle, ArrowLeft, CheckSquare } from "lucide-react";

const TIER_COLORS = {
  Minor: "bg-green-100 text-green-700",
  Standard: "bg-blue-100 text-blue-700",
  Complex: "bg-yellow-100 text-yellow-800",
  Major: "bg-red-100 text-red-700",
};

const RATING_COLORS = { A: "text-green-600", B: "text-blue-600", C: "text-yellow-600", D: "text-red-600" };

const LINE_DECISION_OPTIONS = ["Approve", "Reject", "Partial", "Alt"];
const LINE_COLORS = {
  Approve: "bg-green-600 text-white border-green-600",
  Reject: "bg-red-500 text-white border-red-500",
  Partial: "bg-yellow-500 text-white border-yellow-500",
  Alt: "bg-purple-600 text-white border-purple-600",
};

function calcMargin(wp, unit) {
  const listPrice = unit?.target_list_price || wp.target_list_price;
  const acqCost = (unit?.purchase_trade_value || 0) + (unit?.transport_cost || 0);
  const estRecon = wp.est_total_cost || 0;
  if (!listPrice || listPrice === 0) return null;
  const margin = ((listPrice - acqCost - estRecon) / listPrice) * 100;
  return Math.round(margin);
}

// ─── Approval Review ──────────────────────────────────────────────
function ApprovalReview({ workplan, unit, onBack, onFinalize }) {
  const lineItems = workplan.line_items || [];
  const [decisions, setDecisions] = useState(workplan.line_decisions || {});
  const [partialAmounts, setPartialAmounts] = useState({});
  const [approvalNotes, setApprovalNotes] = useState(workplan.approval_notes || "");
  const [finalDecision, setFinalDecision] = useState("");
  const [saving, setSaving] = useState(false);

  const setLineDecision = (idx, val) => {
    setDecisions(prev => ({ ...prev, [idx]: val }));
  };

  // Calculate revised totals based on per-line decisions
  const revisedTotal = useMemo(() => {
    return lineItems.reduce((sum, item, i) => {
      const d = decisions[i];
      const lineTotal = (parseFloat(item.unit_cost) || 0) * (parseFloat(item.qty) || 1);
      if (!d || d === "Approve") return sum + lineTotal;
      if (d === "Reject") return sum;
      if (d === "Partial") return sum + (parseFloat(partialAmounts[i]) || lineTotal * 0.5);
      if (d === "Alt") return sum + (parseFloat(partialAmounts[i]) || lineTotal * 0.8);
      return sum + lineTotal;
    }, 0);
  }, [lineItems, decisions, partialAmounts]);

  const margin = useMemo(() => {
    const listPrice = unit?.target_list_price || workplan.target_list_price;
    const acqCost = (unit?.purchase_trade_value || 0) + (unit?.transport_cost || 0);
    if (!listPrice) return null;
    return Math.round(((listPrice - acqCost - revisedTotal) / listPrice) * 100);
  }, [unit, workplan, revisedTotal]);

  const approvedCount = Object.values(decisions).filter(d => d === "Approve").length;
  const rejectedCount = Object.values(decisions).filter(d => d === "Reject").length;

  const handleFinalize = async () => {
    if (!finalDecision) return;
    setSaving(true);
    const user = await base44.auth.me().catch(() => null);
    const newStatus = finalDecision === "Approved" || finalDecision === "Approved with Changes" ? "Approved" : "Rejected";

    await base44.entities.Workplan.update(workplan.id, {
      status: newStatus,
      approval_decision: finalDecision,
      approved_cost: revisedTotal,
      line_decisions: decisions,
      approval_notes: approvalNotes,
      approved_by: user?.email,
      approved_date: new Date().toISOString(),
    });

    // If approved, update the UnitCard budget
    if (newStatus === "Approved" && unit) {
      await base44.entities.UnitCard.update(unit.id, {
        est_recon_budget: revisedTotal,
        current_status: "In Recon",
      });
    }

    setSaving(false);
    onFinalize();
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">Review: {workplan.wo_number}</h2>
          <p className="text-xs text-[#64748B]">{unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") + ` · STK ${unit.stock_number || "—"}` : "—"}</p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          { label: "Est. Total", value: `$${(workplan.est_total_cost || 0).toLocaleString()}` },
          { label: "Revised Total", value: `$${Math.round(revisedTotal).toLocaleString()}`, highlight: true },
          { label: "List Price", value: unit?.target_list_price ? `$${unit.target_list_price.toLocaleString()}` : "—" },
          { label: "Margin", value: margin !== null ? `${margin}%` : "—", alert: margin !== null && margin < 20 },
        ].map(({ label, value, highlight, alert }) => (
          <div key={label} className={`rounded-xl border p-4 ${highlight ? "bg-[#0D2137] border-[#0D2137]" : alert ? "bg-red-50 border-red-200" : "bg-white border-[#E2E8F0]"}`}>
            <div className={`text-xs uppercase font-semibold mb-1 ${highlight ? "text-gray-300" : alert ? "text-red-600" : "text-[#64748B]"}`}>{label}</div>
            <div className={`font-bold text-lg ${highlight ? "text-white" : alert ? "text-red-700" : "text-[#1E293B]"}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* Tally */}
      <div className="flex gap-3 mb-4 text-xs font-semibold">
        <span className="px-3 py-1.5 bg-green-100 text-green-700 rounded-full">{approvedCount} Approved</span>
        <span className="px-3 py-1.5 bg-red-100 text-red-700 rounded-full">{rejectedCount} Rejected</span>
        <span className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full">{lineItems.length - approvedCount - rejectedCount} Pending</span>
      </div>

      {/* Line items */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden mb-4">
        <div className="px-4 py-3 bg-gray-50 border-b border-[#E2E8F0]">
          <div className="text-xs font-bold text-[#0D2137] uppercase tracking-wider">Line Item Decisions</div>
        </div>
        {lineItems.length === 0 ? (
          <p className="p-5 text-sm text-[#94A3B8]">No line items.</p>
        ) : lineItems.map((item, i) => {
          const lineTotal = (parseFloat(item.unit_cost) || 0) * (parseFloat(item.qty) || 1);
          const d = decisions[i];
          return (
            <div key={i} className={`flex flex-wrap items-center gap-3 px-4 py-3 border-b border-[#F1F5F9] last:border-0 transition-colors ${
              d === "Approve" ? "bg-green-50" : d === "Reject" ? "bg-red-50" : ""
            }`}>
              <span className="w-5 text-xs text-gray-400 font-mono">{i + 1}</span>
              <div className="flex-1 min-w-[160px]">
                <div className="text-sm font-medium text-[#334155]">{item.description}</div>
                <div className="text-xs text-[#64748B]">{item.category} · {item.qty} × ${(parseFloat(item.unit_cost) || 0).toLocaleString()}</div>
              </div>
              <div className="font-mono font-semibold text-sm text-[#0D2137] w-24 text-right">${lineTotal.toLocaleString()}</div>
              {/* Decision buttons */}
              <div className="flex gap-1">
                {LINE_DECISION_OPTIONS.map(opt => (
                  <button key={opt} onClick={() => setLineDecision(i, opt)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors ${
                      d === opt ? LINE_COLORS[opt] : "bg-white text-[#64748B] border-[#E2E8F0] hover:bg-gray-50"
                    }`}>
                    {opt}
                  </button>
                ))}
              </div>
              {(d === "Partial" || d === "Alt") && (
                <input
                  type="number"
                  value={partialAmounts[i] || ""}
                  onChange={e => setPartialAmounts(p => ({ ...p, [i]: e.target.value }))}
                  placeholder="Revised $"
                  className="w-24 text-xs border border-[#E2E8F0] rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#0D2137]"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Final decision */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 mb-4">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-3">Final Decision</h3>
        <div className="flex gap-3 mb-4">
          {["Approved", "Approved with Changes", "Rejected"].map(opt => (
            <button key={opt} onClick={() => setFinalDecision(opt)}
              className={`flex-1 py-3 text-sm font-semibold rounded-lg border-2 transition-all ${
                finalDecision === opt
                  ? opt === "Approved" ? "border-green-500 bg-green-600 text-white"
                    : opt === "Rejected" ? "border-red-500 bg-red-600 text-white"
                    : "border-yellow-500 bg-yellow-500 text-white"
                  : "border-[#E2E8F0] bg-white text-[#334155] hover:bg-gray-50"
              }`}>
              {opt}
            </button>
          ))}
        </div>
        <label className="input-label">Approval Notes</label>
        <textarea value={approvalNotes} onChange={e => setApprovalNotes(e.target.value)} rows={3}
          placeholder="Notes, conditions, instructions to shop…"
          className="input-field resize-none" />
      </div>

      <div className="flex justify-between">
        <button onClick={onBack} className="px-5 py-2.5 border border-[#E2E8F0] text-[#334155] text-sm font-semibold rounded-lg hover:bg-gray-50">
          Back
        </button>
        <button onClick={handleFinalize} disabled={!finalDecision || saving}
          className="px-6 py-2.5 bg-[#C0392B] text-white text-sm font-bold rounded-lg hover:bg-[#a93226] disabled:opacity-60 flex items-center gap-2">
          <CheckSquare className="w-4 h-4" />
          {saving ? "Saving…" : "Finalize Approval"}
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function Approvals() {
  const [workplans, setWorkplans] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeWp, setActiveWp] = useState(null);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      base44.entities.Workplan.filter({ status: "Pending Approval" }, "-submitted_date"),
      base44.entities.UnitCard.list(),
    ]).then(([w, u]) => {
      setWorkplans(w);
      setUnits(u);
      setLoading(false);
    });
  };

  useEffect(() => { loadData(); }, []);

  const unitMap = useMemo(() => {
    const m = {};
    units.forEach(u => { m[u.id] = u; });
    return m;
  }, [units]);

  const daysAgo = (date) => {
    if (!date) return null;
    return Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  };

  const handleFinalize = () => {
    setActiveWp(null);
    loadData();
  };

  if (activeWp) {
    return (
      <div className="max-w-5xl mx-auto">
        <ApprovalReview
          workplan={activeWp}
          unit={unitMap[activeWp.unit_card_id]}
          onBack={() => setActiveWp(null)}
          onFinalize={handleFinalize}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1E293B] mb-1">Approvals Queue</h1>
        <p className="text-sm text-[#64748B]">
          Workplans pending Sean's review. <span className="font-semibold text-[#0D2137]">{workplans.length}</span> awaiting decision.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-[#94A3B8] text-sm">Loading approvals queue…</div>
        ) : workplans.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-3" />
            <p className="text-sm text-[#94A3B8]">No workplans pending approval.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm divide-y divide-[#E2E8F0]">
              <thead style={{ backgroundColor: "#0D2137" }}>
                <tr>
                  {["WO #", "Stock #", "Make / Model", "Tier", "Eval Rating", "Total Est.", "Margin %", "Go/No-Go", "Days Pending", ""].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {workplans.map(wp => {
                  const unit = unitMap[wp.unit_card_id];
                  const margin = calcMargin(wp, unit);
                  const days = daysAgo(wp.submitted_date || wp.created_date);
                  return (
                    <tr key={wp.id} className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                      onClick={() => setActiveWp(wp)}>
                      <td className="px-4 py-3 font-mono font-bold text-[#0D2137]">{wp.wo_number || "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm text-[#334155]">{unit?.stock_number || "—"}</td>
                      <td className="px-4 py-3 text-[#334155]">{unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "—"}</td>
                      <td className="px-4 py-3">
                        {wp.tier ? <span className={`px-2 py-0.5 rounded text-xs font-medium ${TIER_COLORS[wp.tier] || "bg-gray-100 text-gray-600"}`}>{wp.tier}</span> : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {wp.eval_rating ? <span className={`font-bold text-base ${RATING_COLORS[wp.eval_rating] || "text-gray-600"}`}>{wp.eval_rating}</span> : "—"}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-[#334155]">{wp.est_total_cost ? `$${wp.est_total_cost.toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3">
                        {margin !== null ? (
                          <span className={`text-sm font-bold ${margin >= 30 ? "text-green-600" : margin >= 15 ? "text-yellow-600" : "text-red-600"}`}>
                            {margin}%
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {margin !== null ? (
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            margin >= 25 ? "bg-green-100 text-green-700" : margin >= 10 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-700"
                          }`}>
                            {margin >= 25 ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            {margin >= 25 ? "Go" : margin >= 10 ? "Caution" : "No-Go"}
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {days !== null ? (
                          <span className={`text-xs font-semibold ${days > 3 ? "text-red-600" : "text-[#334155]"}`}>{days}d</span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-xs text-blue-600 font-medium">Review →</span>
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