import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import {
  ArrowLeft, Plus, Save, Loader2, Check, X, Trash2, ChevronRight, AlertTriangle, ShieldCheck
} from "lucide-react";

const urlParams = () => new URLSearchParams(window.location.search);

const PLAN_STATUS_COLORS = { Draft:"bg-gray-100 text-gray-600", Submitted:"bg-yellow-100 text-yellow-700", Approved:"bg-blue-100 text-blue-700", Rejected:"bg-red-100 text-red-700", "In Progress":"bg-purple-100 text-purple-700", Complete:"bg-green-100 text-green-700" };
const JOB_STATUS_COLORS = { Open:"bg-gray-100 text-gray-600", "In Progress":"bg-blue-100 text-blue-700", Blocked:"bg-red-100 text-red-700", Complete:"bg-green-100 text-green-700", Cancelled:"bg-gray-100 text-gray-400" };
const SEV_COLORS = { Critical:"bg-red-100 text-red-700", Major:"bg-orange-100 text-orange-700", Minor:"bg-yellow-100 text-yellow-700", Cosmetic:"bg-gray-100 text-gray-500" };
const PARTS_STATUS_COLORS = { Needed:"bg-red-100 text-red-700", Ordered:"bg-yellow-100 text-yellow-700", Backordered:"bg-orange-100 text-orange-700", Received:"bg-blue-100 text-blue-700", Installed:"bg-green-100 text-green-700", Cancelled:"bg-gray-100 text-gray-400" };

const TABS = ["Overview", "Issues", "Jobs", "Parts", "Labor", "Vendor", "Documents"];

function Row({ label, children }) {
  return <div className="flex gap-3 text-sm"><span className="text-gray-400 w-28 shrink-0">{label}</span><span className="text-gray-800">{children || "—"}</span></div>;
}

function Section({ title, count, children, action }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide">{title}{count !== undefined ? ` (${count})` : ""}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

function InlineForm({ fields, onSave, onCancel, saving }) {
  const [form, setForm] = useState(Object.fromEntries(fields.map(f => [f.key, f.default ?? ""])));
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {fields.map(f => (
          <div key={f.key} className={f.full ? "sm:col-span-2" : ""}>
            {f.label && <label className="text-xs text-gray-500 mb-0.5 block">{f.label}</label>}
            {f.type === "select" ? (
              <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}>
                {f.options.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : f.type === "textarea" ? (
              <textarea className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" rows={2} placeholder={f.placeholder || f.label} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
            ) : (
              <input type={f.type || "text"} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" placeholder={f.placeholder || f.label} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-2 justify-end pt-1">
        <button onClick={onCancel} className="p-1.5 text-gray-400 border border-gray-200 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
        <button onClick={() => onSave(form)} disabled={saving} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-[#0D2137] text-white rounded-lg hover:bg-blue-900 disabled:opacity-50">
          {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save
        </button>
      </div>
    </div>
  );
}

export default function ReconPlanPage() {
  const params = urlParams();
  const planId = params.get("plan_id");
  const unitId = params.get("unit_id");
  const qc = useQueryClient();
  const [tab, setTab] = useState("Overview");
  const [showForm, setShowForm] = useState(null);
  const [saved, setSaved] = useState(false);
  const [planNotes, setPlanNotes] = useState("");
  const [estCost, setEstCost] = useState("");

  const { data: plan, isLoading: planLoading } = useQuery({ queryKey: ["recon-plan", planId], queryFn: () => base44.entities.ReconPlan.get(planId), enabled: !!planId });
  const resolvedUnitId = plan?.unit_card_id || unitId;
  const { data: unit } = useQuery({ queryKey: ["unit-card", resolvedUnitId], queryFn: () => base44.entities.UnitCard.get(resolvedUnitId), enabled: !!resolvedUnitId });
  const { data: allUnits = [] } = useQuery({ queryKey: ["units-select"], queryFn: () => base44.entities.UnitCard.list("-created_date", 200), enabled: !planId && !unitId });
  const { data: issues = [] } = useQuery({ queryKey: ["unit-issues", resolvedUnitId], queryFn: () => base44.entities.UnitIssue.filter({ unit_card_id: resolvedUnitId }, "-created_date", 100), enabled: !!resolvedUnitId });
  const { data: jobs = [] } = useQuery({ queryKey: ["recon-jobs", resolvedUnitId], queryFn: () => base44.entities.ReconJob.filter({ unit_card_id: resolvedUnitId }, "-created_date", 100), enabled: !!resolvedUnitId });
  const { data: parts = [] } = useQuery({ queryKey: ["parts-req", resolvedUnitId], queryFn: () => base44.entities.PartsRequirement.filter({ unit_card_id: resolvedUnitId }, "-created_date", 100), enabled: !!resolvedUnitId });
  const { data: labor = [] } = useQuery({ queryKey: ["labor-entries", resolvedUnitId], queryFn: () => base44.entities.LaborEntry.filter({ unit_card_id: resolvedUnitId }, "-work_date", 100), enabled: !!resolvedUnitId });
  const { data: vendor = [] } = useQuery({ queryKey: ["vendor-work", resolvedUnitId], queryFn: () => base44.entities.VendorWork.filter({ unit_card_id: resolvedUnitId }, "-created_date", 100), enabled: !!resolvedUnitId });
  const { data: docs = [] } = useQuery({ queryKey: ["unit-docs-plan", resolvedUnitId], queryFn: () => base44.entities.UnitDocument.filter({ unit_card_id: resolvedUnitId }, "-created_date", 100), enabled: !!resolvedUnitId });
  const { data: photos = [] } = useQuery({ queryKey: ["unit-photos-plan", resolvedUnitId], queryFn: () => base44.entities.UnitPhoto.filter({ unit_card_id: resolvedUnitId }, "-created_date", 10), enabled: !!resolvedUnitId });

  useEffect(() => { if (plan) { setPlanNotes(plan.notes || ""); setEstCost(plan.total_est_cost ? String(plan.total_est_cost) : ""); } }, [plan?.id]);

  const [newUnitId, setNewUnitId] = useState(unitId || "");
  const createPlan = useMutation({
    mutationFn: () => base44.entities.ReconPlan.create({ unit_card_id: newUnitId, status: "Draft", notes: planNotes, total_est_cost: estCost ? Number(estCost) : undefined }),
    onSuccess: (p) => { window.location.href = `/ReconPlanPage?plan_id=${p.id}`; }
  });
  const updatePlan = useMutation({
    mutationFn: (data) => base44.entities.ReconPlan.update(planId, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["recon-plan", planId] }); qc.invalidateQueries({ queryKey: ["recon-plans"] }); setSaved(true); setTimeout(() => setSaved(false), 3000); }
  });

  const addIssue = useMutation({ mutationFn: (f) => base44.entities.UnitIssue.create({ ...f, unit_card_id: resolvedUnitId, stock_number: unit?.stock_number }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["unit-issues", resolvedUnitId] }); setShowForm(null); } });
  const addJob = useMutation({ mutationFn: (f) => base44.entities.ReconJob.create({ ...f, unit_card_id: resolvedUnitId, recon_plan_id: planId, status: "Open", est_hours: f.est_hours ? Number(f.est_hours) : undefined }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["recon-jobs", resolvedUnitId] }); setShowForm(null); } });
  const addPart = useMutation({ mutationFn: (f) => base44.entities.PartsRequirement.create({ ...f, unit_card_id: resolvedUnitId, recon_plan_id: planId, quantity: Number(f.quantity) || 1, estimated_cost: f.estimated_cost ? Number(f.estimated_cost) : undefined }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["parts-req", resolvedUnitId] }); setShowForm(null); } });
  const addLabor = useMutation({ mutationFn: (f) => base44.entities.LaborEntry.create({ ...f, unit_card_id: resolvedUnitId, recon_plan_id: planId, hours: Number(f.hours), internal_rate: f.internal_rate ? Number(f.internal_rate) : undefined, extended_cost: (Number(f.hours) || 0) * (Number(f.internal_rate) || 0) || undefined }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["labor-entries", resolvedUnitId] }); setShowForm(null); } });
  const addVendor = useMutation({ mutationFn: (f) => base44.entities.VendorWork.create({ ...f, unit_card_id: resolvedUnitId, recon_plan_id: planId, quote_amount: f.quote_amount ? Number(f.quote_amount) : undefined }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["vendor-work", resolvedUnitId] }); setShowForm(null); } });
  const updateJob = useMutation({ mutationFn: ({ id, data }) => base44.entities.ReconJob.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["recon-jobs", resolvedUnitId] }) });
  const updatePart = useMutation({ mutationFn: ({ id, data }) => base44.entities.PartsRequirement.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ["parts-req", resolvedUnitId] }) });
  const deleteIssue = useMutation({ mutationFn: (id) => base44.entities.UnitIssue.delete(id), onSuccess: () => qc.invalidateQueries({ queryKey: ["unit-issues", resolvedUnitId] }) });

  const unitLabel = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "";
  const totalLaborCost = labor.reduce((s, l) => s + (l.extended_cost || 0), 0);
  const totalPartsCost = parts.reduce((s, p) => s + ((p.actual_cost || p.estimated_cost || 0) * (p.quantity || 1)), 0);
  const totalVendorCost = vendor.reduce((s, v) => s + (v.actual_invoice_amount || v.quote_amount || 0), 0);

  if (!planId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <Link to="/ReconDashboard" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><ArrowLeft className="w-4 h-4" /> Dashboard</Link>
        <h1 className="text-xl font-bold text-gray-900">New Recon Plan</h1>
        <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase mb-1.5 block">Select Unit *</label>
            <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5" value={newUnitId} onChange={e => setNewUnitId(e.target.value)}>
              <option value="">— Choose a unit —</option>
              {allUnits.map(u => <option key={u.id} value={u.id}>{[u.year, u.make, u.model].filter(Boolean).join(" ")} — {u.stock_number || u.id.slice(-6)}</option>)}
            </select>
          </div>
          <div><label className="text-xs font-semibold text-gray-500 uppercase mb-1.5 block">Estimated Cost</label><input type="number" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5" placeholder="$0" value={estCost} onChange={e => setEstCost(e.target.value)} /></div>
          <div><label className="text-xs font-semibold text-gray-500 uppercase mb-1.5 block">Notes</label><textarea className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" rows={3} value={planNotes} onChange={e => setPlanNotes(e.target.value)} /></div>
          <button onClick={() => createPlan.mutate()} disabled={!newUnitId || createPlan.isPending} className="w-full flex items-center justify-center gap-2 py-3 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-blue-900 disabled:opacity-50">
            {createPlan.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Create Plan
          </button>
        </div>
      </div>
    );
  }

  if (planLoading) return <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 pb-24 space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Link to="/ReconDashboard" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><ArrowLeft className="w-4 h-4" /> Dashboard</Link>
      </div>

      {/* Refresh */}
      <button onClick={() => { qc.invalidateQueries({ queryKey: ["unit-photos-plan", resolvedUnitId] }); }} className="px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Refresh Photos</button>

      {/* Unit header */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex-1">
            <div className="text-lg font-bold text-gray-900">{unitLabel || "Recon Plan"}</div>
            <div className="flex gap-3 text-xs text-gray-400 mt-0.5 flex-wrap">
              {unit?.stock_number && <span className="font-mono">{unit.stock_number}</span>}
              {unit?.equipment_type_name && <span>{unit.equipment_type_name}</span>}
              {unit?.condition && <span>{unit.condition}</span>}
            </div>
          </div>
          {photos.length > 0 && <img src={photos[0].photo_url} alt="Unit" className="w-20 h-20 object-cover rounded-lg shrink-0" />}
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${PLAN_STATUS_COLORS[plan?.status] || "bg-gray-100 text-gray-500"}`}>{plan?.status}</span>
        </div>
        {/* Cost summary */}
        <div className="flex gap-4 mt-3 text-xs text-gray-500 flex-wrap">
          <span>Labor: <strong className="text-gray-700">${totalLaborCost.toLocaleString()}</strong></span>
          <span>Parts: <strong className="text-gray-700">${totalPartsCost.toLocaleString()}</strong></span>
          <span>Vendor: <strong className="text-gray-700">${totalVendorCost.toLocaleString()}</strong></span>
          <span className="font-semibold text-gray-700">Total: ${(totalLaborCost + totalPartsCost + totalVendorCost).toLocaleString()}</span>
          {plan?.approved_budget && <span>Budget: <strong>${plan.approved_budget.toLocaleString()}</strong></span>}
        </div>
        {/* Status actions */}
        <div className="flex gap-2 mt-3 flex-wrap">
          {plan?.status === "Draft" && <button onClick={() => updatePlan.mutate({ status: "Submitted", submitted_date: new Date().toISOString() })} className="px-3 py-1.5 text-xs font-semibold bg-yellow-600 text-white rounded-lg hover:bg-yellow-700">Submit for Approval</button>}
          {plan?.status === "Submitted" && <><button onClick={() => updatePlan.mutate({ status: "Approved", approved_date: new Date().toISOString() })} className="px-3 py-1.5 text-xs font-semibold bg-green-600 text-white rounded-lg hover:bg-green-700">Approve</button><button onClick={() => updatePlan.mutate({ status: "Rejected" })} className="px-3 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700">Reject</button></>}
          {plan?.status === "Approved" && <button onClick={() => updatePlan.mutate({ status: "In Progress" })} className="px-3 py-1.5 text-xs font-semibold bg-purple-600 text-white rounded-lg hover:bg-purple-700">Start Recon</button>}
          {plan?.status === "In Progress" && <Link to="/FinalQA" className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-green-600 text-white rounded-lg hover:bg-green-700"><ShieldCheck className="w-3.5 h-3.5" /> Final QA</Link>}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200 overflow-x-auto">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-3 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${tab === t ? "border-[#0D2137] text-[#0D2137]" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            {t}
            {t === "Issues" && issues.filter(i => i.status === "Open").length > 0 && <span className="ml-1 text-xs bg-red-100 text-red-600 rounded-full px-1.5">{issues.filter(i => i.status === "Open").length}</span>}
            {t === "Parts" && parts.filter(p => ["Needed","Ordered","Backordered"].includes(p.status)).length > 0 && <span className="ml-1 text-xs bg-orange-100 text-orange-600 rounded-full px-1.5">{parts.filter(p => ["Needed","Ordered","Backordered"].includes(p.status)).length}</span>}
          </button>
        ))}
      </div>

      {/* TAB: Overview */}
      {tab === "Overview" && (
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-2">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Unit Info</h3>
            <Row label="Make / Model">{[unit?.make, unit?.model].filter(Boolean).join(" ")}</Row>
            <Row label="Year">{unit?.year}</Row>
            <Row label="Serial / VIN">{unit?.serial_pin_vin}</Row>
            <Row label="Location">{unit?.location_lot_bay}</Row>
            <Row label="Hours">{unit?.current_hours ? `${unit.current_hours.toLocaleString()} hrs` : null}</Row>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide">Plan Details</h3>
            <div><label className="text-xs text-gray-500 mb-1 block">Estimated Cost</label><input type="number" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" value={estCost} onChange={e => setEstCost(e.target.value)} placeholder="$0" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Notes</label><textarea className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" rows={3} value={planNotes} onChange={e => setPlanNotes(e.target.value)} /></div>
            <div className="flex items-center gap-2 justify-end">
              {saved && <span className="text-xs text-green-600 flex items-center gap-1"><Check className="w-3 h-3" /> Saved</span>}
              <button onClick={() => updatePlan.mutate({ notes: planNotes, total_est_cost: estCost ? Number(estCost) : undefined })} disabled={updatePlan.isPending} className="flex items-center gap-1.5 px-4 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-blue-900 disabled:opacity-50">
                {updatePlan.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[["Issues", issues.filter(i=>i.status==="Open").length, "text-orange-700 bg-orange-50 border-orange-200"], ["Jobs Open", jobs.filter(j=>!["Complete","Cancelled"].includes(j.status)).length, "text-blue-700 bg-blue-50 border-blue-200"], ["Parts Pending", parts.filter(p=>["Needed","Ordered","Backordered"].includes(p.status)).length, "text-red-700 bg-red-50 border-red-200"], ["Docs", docs.length, "text-gray-600 bg-gray-50 border-gray-200"]].map(([l,v,c]) => (
              <div key={l} className={`${c} border rounded-lg p-2`}><div className="text-xl font-bold">{v}</div><div className="text-xs text-gray-500">{l}</div></div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Issues */}
      {tab === "Issues" && (
        <Section title="Unit Issues" count={issues.length} action={<button onClick={() => setShowForm(showForm === "issue" ? null : "issue")} className="flex items-center gap-1 text-xs text-blue-600 font-semibold hover:underline"><Plus className="w-3.5 h-3.5" /> Add</button>}>
          {showForm === "issue" && <InlineForm saving={addIssue.isPending} onCancel={() => setShowForm(null)} onSave={(f) => addIssue.mutate(f)} fields={[
            { key:"description", label:"Description", full:true, type:"textarea", placeholder:"Describe the issue" },
            { key:"component_system", label:"System", type:"select", options:["Engine / Drivetrain","Hydraulics","Electrical","Structural / Body","Tires / Undercarriage","Fluid / Cooling","Safety Systems","Cab / Interior","Attachments","Cosmetic","Other"] },
            { key:"severity", label:"Severity", type:"select", options:["Critical","Major","Minor","Cosmetic"] },
            { key:"repair_class", label:"Repair Class", type:"select", options:["Must Fix","Should Fix","Optional","Monitor","Disclose Only"] },
            { key:"source", label:"Source", type:"select", options:["Inspection","Technician","Customer Report","Lot Walk","Other"] },
            { key:"recommended_action", label:"Recommended Action", placeholder:"What should be done?" },
          ]} />}
          {issues.length === 0 && showForm !== "issue" && <div className="text-sm text-gray-400 py-2">No issues captured.</div>}
          {issues.map(issue => (
            <div key={issue.id} className="bg-white border border-gray-200 rounded-lg px-3 py-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-gray-800 flex-1">{issue.description}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold shrink-0 ${SEV_COLORS[issue.severity]}`}>{issue.severity}</span>
                {issue.safety_impact && <span className="text-xs text-red-600 font-bold shrink-0">SAFETY</span>}
                <button onClick={() => deleteIssue.mutate(issue.id)} className="text-gray-300 hover:text-red-500 shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
              <div className="flex gap-3 mt-1 text-xs text-gray-400 flex-wrap items-center">
                {issue.component_system && <span>{issue.component_system}</span>}
                {issue.repair_class && <span className="font-semibold text-gray-600">{issue.repair_class}</span>}
                {issue.disclosure_required && <span className="text-amber-600 font-semibold">Disclosure Required</span>}
                <select value={issue.status} onChange={e => base44.entities.UnitIssue.update(issue.id, { status: e.target.value }).then(() => qc.invalidateQueries({ queryKey: ["unit-issues", resolvedUnitId] }))} className="text-xs border border-gray-200 rounded px-2 py-0.5 ml-auto">
                  {["Open","In Progress","Resolved","Deferred","Disclosed"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* TAB: Jobs */}
      {tab === "Jobs" && (
        <Section title="Recon Jobs" count={jobs.length} action={<button onClick={() => setShowForm(showForm === "job" ? null : "job")} className="flex items-center gap-1 text-xs text-blue-600 font-semibold hover:underline"><Plus className="w-3.5 h-3.5" /> Add</button>}>
          {showForm === "job" && <InlineForm saving={addJob.isPending} onCancel={() => setShowForm(null)} onSave={(f) => addJob.mutate(f)} fields={[
            { key:"title", label:"Job Title *", full:true },
            { key:"category", label:"Category", type:"select", options:["Engine / Drivetrain","Hydraulics","Electrical","Structural / Body","Safety","Tires / Undercarriage","Fluid / Filters","Cleaning / Detail","Inspection","Other"] },
            { key:"priority", label:"Priority", type:"select", options:["High","Medium","Low"], default:"Medium" },
            { key:"assigned_to", label:"Assign To" },
            { key:"est_hours", label:"Est. Hours", type:"number" },
          ]} />}
          {jobs.length === 0 && showForm !== "job" && <div className="text-sm text-gray-400 py-2">No jobs defined.</div>}
          {jobs.map(job => (
            <div key={job.id} className="bg-white border border-gray-200 rounded-lg px-3 py-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-gray-800 flex-1">{job.title}</span>
                {job.priority === "High" && <span className="text-xs font-bold text-red-500 shrink-0">HIGH</span>}
                <select value={job.status} onChange={e => updateJob.mutate({ id: job.id, data: { status: e.target.value } })} className={`text-xs border-0 rounded-full px-2 py-0.5 font-semibold shrink-0 ${JOB_STATUS_COLORS[job.status]}`}>
                  {["Open","In Progress","Blocked","Complete","Cancelled"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex gap-3 mt-0.5 text-xs text-gray-400 flex-wrap">
                {job.category && <span>{job.category}</span>}
                {job.assigned_to && <span>→ {job.assigned_to}</span>}
                {job.est_hours && <span>{job.est_hours}h</span>}
                {job.status === "Blocked" && job.blocker_notes && <span className="text-red-600">⚠ {job.blocker_notes}</span>}
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* TAB: Parts */}
      {tab === "Parts" && (
        <Section title="Parts Requirements" count={parts.length} action={<button onClick={() => setShowForm(showForm === "part" ? null : "part")} className="flex items-center gap-1 text-xs text-blue-600 font-semibold hover:underline"><Plus className="w-3.5 h-3.5" /> Add</button>}>
          {showForm === "part" && <InlineForm saving={addPart.isPending} onCancel={() => setShowForm(null)} onSave={(f) => addPart.mutate(f)} fields={[
            { key:"description", label:"Part Description *", full:true },
            { key:"part_number", label:"Part Number" },
            { key:"quantity", label:"Qty", type:"number", default:"1" },
            { key:"source_vendor", label:"Vendor / Supplier" },
            { key:"estimated_cost", label:"Est. Cost $", type:"number" },
            { key:"eta", label:"ETA Date", type:"date" },
          ]} />}
          {parts.length === 0 && showForm !== "part" && <div className="text-sm text-gray-400 py-2">No parts requirements.</div>}
          {parts.map(p => (
            <div key={p.id} className="bg-white border border-gray-200 rounded-lg px-3 py-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-gray-800 flex-1">{p.description}</span>
                <select value={p.status} onChange={e => updatePart.mutate({ id: p.id, data: { status: e.target.value } })} className={`text-xs border-0 rounded-full px-2 py-0.5 font-semibold shrink-0 ${PARTS_STATUS_COLORS[p.status]}`}>
                  {["Needed","Ordered","Backordered","Received","Installed","Cancelled"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex gap-3 mt-0.5 text-xs text-gray-400 flex-wrap">
                {p.part_number && <span className="font-mono">{p.part_number}</span>}
                {p.quantity > 1 && <span>×{p.quantity}</span>}
                {p.source_vendor && <span>{p.source_vendor}</span>}
                {p.estimated_cost && <span>${(p.estimated_cost * (p.quantity || 1)).toLocaleString()}</span>}
                {p.eta && <span>ETA: {p.eta}</span>}
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* TAB: Labor */}
      {tab === "Labor" && (
        <Section title="Labor Entries" count={labor.length} action={<button onClick={() => setShowForm(showForm === "labor" ? null : "labor")} className="flex items-center gap-1 text-xs text-blue-600 font-semibold hover:underline"><Plus className="w-3.5 h-3.5" /> Add</button>}>
          {showForm === "labor" && <InlineForm saving={addLabor.isPending} onCancel={() => setShowForm(null)} onSave={(f) => addLabor.mutate(f)} fields={[
            { key:"technician", label:"Technician *" },
            { key:"work_date", label:"Date", type:"date", default: new Date().toISOString().split("T")[0] },
            { key:"hours", label:"Hours", type:"number" },
            { key:"internal_rate", label:"Rate $/hr", type:"number" },
            { key:"labor_type", label:"Type", type:"select", options:["Regular","Overtime","Warranty","Internal","Sublet"] },
            { key:"notes", label:"Notes", full:true },
          ]} />}
          {labor.length === 0 && showForm !== "labor" && <div className="text-sm text-gray-400 py-2">No labor entries.</div>}
          <div className="space-y-1">
            {labor.map(l => (
              <div key={l.id} className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 flex items-center gap-3">
                <div className="flex-1 text-sm">
                  <span className="font-medium text-gray-800">{l.technician}</span>
                  <div className="text-xs text-gray-400 flex gap-3 mt-0.5 flex-wrap">
                    <span>{l.work_date}</span>
                    <span>{l.hours}h</span>
                    {l.labor_type && <span>{l.labor_type}</span>}
                    {l.extended_cost ? <span className="font-semibold text-gray-600">${l.extended_cost.toLocaleString()}</span> : l.internal_rate ? <span>${(l.hours * l.internal_rate).toFixed(0)}</span> : null}
                    {l.notes && <span>{l.notes}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {labor.length > 0 && <div className="text-xs text-right text-gray-600 font-semibold">Total Labor: ${totalLaborCost.toLocaleString()}</div>}
        </Section>
      )}

      {/* TAB: Vendor */}
      {tab === "Vendor" && (
        <Section title="Vendor / Sublet Work" count={vendor.length} action={<button onClick={() => setShowForm(showForm === "vendor" ? null : "vendor")} className="flex items-center gap-1 text-xs text-blue-600 font-semibold hover:underline"><Plus className="w-3.5 h-3.5" /> Add</button>}>
          {showForm === "vendor" && <InlineForm saving={addVendor.isPending} onCancel={() => setShowForm(null)} onSave={(f) => addVendor.mutate(f)} fields={[
            { key:"vendor_name", label:"Vendor Name *" },
            { key:"scope", label:"Scope of Work *", full:true, type:"textarea" },
            { key:"quote_amount", label:"Quote $", type:"number" },
            { key:"expected_return_date", label:"Expected Return", type:"date" },
            { key:"status", label:"Status", type:"select", options:["Pending","Sent to Vendor","In Progress","Returned","Invoiced","Complete","Cancelled"] },
          ]} />}
          {vendor.length === 0 && showForm !== "vendor" && <div className="text-sm text-gray-400 py-2">No vendor work.</div>}
          {vendor.map(v => (
            <div key={v.id} className="bg-white border border-gray-200 rounded-lg px-3 py-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-gray-800 flex-1">{v.vendor_name}</span>
                <span className="text-xs bg-gray-100 text-gray-600 rounded px-2 py-0.5">{v.status}</span>
              </div>
              <div className="text-xs text-gray-500 mt-0.5">{v.scope}</div>
              <div className="flex gap-3 mt-0.5 text-xs text-gray-400 flex-wrap">
                {v.quote_amount && <span>Quote: ${v.quote_amount.toLocaleString()}</span>}
                {v.actual_invoice_amount && <span>Invoice: ${v.actual_invoice_amount.toLocaleString()}</span>}
                {v.expected_return_date && <span>Return: {v.expected_return_date}</span>}
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* TAB: Documents */}
      {tab === "Documents" && (
        <Section title="Documents" count={docs.length} action={<Link to={`/UnitDocuments?unit_id=${resolvedUnitId}`} className="text-xs text-blue-600 font-semibold hover:underline flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> Manage</Link>}>
          {docs.length === 0 && <div className="text-sm text-gray-400 py-2">No documents. <Link to={`/UnitDocuments?unit_id=${resolvedUnitId}`} className="text-blue-600 hover:underline">Add documents</Link>.</div>}
          {docs.map(d => (
            <div key={d.id} className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-3 py-2.5">
              <div className="flex-1 text-sm">
                <span className="font-medium text-gray-800">{d.document_name}</span>
                <div className="text-xs text-gray-400">{d.document_type}</div>
              </div>
              {d.file_url && <a href={d.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline shrink-0">Open</a>}
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}