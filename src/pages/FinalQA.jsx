import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, CheckCircle, XCircle, ShieldCheck, Camera, Wrench, ClipboardList, Star } from "lucide-react";

/*
 * SINGLE Final QA page (Workplan flow). The ReconPlan-flow FinalQAPage.jsx was removed
 * in the consolidation — its sales-release / disclosure capture was intentionally NOT
 * grafted here, because it wrote the SalesRelease/ReconPlan Base44 entities that are
 * being retired.
 *
 * TODO (post-migration repoint): when this page is repointed to the Supabase `final_qa`
 * table (which merges QC + sales release into one record), fold in the capabilities that
 * lived in the old FinalQAPage:
 *   - pre-QA gate: open jobs / open issues / disclosure-required counts (from inspection_results)
 *   - release decision (Release / Conditional / Hold)
 *   - sales-release fields: classification, disclosure items, sales notes,
 *     photos_complete / listing_ready / documents_complete
 * These map onto final_qa columns (margin, listing, lot position, sign-off) — recon.js
 * already exposes getFinalQAByUnit / getFinalQAByWorkplan / createFinalQA / updateFinalQA.
 * Reads/writes here stay on Base44 entities until the recon data is migrated to Supabase.
 */

const QA_STEPS = [
  { key: "workplan_audit",   label: "Workplan Audit",           icon: ClipboardList },
  { key: "acceptance",       label: "Acceptance Criteria",      icon: ShieldCheck  },
  { key: "function_test",    label: "Function Test",            icon: Wrench       },
  { key: "retail_check",     label: "Retail Check",             icon: Star         },
  { key: "photo_verify",     label: "Photo Verification",       icon: Camera       },
  { key: "signoff",          label: "Sign-Off",                 icon: CheckCircle  },
];

const ACCEPTANCE_CRITERIA = [
  "All workplan line items completed or documented as deferred",
  "No active oil or fluid leaks",
  "All safety guards and covers in place",
  "Lights, horn, backup alarm functional",
  "Seat belt / ROPS verified",
  "Tires / tracks within spec",
  "Steering and brakes responsive",
  "Hour meter / odometer recorded",
];

const RETAIL_CHECKS = [
  "Interior cleaned and deodorized",
  "Exterior washed and detailed",
  "Glass cleaned, no cracks",
  "Decals / logos presentable",
  "Keys / remotes present",
  "Battery charged or engine starts cleanly",
  "Fluids topped off",
];

const FUNCTION_TESTS = [
  "Engine starts and idles smoothly",
  "All gauges and warning lights clear",
  "Hydraulics function under load",
  "Drive / travel functions normal",
  "Attachments operate correctly",
  "PTO / auxiliary functions checked",
];

// ─── QA Checklist step component ─────────────────────────────────
function ChecklistStep({ items, checks, onToggle }) {
  return (
    <div className="space-y-2">
      {items.map((item, i) => {
        const checked = !!checks[i];
        return (
          <button key={i} onClick={() => onToggle(i)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-all ${
              checked ? "bg-green-50 border-green-300" : "bg-white border-[#E2E8F0] hover:bg-gray-50"
            }`}>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
              checked ? "bg-green-500 border-green-500" : "border-gray-300"
            }`}>
              {checked && <CheckCircle className="w-3.5 h-3.5 text-white fill-white" />}
            </div>
            <span className={`text-sm ${checked ? "text-green-800 line-through" : "text-[#334155]"}`}>{item}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── QA Workflow ──────────────────────────────────────────────────
function QAWorkflow({ unit, workplan, onComplete, onCancel }) {
  const [step, setStep] = useState(0);
  const [checks, setChecks] = useState({}); // { stepKey: { itemIdx: bool } }
  const [lineChecks, setLineChecks] = useState({});
  const [photoVerified, setPhotoVerified] = useState(false);
  const [signoffNotes, setSignoffNotes] = useState("");
  const [signoffBy, setSignoffBy] = useState("");
  const [saving, setSaving] = useState(false);
  const [actualCost, setActualCost] = useState(workplan?.approved_cost || workplan?.est_total_cost || "");

  const lineItems = workplan?.line_items || [];

  const toggleCheck = (stepKey, idx) => {
    setChecks(prev => ({
      ...prev,
      [stepKey]: { ...(prev[stepKey] || {}), [idx]: !prev[stepKey]?.[idx] }
    }));
  };

  const toggleLine = (idx) => setLineChecks(prev => ({ ...prev, [idx]: !prev[idx] }));

  const stepContent = (s) => {
    const key = QA_STEPS[s].key;
    if (key === "workplan_audit") {
      return (
        <div>
          <p className="text-sm text-[#64748B] mb-3">Verify all workplan items are complete or documented.</p>
          {lineItems.length === 0 ? (
            <p className="text-sm text-[#94A3B8] italic">No line items on workplan.</p>
          ) : (
            <div className="space-y-2">
              {lineItems.map((item, i) => (
                <button key={i} onClick={() => toggleLine(i)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-all ${
                    lineChecks[i] ? "bg-green-50 border-green-300" : "bg-white border-[#E2E8F0] hover:bg-gray-50"
                  }`}>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    lineChecks[i] ? "bg-green-500 border-green-500" : "border-gray-300"
                  }`}>
                    {lineChecks[i] && <CheckCircle className="w-3.5 h-3.5 text-white fill-white" />}
                  </div>
                  <div className="flex-1">
                    <div className={`text-sm ${lineChecks[i] ? "line-through text-green-700" : "text-[#334155]"}`}>{item.description}</div>
                    <div className="text-xs text-[#64748B]">{item.category} · {item.qty} × ${(parseFloat(item.unit_cost) || 0).toLocaleString()}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
          <div className="mt-4">
            <label className="input-label">Actual Recon Cost</label>
            <input type="number" value={actualCost} onChange={e => setActualCost(e.target.value)}
              placeholder="Enter actual cost" className="input-field" />
          </div>
        </div>
      );
    }
    if (key === "acceptance") {
      return <ChecklistStep items={ACCEPTANCE_CRITERIA} checks={checks[key] || {}} onToggle={idx => toggleCheck(key, idx)} />;
    }
    if (key === "function_test") {
      return <ChecklistStep items={FUNCTION_TESTS} checks={checks[key] || {}} onToggle={idx => toggleCheck(key, idx)} />;
    }
    if (key === "retail_check") {
      return <ChecklistStep items={RETAIL_CHECKS} checks={checks[key] || {}} onToggle={idx => toggleCheck(key, idx)} />;
    }
    if (key === "photo_verify") {
      return (
        <div className="text-center py-6">
          <Camera className="w-12 h-12 text-[#E2E8F0] mx-auto mb-4" />
          <p className="text-sm text-[#64748B] mb-6">Confirm that all required photos have been uploaded for this unit.</p>
          <button onClick={() => setPhotoVerified(v => !v)}
            className={`px-6 py-3 rounded-xl font-semibold text-sm border-2 transition-all ${
              photoVerified ? "bg-green-500 border-green-500 text-white" : "bg-white border-[#E2E8F0] text-[#334155] hover:bg-gray-50"
            }`}>
            {photoVerified ? "✓ Photos Verified" : "Mark Photos as Verified"}
          </button>
        </div>
      );
    }
    if (key === "signoff") {
      const linesDone = lineItems.length === 0 || Object.keys(lineChecks).length === lineItems.length;
      return (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-green-700 font-semibold text-sm mb-1">
              <CheckCircle className="w-4 h-4" /> Ready for Sign-Off
            </div>
            <p className="text-xs text-green-600">All QA steps completed. Sign off to mark this unit as Retail Ready.</p>
          </div>
          <div>
            <label className="input-label">Signed Off By</label>
            <input value={signoffBy} onChange={e => setSignoffBy(e.target.value)} placeholder="Your name" className="input-field" />
          </div>
          <div>
            <label className="input-label">Final Notes</label>
            <textarea value={signoffNotes} onChange={e => setSignoffNotes(e.target.value)} rows={3}
              placeholder="Any final notes, conditions, or observations…" className="input-field resize-none" />
          </div>
        </div>
      );
    }
    return null;
  };

  const canAdvance = () => {
    const key = QA_STEPS[step].key;
    if (key === "photo_verify") return photoVerified;
    if (key === "signoff") return !!signoffBy.trim();
    return true;
  };

  const handleSignOff = async () => {
    setSaving(true);
    await base44.entities.UnitCard.update(unit.id, {
      current_status: "Retail Ready",
      milestone_recon_complete: true,
      milestone_retail_ready: true,
      actual_recon_cost: parseFloat(actualCost) || undefined,
    });
    if (workplan?.id) {
      await base44.entities.Workplan.update(workplan.id, {
        status: "Complete",
        actual_cost: parseFloat(actualCost) || undefined,
      });
    }
    setSaving(false);
    onComplete();
  };

  const isLast = step === QA_STEPS.length - 1;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-5">
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">Final QA — {unit.stock_number || "—"}</h2>
          <p className="text-xs text-[#64748B]">{[unit.year, unit.make, unit.model].filter(Boolean).join(" ")}</p>
        </div>
      </div>

      {/* Step progress */}
      <div className="flex gap-1 mb-6 overflow-x-auto">
        {QA_STEPS.map((s, i) => {
          const Icon = s.icon;
          const done = i < step;
          const active = i === step;
          return (
            <div key={s.key} className="flex-1 min-w-[60px]">
              <div className={`h-1.5 rounded-full mb-1.5 ${done ? "bg-green-500" : active ? "bg-[#0D2137]" : "bg-gray-200"}`} />
              <div className={`flex flex-col items-center gap-0.5 ${active ? "opacity-100" : done ? "opacity-70" : "opacity-40"}`}>
                <Icon className={`w-3.5 h-3.5 ${done ? "text-green-500" : active ? "text-[#0D2137]" : "text-gray-400"}`} />
                <span className="text-[10px] text-center leading-tight text-[#64748B] hidden sm:block">{s.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Step content */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 mb-4 shadow-sm">
        <h3 className="text-sm font-bold text-[#0D2137] mb-4">{QA_STEPS[step].label}</h3>
        {stepContent(step)}
      </div>

      {/* Nav */}
      <div className="flex justify-between">
        <button onClick={() => setStep(s => s - 1)} disabled={step === 0}
          className="px-5 py-2.5 border border-[#E2E8F0] text-sm font-semibold rounded-lg text-[#334155] hover:bg-gray-50 disabled:opacity-40">
          Back
        </button>
        {isLast ? (
          <button onClick={handleSignOff} disabled={!canAdvance() || saving}
            className="px-6 py-2.5 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700 disabled:opacity-60 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            {saving ? "Saving…" : "Sign Off & Mark Retail Ready"}
          </button>
        ) : (
          <button onClick={() => setStep(s => s + 1)} disabled={!canAdvance()}
            className="px-6 py-2.5 bg-[#0D2137] text-white text-sm font-bold rounded-lg hover:bg-[#1B3A5C] disabled:opacity-60">
            Next →
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function FinalQA() {
  const [units, setUnits] = useState([]);
  const [workplans, setWorkplans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeQA, setActiveQA] = useState(null); // { unit, workplan }

  const loadData = () => {
    setLoading(true);
    Promise.all([
      base44.entities.UnitCard.filter({ current_status: "In Recon" }),
      base44.entities.Workplan.filter({ status: "Complete" }),
      base44.entities.Workplan.filter({ status: "Approved" }),
    ]).then(([u, wComplete, wApproved]) => {
      setUnits(u);
      setWorkplans([...wComplete, ...wApproved]);
      setLoading(false);
    });
  };

  useEffect(() => { loadData(); }, []);

  const wpMap = useMemo(() => {
    const m = {};
    workplans.forEach(w => { m[w.unit_card_id] = w; });
    return m;
  }, [workplans]);

  // Show units whose workplan is complete/approved
  const qaReady = useMemo(() =>
    units.filter(u => wpMap[u.id]),
    [units, wpMap]
  );

  const daysAgo = (date) => {
    if (!date) return null;
    return Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  };

  if (activeQA) {
    return (
      <div className="max-w-4xl mx-auto">
        <QAWorkflow
          unit={activeQA.unit}
          workplan={activeQA.workplan}
          onComplete={() => { setActiveQA(null); loadData(); }}
          onCancel={() => setActiveQA(null)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1E293B] mb-1">Final QA</h1>
        <p className="text-sm text-[#64748B]">
          Units ready for quality assurance. <span className="font-semibold text-[#0D2137]">{qaReady.length}</span> in queue.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-[#94A3B8] text-sm">Loading QA queue…</div>
        ) : qaReady.length === 0 ? (
          <div className="p-12 text-center">
            <ShieldCheck className="w-10 h-10 text-[#E2E8F0] mx-auto mb-3" />
            <p className="text-sm text-[#94A3B8]">No units ready for Final QA yet.</p>
            <p className="text-xs text-[#CBD5E1] mt-1">Units with a complete workplan will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm divide-y divide-[#E2E8F0]">
              <thead style={{ backgroundColor: "#0D2137" }}>
                <tr>
                  {["Stock #", "Make / Model", "WO #", "Recon Days", "Est. Cost", "Actual Cost", "Variance", "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {qaReady.map(unit => {
                  const wp = wpMap[unit.id];
                  const reconDays = daysAgo(unit.acquisition_date);
                  const est = wp?.est_total_cost || 0;
                  const actual = wp?.actual_cost;
                  const variance = actual != null ? actual - est : null;
                  return (
                    <tr key={unit.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-[#0D2137]">{unit.stock_number || "—"}</td>
                      <td className="px-4 py-3 text-[#334155]">{[unit.year, unit.make, unit.model].filter(Boolean).join(" ") || "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm text-[#64748B]">{wp?.wo_number || "—"}</td>
                      <td className="px-4 py-3">
                        {reconDays !== null ? (
                          <span className={`text-sm font-bold ${reconDays > 30 ? "text-red-600" : "text-[#334155]"}`}>{reconDays}d</span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-[#334155]">{est ? `$${est.toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3 font-mono text-sm text-[#334155]">{actual != null ? `$${actual.toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3">
                        {variance !== null ? (
                          <span className={`text-sm font-bold ${variance > 0 ? "text-red-600" : "text-green-600"}`}>
                            {variance > 0 ? "+" : ""}{variance.toLocaleString()}
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setActiveQA({ unit, workplan: wp })}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 transition-colors">
                          <ShieldCheck className="w-3.5 h-3.5" /> Start QA
                        </button>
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