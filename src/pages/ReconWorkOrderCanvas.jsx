import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import {
  ArrowLeft, Loader2, AlertCircle, Package,
  Plus, Trash2, CheckCircle, XCircle, ChevronDown, ChevronRight, AlertTriangle,
  Save
} from "lucide-react";

const LABOR_RATE = 65;
const MACHINE_SECTIONS = [
  "Engine Compartment","Electrical","Hydraulic",
  "Operator Station","Powertrain","Body/Frame","Attachments","Other"
];

const STATUS_WP_COLORS = {
  Draft: "bg-gray-100 text-gray-600",
  "Pending Approval": "bg-yellow-100 text-yellow-800",
  Approved: "bg-green-100 text-green-700",
  "In Progress": "bg-blue-100 text-blue-800",
  Complete: "bg-indigo-100 text-indigo-700",
  Rejected: "bg-red-100 text-red-700",
};
const APPROVAL_BADGE = {
  approved: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-800",
  rejected: "bg-red-100 text-red-700",
  draft: "bg-gray-100 text-gray-500",
};
const EXEC_BADGE = {
  not_started: "bg-blue-50 text-blue-600",
  in_progress: "bg-yellow-100 text-yellow-700",
  complete: "bg-green-100 text-green-700",
  blocked: "bg-red-100 text-red-700",
};

function fmt$(n) { return n ? `$${Number(n).toLocaleString()}` : "—"; }
function Badge({ label, colorClass }) {
  return <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${colorClass || "bg-gray-100 text-gray-500"}`}>{label}</span>;
}

function CollapsibleCard({ title, badge, rightContent, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <button type="button" onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100 hover:bg-gray-100 transition-colors text-left">
        {open ? <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />}
        <span className="text-xs font-bold uppercase tracking-widest text-[#0D2137]">{title}</span>
        {badge && <span className="ml-1">{badge}</span>}
        {rightContent && <span className="ml-auto">{rightContent}</span>}
      </button>
      {open && <div className="p-4">{children}</div>}
    </div>
  );
}

function EconomicBar({ workplan, laborEntries }) {
  const approved = parseFloat(workplan?.approved_cost) || parseFloat(workplan?.est_total_cost) || 0;
  const laborCost = (laborEntries || []).reduce((s, e) => s + (parseFloat(e.hours) || 0) * (parseFloat(e.internal_rate) || LABOR_RATE), 0);
  const partsActual = (workplan?.line_items || []).reduce((s, i) => s + (parseFloat(i.parts_actual) || 0), 0);
  const outsourceActual = (workplan?.line_items || []).reduce((s, i) => s + (parseFloat(i.outsource_actual) || 0), 0);
  const actual = laborCost + partsActual + outsourceActual;
  const varDollar = approved > 0 ? actual - approved : null;
  const varPct = approved > 0 && varDollar != null ? (varDollar / approved) * 100 : null;
  const daysOpen = workplan?.created_date ? Math.floor((Date.now() - new Date(workplan.created_date)) / 86400000) : null;
  const varColor = varPct == null ? "text-gray-300" : Math.abs(varPct) <= 10 ? "text-green-400" : Math.abs(varPct) <= 20 ? "text-yellow-300" : Math.abs(varPct) <= 30 ? "text-orange-400" : "text-red-400";

  return (
    <div className="sticky top-14 md:top-16 z-30 bg-[#0D2137] border-b border-[#1B3A5C] shadow">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 shrink-0">Economics</span>
        <div className="flex items-center gap-6 ml-2 divide-x divide-[#1B3A5C]">
          {[
            { label: "Approved", val: fmt$(approved || null), color: "text-white" },
            { label: "Actual Spend", val: fmt$(actual || null), color: "text-white" },
            { label: "Variance $", val: varDollar != null ? fmt$(varDollar) : "—", color: varColor },
            { label: "Variance %", val: varPct != null ? `${varPct.toFixed(1)}%` : "—", color: varColor },
            { label: "Days Open", val: daysOpen != null ? `${daysOpen}d` : "—", color: "text-white" },
          ].map(({ label, val, color }, i) => (
            <div key={label} className={`flex flex-col items-center min-w-[70px] shrink-0 ${i > 0 ? "pl-6" : ""}`}>
              <div className={`text-sm font-bold font-mono ${color}`}>{val}</div>
              <div className="text-[10px] text-gray-500 uppercase tracking-wide mt-0.5 whitespace-nowrap">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LineItemRow({ item, viewMode, onChange, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const set = (k, v) => onChange({ ...item, [k]: v });
  const canEdit = viewMode === "manager";
  const canExec = viewMode === "technician" || viewMode === "manager";

  return (
    <div className={`border-b border-gray-100 last:border-0 ${item.safety_flag ? "border-l-[3px] border-red-500" : ""}`}>
      <div className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 text-xs">
        <button type="button" onClick={() => setExpanded(o => !o)} className="text-gray-400 shrink-0">
          {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
        {item.safety_flag && <AlertTriangle className="w-3 h-3 text-red-500 shrink-0" />}
        <div className="flex-1 min-w-0">
          {canEdit ? (
            <input value={item.job || item.title || ""} onChange={e => set("job", e.target.value)}
              className="w-full text-sm font-medium text-gray-800 border-0 bg-transparent focus:outline-none focus:bg-white focus:border-b focus:border-blue-300 py-0"
              placeholder="Job description" />
          ) : (
            <span className="font-medium text-gray-800">{item.job || item.title || "—"}</span>
          )}
        </div>
        <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${
          item.priority === "High" ? "bg-red-50 text-red-700" : item.priority === "Low" ? "bg-gray-50 text-gray-600" : "bg-yellow-50 text-yellow-700"
        }`}>{item.priority || "Med"}</span>
        <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${APPROVAL_BADGE[item.approval_status] || APPROVAL_BADGE.draft}`}>
          {item.approval_status || "draft"}
        </span>
        {canExec ? (
          <select value={item.execution_status || "not_started"} onChange={e => set("execution_status", e.target.value)}
            className="text-xs border border-gray-200 rounded px-1 py-0.5 bg-white">
            {["not_started","in_progress","complete","blocked"].map(s => <option key={s} value={s}>{s.replace(/_/g," ")}</option>)}
          </select>
        ) : (
          <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${EXEC_BADGE[item.execution_status] || EXEC_BADGE.not_started}`}>
            {(item.execution_status || "not started").replace(/_/g," ")}
          </span>
        )}
        {canEdit && (
          <button onClick={onDelete} className="text-red-400 hover:text-red-600 ml-1 shrink-0"><Trash2 className="w-3 h-3" /></button>
        )}
      </div>
      {expanded && (
        <div className="px-8 pb-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-xs bg-blue-50/30">
          {[
            { label: "Component Group", key: "component_group" },
            { label: "Service Group", key: "service_group" },
            { label: "Service Domain", key: "service_domain" },
          ].map(({ label, key }) => (
            <div key={key}>
              <div className="text-gray-500 uppercase font-semibold mb-0.5">{label}</div>
              {canEdit ? (
                <input value={item[key] || ""} onChange={e => set(key, e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded px-1.5 py-1 bg-white" />
              ) : <span>{item[key] || "—"}</span>}
            </div>
          ))}
          {[
            { label: "Labor Est", key: "labor_estimate" },
            { label: "Labor Act", key: "labor_actual" },
            { label: "Parts Est", key: "parts_estimate" },
            { label: "Parts Act", key: "parts_actual" },
            { label: "Out. Est", key: "outsource_estimate" },
            { label: "Out. Act", key: "outsource_actual" },
          ].map(({ label, key }) => (
            <div key={key}>
              <div className="text-gray-500 uppercase font-semibold mb-0.5">{label}</div>
              {canEdit ? (
                <input type="number" value={item[key] || ""} onChange={e => set(key, e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded px-1.5 py-1 bg-white" placeholder="$" />
              ) : <span className="font-mono">{item[key] ? fmt$(item[key]) : "—"}</span>}
            </div>
          ))}
          <div>
            <div className="text-gray-500 uppercase font-semibold mb-0.5">Safety Flag</div>
            {canEdit ? (
              <label className="flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={!!item.safety_flag} onChange={e => set("safety_flag", e.target.checked)} />
                <span>{item.safety_flag ? "Yes" : "No"}</span>
              </label>
            ) : <span>{item.safety_flag ? "⚠ Yes" : "No"}</span>}
          </div>
          <div className="col-span-2">
            <div className="text-gray-500 uppercase font-semibold mb-0.5">Acceptance Criterion</div>
            {canEdit ? (
              <input value={item.acceptance_criterion || ""} onChange={e => set("acceptance_criterion", e.target.value)}
                className="w-full text-xs border border-gray-200 rounded px-1.5 py-1 bg-white" placeholder="Pass criterion" />
            ) : <span>{item.acceptance_criterion || "—"}</span>}
          </div>
          {item.before_photo_url && (
            <div>
              <div className="text-gray-500 uppercase font-semibold mb-0.5">Before</div>
              <a href={item.before_photo_url} target="_blank" rel="noreferrer">
                <img src={item.before_photo_url} alt="Before" className="h-12 w-16 object-cover rounded border border-gray-200 hover:opacity-80" />
              </a>
            </div>
          )}
          {item.after_photo_url && (
            <div>
              <div className="text-gray-500 uppercase font-semibold mb-0.5">After</div>
              <a href={item.after_photo_url} target="_blank" rel="noreferrer">
                <img src={item.after_photo_url} alt="After" className="h-12 w-16 object-cover rounded border border-gray-200 hover:opacity-80" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LineItemsSection({ lineItems, onChange, viewMode }) {
  const [addingSection, setAddingSection] = useState(null);
  const [newJob, setNewJob] = useState("");
  const [newPriority, setNewPriority] = useState("Medium");

  const grouped = MACHINE_SECTIONS.reduce((acc, sec) => {
    acc[sec] = lineItems.filter(i => (i.section || "Other") === sec);
    return acc;
  }, {});

  const addItem = (sec) => {
    if (!newJob.trim()) return;
    onChange([...lineItems, { id: Date.now(), section: sec, job: newJob, priority: newPriority, execution_status: "not_started", approval_status: "draft", safety_flag: false }]);
    setNewJob(""); setNewPriority("Medium"); setAddingSection(null);
  };

  const updateItem = (id, updated) => onChange(lineItems.map(i => i.id === id ? updated : i));
  const deleteItem = (id) => onChange(lineItems.filter(i => i.id !== id));

  return (
    <div className="space-y-3">
      {viewMode === "manager" && (
        <div className="flex justify-end">
          <button onClick={() => setAddingSection("__top")}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 min-h-[36px]">
            <Plus className="w-4 h-4" /> Add Line Item
          </button>
        </div>
      )}
      {addingSection === "__top" && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex gap-2 flex-wrap items-end">
          <div className="flex-1 min-w-[180px]">
            <label className="text-xs text-gray-500 font-semibold uppercase mb-1 block">Section</label>
            <select value={addingSection === "__top" ? "Engine Compartment" : addingSection}
              onChange={e => setAddingSection(e.target.value)}
              className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 bg-white">
              {MACHINE_SECTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs text-gray-500 font-semibold uppercase mb-1 block">Job Description *</label>
            <input value={newJob} onChange={e => setNewJob(e.target.value)} placeholder="e.g. Replace hydraulic hose"
              className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 bg-white" />
          </div>
          <div className="min-w-[100px]">
            <label className="text-xs text-gray-500 font-semibold uppercase mb-1 block">Priority</label>
            <select value={newPriority} onChange={e => setNewPriority(e.target.value)}
              className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 bg-white">
              {["High","Medium","Low"].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={() => addItem(addingSection === "__top" ? "Engine Compartment" : addingSection)}
              className="px-3 py-1.5 bg-[#0D2137] text-white text-xs rounded font-medium min-h-[34px]">Add</button>
            <button onClick={() => setAddingSection(null)}
              className="px-3 py-1.5 border border-gray-200 text-gray-600 text-xs rounded bg-white min-h-[34px]">Cancel</button>
          </div>
        </div>
      )}
      {MACHINE_SECTIONS.map(sec => {
        const items = grouped[sec];
        if (items.length === 0 && viewMode !== "manager") return null;
        return (
          <div key={sec} className="border border-gray-100 rounded-lg overflow-hidden">
            <div className="bg-blue-50 px-3 py-2 flex items-center gap-2 border-b border-blue-100">
              <span className="text-xs font-bold text-[#0D2137] uppercase tracking-wider">{sec}</span>
              <span className="text-xs text-gray-400">({items.length})</span>
            </div>
            {items.map(item => (
              <LineItemRow key={item.id} item={item} viewMode={viewMode}
                onChange={(updated) => updateItem(item.id, updated)}
                onDelete={() => deleteItem(item.id)} />
            ))}
            {viewMode === "manager" && (
              addingSection === sec ? (
                <div className="p-3 bg-blue-50 border-t border-blue-100 flex gap-2 flex-wrap items-end">
                  <div className="flex-1 min-w-[200px]">
                    <input value={newJob} onChange={e => setNewJob(e.target.value)} placeholder="Job description *"
                      className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 bg-white" />
                  </div>
                  <select value={newPriority} onChange={e => setNewPriority(e.target.value)}
                    className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white">
                    {["High","Medium","Low"].map(p => <option key={p}>{p}</option>)}
                  </select>
                  <button onClick={() => addItem(sec)} className="px-3 py-1.5 bg-[#0D2137] text-white text-xs rounded font-medium min-h-[34px]">Add</button>
                  <button onClick={() => setAddingSection(null)} className="px-3 py-1.5 border border-gray-200 text-gray-600 text-xs rounded bg-white min-h-[34px]">Cancel</button>
                </div>
              ) : (
                <div className="px-3 py-2 border-t border-gray-50">
                  <button onClick={() => { setAddingSection(sec); setNewJob(""); }}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 min-h-[34px]">
                    <Plus className="w-3 h-3" /> Add to {sec}
                  </button>
                </div>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ReconWorkOrderCanvas() {
  const navigate = useNavigate();
  const workplanId = new URLSearchParams(window.location.search).get("id");

  const [workplan, setWorkplan] = useState(null);
  const [unit, setUnit] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [laborEntries, setLaborEntries] = useState([]);
  const [parts, setParts] = useState([]);
  const [vendorWork, setVendorWork] = useState([]);
  const [finalQAs, setFinalQAs] = useState([]);
  const [salesRelease, setSalesRelease] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [viewMode, setViewMode] = useState("manager");
  const [currentUser, setCurrentUser] = useState(null);

  // Labor form
  const [addingLabor, setAddingLabor] = useState(false);
  const [laborForm, setLaborForm] = useState({ technician: "", hours: "", work_date: new Date().toISOString().slice(0,10), notes: "" });

  const loadAll = useCallback(async () => {
    if (!workplanId) { setError("No work order ID in URL."); setLoading(false); return; }
    setLoading(true); setError(null);
    try {
      const [wp, user] = await Promise.all([
        base44.entities.Workplan.get(workplanId),
        base44.auth.me().catch(() => null),
      ]);
      if (!wp) throw new Error("Work order not found.");
      setWorkplan(wp);
      setCurrentUser(user);
      if (user?.email) setLaborForm(p => ({ ...p, technician: user.email }));

      if (wp.unit_card_id) {
        const [uc, ph, lb, pr, vw, qa, sr] = await Promise.all([
          base44.entities.UnitCard.get(wp.unit_card_id).catch(() => null),
          base44.entities.UnitPhoto.filter({ unit_card_id: wp.unit_card_id }).catch(() => []),
          base44.entities.LaborEntry.filter({ unit_card_id: wp.unit_card_id }).catch(() => []),
          base44.entities.PartsRequirement.filter({ unit_card_id: wp.unit_card_id }).catch(() => []),
          base44.entities.VendorWork.filter({ unit_card_id: wp.unit_card_id }).catch(() => []),
          base44.entities.FinalReconQA.filter({ unit_card_id: wp.unit_card_id }).catch(() => []),
          base44.entities.SalesRelease.filter({ unit_card_id: wp.unit_card_id }).catch(() => []),
        ]);
        setUnit(uc);
        setPhotos(ph || []);
        setLaborEntries(lb || []);
        setParts(pr || []);
        setVendorWork(vw || []);
        setFinalQAs(qa || []);
        setSalesRelease(sr?.[0] || null);
      }
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  }, [workplanId]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const saveField = async (fields) => {
    setSaving(true);
    try {
      const updated = { ...workplan, ...fields };
      await base44.entities.Workplan.update(workplanId, fields);
      setWorkplan(updated);
      setSaved(true); setTimeout(() => setSaved(false), 2000);
    } finally { setSaving(false); }
  };

  const saveLineItems = (items) => saveField({ line_items: items });

  const addLabor = async () => {
    if (!laborForm.technician || !laborForm.hours) return;
    const hours = parseFloat(laborForm.hours) || 0;
    const entry = await base44.entities.LaborEntry.create({
      ...laborForm, unit_card_id: workplan.unit_card_id,
      hours, internal_rate: LABOR_RATE, extended_cost: hours * LABOR_RATE, labor_type: "Regular",
    });
    setLaborEntries(p => [...p, entry]);
    setLaborForm(p => ({ ...p, hours: "", notes: "" }));
    setAddingLabor(false);
  };

  const submitForApproval = () => saveField({ status: "Pending Approval", submitted_date: new Date().toISOString(), submitted_by: currentUser?.email });
  const approveWO = () => saveField({ status: "Approved", approval_decision: "Approved", approved_by: currentUser?.email, approved_date: new Date().toISOString() });
  const rejectWO = () => {
    const reason = prompt("Rejection reason:");
    if (reason !== null) saveField({ status: "Rejected", approval_decision: "Rejected", approved_by: currentUser?.email, approval_notes: reason });
  };
  const createFinalQA = async () => {
    const qa = await base44.entities.FinalReconQA.create({ unit_card_id: workplan.unit_card_id, recon_plan_id: workplanId, qa_by: currentUser?.email, qa_date: new Date().toISOString().slice(0,10), result: "Pass" });
    setFinalQAs(p => [...p, qa]);
  };
  const createSalesRelease = async () => {
    const sr = await base44.entities.SalesRelease.create({ unit_card_id: workplan.unit_card_id, recon_plan_id: workplanId, release_classification: "Retail Ready" });
    setSalesRelease(sr);
  };

  if (loading) return (
    <div className="flex items-center justify-center py-24 gap-3 text-gray-400">
      <Loader2 className="w-6 h-6 animate-spin" /><span className="text-sm">Loading work order...</span>
    </div>
  );
  if (error || !workplan) return (
    <div className="max-w-2xl mx-auto py-12 px-4 space-y-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
        <AlertCircle className="w-5 h-5 shrink-0" /><span>{error || "Work order not found."}</span>
      </div>
    </div>
  );

  const lineItems = workplan?.line_items || [];
  const unitTitle = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "Unit";
  const isAudit = viewMode === "audit";
  const isManager = viewMode === "manager";
  const laborTotal = laborEntries.reduce((s, e) => s + (parseFloat(e.hours)||0) * (parseFloat(e.internal_rate)||LABOR_RATE), 0);
  const approved = parseFloat(workplan.approved_cost) || parseFloat(workplan.est_total_cost) || 0;
  const partsActual = lineItems.reduce((s, i) => s + (parseFloat(i.parts_actual)||0), 0);
  const actual = laborTotal + partsActual + lineItems.reduce((s, i) => s + (parseFloat(i.outsource_actual)||0), 0);
  const varPct = approved > 0 ? ((actual - approved) / approved) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex flex-wrap items-center gap-3">
        <button onClick={() => navigate("/ReconWorkOrders")} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
          <ArrowLeft className="w-4 h-4" /> Recon Work Orders
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-bold text-[#0D2137] truncate">
            {workplan.wo_number || `WO-${workplanId.slice(-6)}`}
            <span className="font-normal text-gray-500 ml-2 text-sm">· {unitTitle}</span>
          </h1>
        </div>
        {/* View mode toggle */}
        <div className="flex items-center gap-0.5 bg-gray-100 rounded-lg p-1 text-xs font-medium">
          {["manager","technician","audit"].map(m => (
            <button key={m} onClick={() => setViewMode(m)}
              className={`px-3 py-1.5 rounded-md capitalize transition-colors min-h-[34px] ${viewMode === m ? "bg-white text-[#0D2137] shadow-sm" : "text-gray-500 hover:text-gray-800"}`}>
              {m}
            </button>
          ))}
        </div>
        {saved && <span className="flex items-center gap-1 text-xs text-green-700 bg-green-50 border border-green-200 px-2 py-1 rounded-lg"><CheckCircle className="w-3.5 h-3.5" /> Saved</span>}
        {saving && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
      </div>

      {/* Economic bar (sticky) */}
      <EconomicBar workplan={workplan} laborEntries={laborEntries} />

      <div className="max-w-7xl mx-auto px-4 py-4 space-y-3">

        {/* A — Header / Identity */}
        <CollapsibleCard title="A · Header / Identity">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden col-span-1">
              {photos[0]?.photo_url ? (
                <img src={photos[0].photo_url} alt={unitTitle} className="w-full h-full object-cover"
                  onError={e => { e.target.style.display = "none"; }} />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                  <Package className="w-10 h-10" /><span className="text-xs mt-1 text-gray-400">No Photo</span>
                </div>
              )}
            </div>
            <div className="sm:col-span-2 space-y-2">
              <div className="text-2xl font-bold text-[#0D2137]">{unitTitle}</div>
              <div className="text-sm text-gray-500 font-mono">
                {unit?.stock_number && `STK# ${unit.stock_number}`}
                {unit?.serial_pin_vin && ` · SN: ${unit.serial_pin_vin}`}
              </div>
              <div className="flex flex-wrap gap-2 mt-1">
                {unit?.current_status && <Badge label={unit.current_status} colorClass="bg-blue-100 text-blue-700" />}
                <Badge label={workplan.status || "Draft"} colorClass={STATUS_WP_COLORS[workplan.status] || "bg-gray-100 text-gray-600"} />
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mt-2">
                <div><span className="text-xs text-gray-500 uppercase font-semibold block">WO #</span>{workplan.wo_number || "—"}</div>
                <div><span className="text-xs text-gray-500 uppercase font-semibold block">Tier</span>{workplan.tier || "—"}</div>
                <div><span className="text-xs text-gray-500 uppercase font-semibold block">Submitted By</span>{workplan.submitted_by || "—"}</div>
                <div><span className="text-xs text-gray-500 uppercase font-semibold block">Submitted Date</span>{workplan.submitted_date ? new Date(workplan.submitted_date).toLocaleDateString() : "—"}</div>
              </div>
            </div>
          </div>
        </CollapsibleCard>

        {/* C — Authorization Trail */}
        <CollapsibleCard title="C · Authorization Trail">
          <div className="mb-3 p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-700 space-y-0.5">
            <div className="font-semibold">Authorization Thresholds</div>
            <div>≤$8,000 → Used Equipment Manager</div>
            <div>$8,001 – $20,000 → Sales Director</div>
            <div>&gt;$20,000 → Managing Director</div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mb-3">
            {[
              { label: "Decision", val: workplan.approval_decision || "—" },
              { label: "Approved By", val: workplan.approved_by || "—" },
              { label: "Approved Date", val: workplan.approved_date ? new Date(workplan.approved_date).toLocaleDateString() : "—" },
              { label: "Notes", val: workplan.approval_notes || "—" },
            ].map(({ label, val }) => (
              <div key={label}><div className="text-xs text-gray-500 uppercase font-semibold mb-0.5">{label}</div><div>{val}</div></div>
            ))}
          </div>
          {!isAudit && (
            <div className="flex flex-wrap gap-2">
              {workplan.status === "Draft" && isManager && (
                <button onClick={submitForApproval} className="flex items-center gap-1.5 px-3 py-2 bg-[#0D2137] text-white text-sm rounded-lg font-medium hover:bg-blue-900">
                  <Save className="w-4 h-4" /> Submit for Approval
                </button>
              )}
              {workplan.status === "Pending Approval" && isManager && (
                <>
                  <button onClick={approveWO} className="px-3 py-2 bg-green-600 text-white text-sm rounded-lg font-medium hover:bg-green-700">
                    ✓ Approve
                  </button>
                  <button onClick={rejectWO} className="px-3 py-2 bg-red-600 text-white text-sm rounded-lg font-medium hover:bg-red-700">
                    ✗ Reject
                  </button>
                </>
              )}
            </div>
          )}
        </CollapsibleCard>

        {/* D — Line Items */}
        <CollapsibleCard title="D · Line Items" badge={<span className="ml-2 text-xs text-gray-400">{lineItems.length} items</span>}>
          <LineItemsSection
            lineItems={lineItems}
            onChange={isAudit ? () => {} : saveLineItems}
            viewMode={viewMode}
          />
        </CollapsibleCard>

        {/* E — Parts Log */}
        <CollapsibleCard title="E · Parts Log" badge={<span className="ml-2 text-xs text-gray-400">{parts.length} records</span>}>
          {parts.length === 0 ? (
            <p className="text-sm text-gray-400 py-2">No PartsRequirement records linked to this unit yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead className="bg-gray-50">
                  <tr>{["Description","Qty","Vendor","Est Cost","Actual Cost","Status"].map(h => (
                    <th key={h} className="px-3 py-2 text-left text-gray-500 font-semibold uppercase">{h}</th>
                  ))}</tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {parts.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 font-medium">{p.description}</td>
                      <td className="px-3 py-2">{p.quantity || 1}</td>
                      <td className="px-3 py-2 text-gray-500">{p.source_vendor || "—"}</td>
                      <td className="px-3 py-2 font-mono">{fmt$(p.estimated_cost)}</td>
                      <td className="px-3 py-2 font-mono font-semibold">{fmt$(p.actual_cost)}</td>
                      <td className="px-3 py-2"><Badge label={p.status || "Needed"} colorClass="bg-gray-100 text-gray-600" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CollapsibleCard>

        {/* F — Sublet Log */}
        <CollapsibleCard title="F · Sublet / Vendor Log" badge={<span className="ml-2 text-xs text-gray-400">{vendorWork.length} records</span>}>
          {vendorWork.length === 0 ? (
            <p className="text-sm text-gray-400 py-2">No VendorWork records linked to this unit yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead className="bg-gray-50">
                  <tr>{["Vendor","Scope","Quote","Approved","Actual Invoice","Status"].map(h => (
                    <th key={h} className="px-3 py-2 text-left text-gray-500 font-semibold uppercase">{h}</th>
                  ))}</tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {vendorWork.map(v => (
                    <tr key={v.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 font-medium">{v.vendor_name}</td>
                      <td className="px-3 py-2 text-gray-600">{v.scope || "—"}</td>
                      <td className="px-3 py-2 font-mono">{fmt$(v.quote_amount)}</td>
                      <td className="px-3 py-2 font-mono">{fmt$(v.approved_amount)}</td>
                      <td className="px-3 py-2 font-mono font-semibold">{fmt$(v.actual_invoice_amount)}</td>
                      <td className="px-3 py-2"><Badge label={v.status || "Pending"} colorClass="bg-gray-100 text-gray-600" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CollapsibleCard>

        {/* G — Labor Log */}
        <CollapsibleCard title="G · Labor Log" badge={<span className="ml-2 text-xs text-gray-400">{laborEntries.length} entries · {fmt$(laborTotal)}</span>}>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead className="bg-gray-50">
                <tr>{["Technician","Date","Hours","Rate","Total","Notes"].map(h => (
                  <th key={h} className="px-3 py-2 text-left text-gray-500 font-semibold uppercase">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {laborEntries.length === 0 && <tr><td colSpan={6} className="px-3 py-4 text-center text-gray-400">No labor logged yet.</td></tr>}
                {laborEntries.map(e => (
                  <tr key={e.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium">{e.technician}</td>
                    <td className="px-3 py-2 text-gray-500">{e.work_date || "—"}</td>
                    <td className="px-3 py-2 font-mono">{e.hours}h</td>
                    <td className="px-3 py-2 font-mono text-gray-500">${parseFloat(e.internal_rate)||LABOR_RATE}/hr</td>
                    <td className="px-3 py-2 font-mono font-semibold">{fmt$((parseFloat(e.hours)||0)*(parseFloat(e.internal_rate)||LABOR_RATE))}</td>
                    <td className="px-3 py-2 text-gray-500">{e.notes || "—"}</td>
                  </tr>
                ))}
                {laborEntries.length > 0 && (
                  <tr className="bg-gray-50 font-bold">
                    <td colSpan={4} className="px-3 py-2 text-xs text-gray-600 uppercase">Total</td>
                    <td className="px-3 py-2 font-mono">{fmt$(laborTotal)}</td>
                    <td />
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {!isAudit && (
            <div className="mt-3">
              {addingLabor ? (
                <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg space-y-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input value={laborForm.technician} onChange={e => setLaborForm(p => ({...p, technician: e.target.value}))}
                      placeholder="Technician *" className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white col-span-2 sm:col-span-1" />
                    <input value={laborForm.hours} onChange={e => setLaborForm(p => ({...p, hours: e.target.value}))}
                      placeholder="Hours *" type="number" step="0.25" className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white" />
                    <input value={laborForm.work_date} onChange={e => setLaborForm(p => ({...p, work_date: e.target.value}))}
                      type="date" className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white" />
                    <input value={laborForm.notes} onChange={e => setLaborForm(p => ({...p, notes: e.target.value}))}
                      placeholder="Notes" className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white col-span-2 sm:col-span-1" />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={addLabor} className="px-3 py-1.5 bg-[#0D2137] text-white text-xs rounded font-medium min-h-[34px]">Log Time</button>
                    <button onClick={() => setAddingLabor(false)} className="px-3 py-1.5 border border-gray-200 text-gray-600 text-xs rounded bg-white min-h-[34px]">Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setAddingLabor(true)} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 py-1 min-h-[36px]">
                  <Plus className="w-3 h-3" /> Log time entry
                </button>
              )}
            </div>
          )}
        </CollapsibleCard>

        {/* H — Final QA */}
        <CollapsibleCard title="H · Final QA" badge={<span className="ml-2 text-xs text-gray-400">{finalQAs.length} records</span>}>
          {finalQAs.length === 0 ? (
            <div className="py-2 space-y-2">
              <p className="text-sm text-gray-400">No Final QA records for this unit yet.</p>
              {!isAudit && workplan.unit_card_id && (
                <button onClick={createFinalQA} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 min-h-[36px]">
                  <Plus className="w-4 h-4" /> Create Final QA Record
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {finalQAs.map(qa => (
                <div key={qa.id} className="border border-gray-200 rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <Badge label={qa.result || "—"} colorClass={qa.result === "Pass" ? "bg-green-100 text-green-700" : qa.result === "Fail" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-800"} />
                    <span className="text-xs text-gray-500">{qa.qa_by}</span>
                    <span className="text-xs text-gray-500">{qa.qa_date}</span>
                  </div>
                  {qa.notes && <p className="text-sm text-gray-700">{qa.notes}</p>}
                  {qa.follow_up_items && <p className="text-xs text-orange-700 bg-orange-50 p-2 rounded">{qa.follow_up_items}</p>}
                </div>
              ))}
            </div>
          )}
        </CollapsibleCard>

        {/* I — Sales Release */}
        <CollapsibleCard title="I · Sales Release / Disclosure">
          {!salesRelease ? (
            <div className="py-2 space-y-2">
              <p className="text-sm text-gray-400">No Sales Release record yet.</p>
              {!isAudit && workplan.unit_card_id && (
                <button onClick={createSalesRelease} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 min-h-[36px]">
                  <Plus className="w-4 h-4" /> Create Sales Release Record
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge label={salesRelease.release_classification || "Pending"} colorClass="bg-blue-100 text-blue-700" />
                {salesRelease.released_by && <span className="text-xs text-gray-500">Released by {salesRelease.released_by} on {salesRelease.released_date}</span>}
              </div>
              <div className="flex flex-wrap gap-4 text-xs">
                {[
                  { label: "Docs Complete", val: salesRelease.required_documents_complete },
                  { label: "Listing Ready", val: salesRelease.listing_ready },
                  { label: "Photos Complete", val: salesRelease.photos_complete },
                ].map(({ label, val }) => (
                  <div key={label} className="flex items-center gap-1.5">
                    {val ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-gray-300" />}
                    <span className="text-gray-600">{label}</span>
                  </div>
                ))}
              </div>
              {salesRelease.disclosure_items && (
                <p className="text-sm text-orange-700 bg-orange-50 p-3 rounded">{salesRelease.disclosure_items}</p>
              )}
            </div>
          )}
        </CollapsibleCard>

        {/* J — Audit Footer */}
        <CollapsibleCard title="J · Audit Footer" defaultOpen={false}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            {[
              { label: "Created", val: workplan.created_date ? new Date(workplan.created_date).toLocaleString() : "—" },
              { label: "Last Updated", val: workplan.updated_date ? new Date(workplan.updated_date).toLocaleString() : "—" },
              { label: "WO Number", val: workplan.wo_number || "—" },
              { label: "Unit Card ID", val: workplan.unit_card_id || "—" },
              { label: "Submitted By", val: workplan.submitted_by || "—" },
              { label: "Eval Rating", val: workplan.eval_rating || "—" },
              { label: "Est Total Cost", val: fmt$(workplan.est_total_cost) },
              { label: "Approved Cost", val: fmt$(workplan.approved_cost) },
            ].map(({ label, val }) => (
              <div key={label}>
                <div className="text-gray-500 uppercase font-semibold mb-0.5">{label}</div>
                <div className="text-gray-800 break-all font-mono">{val}</div>
              </div>
            ))}
          </div>
        </CollapsibleCard>

      </div>
    </div>
  );
}