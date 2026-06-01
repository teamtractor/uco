import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { useNavigate } from "react-router-dom";
import { differenceInDays, parseISO } from "date-fns";
import {
  FileSearch, ArrowLeft, Check, ChevronRight, ClipboardList,
  Shield, Wrench, FileText, CheckCircle, AlertTriangle, User } from
"lucide-react";

// ─── Complexity tier logic ────────────────────────────────────────
function getComplexityTier(unit) {
  const checks = unit.inspection_checks || {};
  const triage = checks.triage_level;
  if (triage === "major" || triage === "evaluation") return { label: "Complex", color: "bg-red-100 text-red-700" };
  if (triage === "standard") return { label: "Standard", color: "bg-yellow-100 text-yellow-800" };
  if (triage === "minor") return { label: "Minor", color: "bg-blue-100 text-blue-700" };
  if (triage === "ready") return { label: "Minimal", color: "bg-green-100 text-green-700" };
  return { label: "Unknown", color: "bg-gray-100 text-gray-600" };
}

// ─── Default inspection checklist (used when Supabase has no modules) ─
const DEFAULT_MODULES = [
{
  name: "Engine & Drivetrain",
  items: [
  "Engine starts and runs smoothly",
  "No excessive smoke on startup",
  "Transmission shifts properly",
  "No unusual engine noise",
  "Coolant system — no leaks",
  "Oil level and condition acceptable"]

},
{
  name: "Hydraulics",
  items: [
  "All cylinders extend/retract fully",
  "No visible hydraulic leaks",
  "Hydraulic oil level and condition",
  "Response time acceptable",
  "Hydraulic hoses — no wear/damage"]

},
{
  name: "Electrical",
  items: [
  "All lights operational",
  "Gauges/indicators functional",
  "Charging system OK",
  "Wiring harness — no damage",
  "Safety switches engaged properly"]

},
{
  name: "Structural & Body",
  items: [
  "Frame — no cracks or bends",
  "Sheet metal / body condition",
  "Paint / decal condition",
  "Cab doors & windows operational",
  "Steps / ladders / handrails secure"]

},
{
  name: "Undercarriage / Tires",
  items: [
  "Tire/track condition and tread",
  "Wheel lug torque acceptable",
  "Undercarriage wear within spec",
  "No loose or damaged components"]

},
{
  name: "Safety & Compliance",
  items: [
  "ROPS / FOPS intact",
  "Seat belt functional",
  "Fire extinguisher present",
  "Warning labels readable",
  "Backup alarm functional"]

}];


// ─── Queue ────────────────────────────────────────────────────────
function EvaluationQueue({ units, typeMap, onStart }) {
  if (units.length === 0) {
    return (
      <div className="text-center py-16">
        <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-3" />
        <p className="text-sm text-[#64748B]">No units awaiting evaluation.</p>
      </div>);

  }

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm divide-y divide-[#E2E8F0]">
          <thead style={{ backgroundColor: "#0D2137" }}>
            <tr>
              {["Stock #", "Make / Model", "Type", "Complexity", "Checked In", "Days Waiting", "Assigned To", ""].map((h) =>
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {units.map((u) => {
              const tier = getComplexityTier(u);
              const days = u.updated_date ? differenceInDays(new Date(), parseISO(u.updated_date)) : null;
              return (
                <tr key={u.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-[#0D2137]">{u.stock_number || u.qr_code_id || "—"}</td>
                  <td className="px-4 py-3 text-[#334155]">{[u.year, u.make, u.model].filter(Boolean).join(" ") || "—"}</td>
                  <td className="px-4 py-3 text-xs text-[#64748B]">{typeMap[u.equipment_type_id] || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${tier.color}`}>{tier.label}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#64748B]">{u.updated_date ? new Date(u.updated_date).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3">
                    {days !== null ?
                    <span className={`text-xs font-semibold ${days > 5 ? "text-red-600" : days > 2 ? "text-yellow-600" : "text-[#334155]"}`}>{days}d</span> :
                    "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#64748B]">{u.prepared_by || "Unassigned"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => onStart(u)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0D2137] text-white text-xs font-bold rounded-lg hover:bg-[#1B3A5C] transition-colors">
                      
                      Start Evaluation <ChevronRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>);

            })}
          </tbody>
        </table>
      </div>
    </div>);

}

// ─── Evaluation Workflow ──────────────────────────────────────────
const EVAL_STEPS = ["Identity Verify", "Inspection Checklist", "Function Test", "Scope Report"];

function EvalStepNav({ step }) {
  return (
    <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-2">
      {EVAL_STEPS.map((s, i) =>
      <div key={s} className="flex items-center gap-1 shrink-0">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
        i === step ? "bg-[#0D2137] text-white" : i < step ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"}`
        }>
            {i < step ? <Check className="w-3 h-3" /> : <span>{i + 1}</span>}
            <span>{s}</span>
          </div>
          {i < EVAL_STEPS.length - 1 && <div className="w-4 h-px bg-gray-300" />}
        </div>
      )}
    </div>);

}

function EvaluationWorkflow({ unit, typeName, onComplete, onCancel }) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Identity verification
  const [identityVerified, setIdentityVerified] = useState(false);
  const [identityNotes, setIdentityNotes] = useState("");

  // Inspection modules
  const [modules, setModules] = useState([]);
  const [loadingModules, setLoadingModules] = useState(true);
  const [checkResults, setCheckResults] = useState({});

  // Function test
  const [funcTests, setFuncTests] = useState({
    engine_run: "",
    hydraulic_test: "",
    drive_test: "",
    pto_test: "",
    electrical_test: ""
  });
  const [funcNotes, setFuncNotes] = useState("");

  // Scope report
  const [scopeItems, setScopeItems] = useState([]);
  const [newScopeItem, setNewScopeItem] = useState("");
  const [scopeSummary, setScopeSummary] = useState("");
  const [estimatedHours, setEstimatedHours] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("");

  useEffect(() => {
    // Try Supabase modules, fallback to defaults
    if (!typeName) {
      setModules(DEFAULT_MODULES);
      setLoadingModules(false);
      return;
    }
    base44.functions.invoke("getInspectionModules", { equipment_type: typeName }).
    then((res) => {
      const data = res.data;
      if (data.modules && data.modules.length > 0) {
        const parsed = data.modules.map((m) => ({
          name: m.module_name || m.name,
          items: m.items || m.checklist_items || []
        }));
        setModules(parsed);
      } else {
        setModules(DEFAULT_MODULES);
      }
      setLoadingModules(false);
    }).
    catch(() => {
      setModules(DEFAULT_MODULES);
      setLoadingModules(false);
    });
  }, [typeName]);

  const toggleCheck = (modIdx, itemIdx) => {
    const key = `${modIdx}-${itemIdx}`;
    setCheckResults((prev) => ({ ...prev, [key]: prev[key] === "pass" ? "fail" : prev[key] === "fail" ? "" : "pass" }));
  };

  const getCheckState = (modIdx, itemIdx) => checkResults[`${modIdx}-${itemIdx}`] || "";

  const addScopeItem = () => {
    if (!newScopeItem.trim()) return;
    setScopeItems((prev) => [...prev, newScopeItem.trim()]);
    setNewScopeItem("");
  };

  const removeScopeItem = (idx) => {
    setScopeItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleComplete = async () => {
    setSaving(true);
    const user = await base44.auth.me().catch(() => null);

    // Build inspection data
    const inspectionData = {
      identity_verified: identityVerified,
      identity_notes: identityNotes,
      checklist_results: checkResults,
      function_tests: funcTests,
      function_test_notes: funcNotes,
      scope_items: scopeItems,
      scope_summary: scopeSummary,
      estimated_hours: estimatedHours,
      estimated_cost: estimatedCost,
      evaluator: user?.email,
      evaluation_date: new Date().toISOString()
    };

    await base44.entities.UnitCard.update(unit.id, {
      current_status: "In Recon",
      inspection_checks: {
        ...(unit.inspection_checks || {}),
        ...inspectionData
      },
      inspection_notes: [unit.inspection_notes, funcNotes, scopeSummary].filter(Boolean).join("\n---\n"),
      milestone_inspection_complete: true,
      prepared_by: user?.email,
      prepared_date: new Date().toISOString().split("T")[0],
      est_recon_budget: estimatedCost ? parseFloat(estimatedCost) : undefined
    });

    setSaving(false);
    onComplete();
  };

  const next = () => setStep((s) => Math.min(s + 1, EVAL_STEPS.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const FUNC_TEST_ITEMS = [
  { key: "engine_run", label: "Engine Run Test" },
  { key: "hydraulic_test", label: "Hydraulic Cycle Test" },
  { key: "drive_test", label: "Drive / Travel Test" },
  { key: "pto_test", label: "PTO / Attachment Test" },
  { key: "electrical_test", label: "Full Electrical Test" }];


  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">Evaluation: {unit.stock_number || unit.qr_code_id || "Unit"}</h2>
          <p className="text-xs text-[#64748B]">{[unit.year, unit.make, unit.model].filter(Boolean).join(" ")} • {typeName || "Unknown Type"}</p>
        </div>
      </div>

      <EvalStepNav step={step} />

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 mb-4">
        {/* Step 0: Identity Verification */}
        {step === 0 &&
        <div>
            <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-1 flex items-center gap-2">
              <Shield className="w-4 h-4" /> Identity Verification
            </h3>
            <p className="text-xs text-[#64748B] mb-4">Confirm the unit identity matches records.</p>

            <div className="bg-gray-50 rounded-lg p-4 border border-[#E2E8F0] mb-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div><span className="text-xs text-[#64748B] uppercase font-semibold block">Stock #</span>{unit.stock_number || "—"}</div>
              <div><span className="text-xs text-[#64748B] uppercase font-semibold block">Make</span>{unit.make || "—"}</div>
              <div><span className="text-xs text-[#64748B] uppercase font-semibold block">Model</span>{unit.model || "—"}</div>
              <div><span className="text-xs text-[#64748B] uppercase font-semibold block">Year</span>{unit.year || "—"}</div>
              <div><span className="text-xs text-[#64748B] uppercase font-semibold block">Serial</span>{unit.serial_data?.primary_serial || unit.serial_data?.vin || "—"}</div>
              <div><span className="text-xs text-[#64748B] uppercase font-semibold block">Condition</span>{unit.condition || "—"}</div>
            </div>

            <div
            onClick={() => setIdentityVerified(!identityVerified)}
            className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
            identityVerified ? "border-green-500 bg-green-50" : "border-[#E2E8F0] bg-white hover:bg-gray-50"}`
            }>
            
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
            identityVerified ? "border-green-500 bg-green-500" : "border-gray-300"}`
            }>
                {identityVerified && <Check className="w-4 h-4 text-white" />}
              </div>
              <span className="text-sm font-medium text-[#334155]">I verify this unit matches the recorded identity information</span>
            </div>

            <label className="block text-xs font-semibold text-[#64748B] uppercase mt-4 mb-1">Identity Notes</label>
            <textarea
            value={identityNotes}
            onChange={(e) => setIdentityNotes(e.target.value)}
            rows={2}
            placeholder="Discrepancies, corrections, or notes…"
            className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137] resize-none" />
          
          </div>
        }

        {/* Step 1: Modular Inspection Checklist */}
        {step === 1 &&
        <div>
            <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-1 flex items-center gap-2">
              <ClipboardList className="w-4 h-4" /> Inspection Checklist
            </h3>
            <p className="text-xs text-[#64748B] mb-4">Tap items to mark Pass (green) or Fail (red). Tap again to clear.</p>

            {loadingModules ?
          <div className="text-sm text-[#94A3B8] py-8 text-center">Loading inspection modules…</div> :

          <div className="space-y-4">
                {modules.map((mod, mi) =>
            <div key={mi} className="border border-[#E2E8F0] rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-2.5 text-sm font-bold text-[#0D2137] border-b border-[#E2E8F0]">{mod.name}</div>
                    <div className="divide-y divide-[#F1F5F9]">
                      {mod.items.map((item, ii) => {
                  const state = getCheckState(mi, ii);
                  return (
                    <div
                      key={ii}
                      onClick={() => toggleCheck(mi, ii)}
                      className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                      state === "pass" ? "bg-green-50" : state === "fail" ? "bg-red-50" : "hover:bg-gray-50"}`
                      }>
                      
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      state === "pass" ? "border-green-500 bg-green-500" : state === "fail" ? "border-red-500 bg-red-500" : "border-gray-300"}`
                      }>
                              {state === "pass" && <Check className="w-3 h-3 text-white" />}
                              {state === "fail" && <span className="text-white text-xs font-bold">✕</span>}
                            </div>
                            <span className={`text-sm ${
                      state === "pass" ? "text-green-700" : state === "fail" ? "text-red-700 font-medium" : "text-[#334155]"}`
                      }>{typeof item === "string" ? item : item.label || item.name}</span>
                          </div>);

                })}
                    </div>
                  </div>
            )}
              </div>
          }
          </div>
        }

        {/* Step 2: Function Test */}
        {step === 2 &&
        <div>
            <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-1 flex items-center gap-2">
              <Wrench className="w-4 h-4" /> Function Test
            </h3>
            <p className="text-xs text-[#64748B] mb-4">Record results of operational tests.</p>

            <div className="space-y-3 mb-4">
              {FUNC_TEST_ITEMS.map(({ key, label }) =>
            <div key={key} className="flex items-center gap-3">
                  <span className="text-sm text-[#334155] w-48 shrink-0">{label}</span>
                  <div className="flex gap-1.5">
                    {["Pass", "Fail", "N/A"].map((val) =>
                <button
                  key={val}
                  onClick={() => setFuncTests((p) => ({ ...p, [key]: val }))}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                  funcTests[key] === val ?
                  val === "Pass" ? "bg-green-600 text-white border-green-600" :
                  val === "Fail" ? "bg-red-600 text-white border-red-600" :
                  "bg-gray-600 text-white border-gray-600" :
                  "bg-white text-[#64748B] border-[#E2E8F0] hover:bg-gray-50"}`
                  }>
                  
                        {val}
                      </button>
                )}
                  </div>
                </div>
            )}
            </div>

            <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">Function Test Notes</label>
            <textarea
            value={funcNotes}
            onChange={(e) => setFuncNotes(e.target.value)}
            rows={3}
            placeholder="Specific issues found, measurements, observations…"
            className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137] resize-none" />
          
          </div>
        }

        {/* Step 3: Scope Report */}
        {step === 3 &&
        <div>
            <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-1 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Scope Report
            </h3>
            <p className="text-xs text-[#64748B] mb-4">Define the work scope based on your evaluation findings.</p>

            {/* Add work items */}
            <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">Work Items</label>
            <div className="flex gap-2 mb-3">
              <input
              value={newScopeItem}
              onChange={(e) => setNewScopeItem(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addScopeItem())}
              placeholder="Add work item (e.g. Replace hydraulic hose)…"
              className="flex-1 border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137]" />
            
              <button onClick={addScopeItem} className="px-4 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C]">
                Add
              </button>
            </div>
            {scopeItems.length > 0 &&
          <div className="border border-[#E2E8F0] rounded-lg overflow-hidden mb-4">
                {scopeItems.map((item, i) =>
            <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-[#F1F5F9] last:border-0">
                    <span className="w-5 h-5 rounded-full bg-[#0D2137] text-white text-xs flex items-center justify-center shrink-0 font-bold">{i + 1}</span>
                    <span className="text-sm text-[#334155] flex-1">{item}</span>
                    <button onClick={() => removeScopeItem(i)} className="text-xs text-red-500 hover:text-red-700 font-medium">Remove</button>
                  </div>
            )}
              </div>
          }

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">Estimated Labor Hours</label>
                <input
                type="number"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
                placeholder="e.g. 8"
                className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137]" />
              
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">Estimated Cost ($)</label>
                <input
                type="number"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(e.target.value)}
                placeholder="e.g. 2500"
                className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137]" />
              
              </div>
            </div>

            <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">Summary / Recommendation</label>
            <textarea
            value={scopeSummary}
            onChange={(e) => setScopeSummary(e.target.value)}
            rows={4}
            placeholder="Overall assessment, recommended recon path, special considerations…"
            className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137] resize-none" />
          

            {/* Failed items summary */}
            {Object.entries(checkResults).filter(([, v]) => v === "fail").length > 0 &&
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="text-xs font-bold text-red-700 uppercase mb-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Failed Inspection Items
                </div>
                <ul className="text-sm text-red-700 space-y-0.5">
                  {Object.entries(checkResults).filter(([, v]) => v === "fail").map(([key]) => {
                const [mi, ii] = key.split("-").map(Number);
                const mod = modules[mi];
                const item = mod?.items?.[ii];
                const label = typeof item === "string" ? item : item?.label || item?.name || key;
                return <li key={key}>• {mod?.name}: {label}</li>;
              })}
                </ul>
              </div>
          }
          </div>
        }
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={step === 0 ? onCancel : prev}
          className="px-5 py-2.5 border border-[#E2E8F0] text-[#334155] text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors">
          
          {step === 0 ? "Cancel" : "Back"}
        </button>
        {step < EVAL_STEPS.length - 1 ?
        <button
          onClick={next}
          className="px-5 py-2.5 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] transition-colors">
          
            Next
          </button> :

        <button
          onClick={handleComplete}
          disabled={saving}
          className="px-6 py-2.5 text-white text-sm font-bold rounded-lg disabled:opacity-60 transition-colors"
          style={{ backgroundColor: "#C0392B" }}>
          
            {saving ? "Saving…" : "Complete Evaluation"}
          </button>
        }
      </div>
    </div>);

}

// ─── Main Page ────────────────────────────────────────────────────
export default function Evaluation() {
  const [units, setUnits] = useState([]);
  const [equipTypes, setEquipTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeUnit, setActiveUnit] = useState(null);

  const loadData = () => {
    setLoading(true);
    Promise.all([
    base44.entities.UnitCard.filter({ current_status: "In Inspection" }, "-updated_date"),
    base44.entities.EquipmentType.list()]
    ).then(([u, t]) => {
      setUnits(u);
      setEquipTypes(t);
      setLoading(false);
    });
  };

  useEffect(() => {loadData();}, []);

  const typeMap = useMemo(() => {
    const m = {};
    equipTypes.forEach((t) => {m[t.id] = t.name;});
    return m;
  }, [equipTypes]);

  const handleComplete = () => {
    setActiveUnit(null);
    loadData();
  };

  return (
    <div className="max-w-7xl mx-auto">
      {!activeUnit ?
      <>
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#1E293B] mb-1">Evaluate</h1>
            <p className="text-sm text-[#64748B]">
              Units in "In Inspection" status awaiting Mark's evaluation. <span className="font-semibold text-[#0D2137]">{units.length}</span> unit{units.length !== 1 ? "s" : ""} waiting.
            </p>
          </div>
          {loading ?
        <div className="p-12 text-center text-[#94A3B8] text-sm">Loading evaluation queue…</div> :

        <EvaluationQueue units={units} typeMap={typeMap} onStart={setActiveUnit} />
        }
        </> :

      <EvaluationWorkflow
        unit={activeUnit}
        typeName={typeMap[activeUnit.equipment_type_id] || ""}
        onComplete={handleComplete}
        onCancel={() => setActiveUnit(null)} />

      }
    </div>);

}