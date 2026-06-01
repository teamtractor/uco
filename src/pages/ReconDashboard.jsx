import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Gauge, Plus, ChevronRight, Clock, CheckCircle2, Loader2, AlertTriangle } from "lucide-react";

const STATUS_PILL = {
  Draft: "bg-gray-100 text-gray-600",
  Submitted: "bg-yellow-100 text-yellow-700",
  Approved: "bg-blue-100 text-blue-700",
  Rejected: "bg-red-100 text-red-700",
  "In Progress": "bg-purple-100 text-purple-700",
  Complete: "bg-green-100 text-green-700",
};
const ORDER = ["In Progress", "Approved", "Submitted", "Draft", "Rejected", "Complete"];

export default function ReconDashboard() {
  const [filter, setFilter] = useState("Active");
  const qc = useQueryClient();

  const { data: plans = [], isLoading } = useQuery({
    queryKey: ["recon-plans"],
    queryFn: () => base44.entities.ReconPlan.list("-updated_date", 200),
  });
  const { data: units = [] } = useQuery({
    queryKey: ["unit-cards-rd"],
    queryFn: () => base44.entities.UnitCard.list("-created_date", 500),
  });
  const { data: jobs = [] } = useQuery({
    queryKey: ["recon-jobs-rd"],
    queryFn: () => base44.entities.ReconJob.list("-updated_date", 500),
  });
  const { data: issues = [] } = useQuery({
    queryKey: ["unit-issues-rd"],
    queryFn: () => base44.entities.UnitIssue.list("-created_date", 500),
  });
  const { data: parts = [] } = useQuery({
    queryKey: ["parts-req-rd"],
    queryFn: () => base44.entities.PartsRequirement.list("-updated_date", 500),
  });
  const { data: photos = [] } = useQuery({
    queryKey: ["unit-photos-rd"],
    queryFn: () => base44.entities.UnitPhoto.list("-created_date", 500),
  });

  const unitMap = Object.fromEntries(units.map(u => [u.id, u]));

  const openJobsByPlan = {};
  const totalJobsByPlan = {};
  jobs.forEach(j => {
    if (!j.recon_plan_id) return;
    totalJobsByPlan[j.recon_plan_id] = (totalJobsByPlan[j.recon_plan_id] || 0) + 1;
    if (!["Complete","Cancelled"].includes(j.status)) openJobsByPlan[j.recon_plan_id] = (openJobsByPlan[j.recon_plan_id] || 0) + 1;
  });
  const blockedByPlan = {};
  jobs.filter(j => j.status === "Blocked").forEach(j => { if (j.recon_plan_id) blockedByPlan[j.recon_plan_id] = (blockedByPlan[j.recon_plan_id] || 0) + 1; });
  const openIssuesByUnit = {};
  issues.filter(i => i.status === "Open").forEach(i => { openIssuesByUnit[i.unit_card_id] = (openIssuesByUnit[i.unit_card_id] || 0) + 1; });
  const partsNeededByUnit = {};
  parts.filter(p => ["Needed","Ordered","Backordered"].includes(p.status)).forEach(p => { partsNeededByUnit[p.unit_card_id] = (partsNeededByUnit[p.unit_card_id] || 0) + 1; });

  const filtered = plans
    .filter(p => filter === "Active" ? !["Complete"].includes(p.status) : filter === "Complete" ? p.status === "Complete" : true)
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));

  const counts = { total: plans.length, inProgress: plans.filter(p => p.status === "In Progress").length, approved: plans.filter(p => p.status === "Approved").length, complete: plans.filter(p => p.status === "Complete").length };
  const totalBlocked = jobs.filter(j => j.status === "Blocked").length;
  const totalPartsNeeded = parts.filter(p => p.status === "Needed").length;

  const photoByUnit = Object.fromEntries(photos.filter(p => p.unit_card_id).map(p => [p.unit_card_id, p.photo_url]));
  const handleRefresh = () => {
    qc.invalidateQueries({ queryKey: ["unit-photos-rd"] });
    qc.invalidateQueries({ queryKey: ["recon-plans"] });
    qc.invalidateQueries({ queryKey: ["unit-cards-rd"] });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Gauge className="w-5 h-5 text-gray-500" /> Recon Dashboard
        </h1>
        <div className="flex gap-2">
          <button onClick={handleRefresh} className="px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Refresh Photos</button>
          <Link to="/ReconPlanPage" className="flex items-center gap-1.5 px-3 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-blue-900">
            <Plus className="w-4 h-4" /> New Plan
          </Link>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "In Progress", value: counts.inProgress, cls: "text-purple-700 bg-purple-50 border-purple-200" },
          { label: "Approved", value: counts.approved, cls: "text-blue-700 bg-blue-50 border-blue-200" },
          { label: "Blocked Jobs", value: totalBlocked, cls: totalBlocked > 0 ? "text-red-700 bg-red-50 border-red-200" : "text-gray-600 bg-gray-50 border-gray-200" },
          { label: "Parts Needed", value: totalPartsNeeded, cls: totalPartsNeeded > 0 ? "text-orange-700 bg-orange-50 border-orange-200" : "text-gray-600 bg-gray-50 border-gray-200" },
        ].map(t => (
          <div key={t.label} className={`${t.cls} border rounded-lg p-3 text-center`}>
            <div className="text-2xl font-bold">{t.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{t.label}</div>
          </div>
        ))}
      </div>

      {(totalBlocked > 0 || totalPartsNeeded > 0) && (
        <div className="flex gap-2 flex-wrap">
          {totalBlocked > 0 && <Link to="/PartsAndBlockers" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100"><AlertTriangle className="w-3.5 h-3.5" /> {totalBlocked} blocked job{totalBlocked !== 1 ? "s" : ""} — View</Link>}
          {totalPartsNeeded > 0 && <Link to="/PartsAndBlockers" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200 rounded-lg hover:bg-orange-100"><AlertTriangle className="w-3.5 h-3.5" /> {totalPartsNeeded} parts needed — View</Link>}
        </div>
      )}

      <div className="flex gap-2 border-b border-gray-200">
        {["Active","Complete","All"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${filter === f ? "border-[#0D2137] text-[#0D2137]" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            {f}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm">No recon plans. <Link to="/ReconPlanPage" className="text-blue-600 hover:underline">Create one</Link>.</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(plan => {
            const unit = unitMap[plan.unit_card_id];
            const label = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "Unknown Unit";
            const openJobs = openJobsByPlan[plan.id] || 0;
            const blocked = blockedByPlan[plan.id] || 0;
            const openIssues = openIssuesByUnit[plan.unit_card_id] || 0;
            const partsNeeded = partsNeededByUnit[plan.unit_card_id] || 0;
            return (
              <Link key={plan.id} to={`/ReconPlanPage?plan_id=${plan.id}`}
                className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-3 hover:border-blue-300 hover:bg-blue-50 transition-all">
                {photoByUnit[plan.unit_card_id] && <img src={photoByUnit[plan.unit_card_id]} alt="Unit" className="w-16 h-16 object-cover rounded-lg shrink-0" />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-gray-900">{label}</span>
                    {unit?.stock_number && <span className="text-xs text-gray-400 font-mono">{unit.stock_number}</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_PILL[plan.status] || "bg-gray-100 text-gray-500"}`}>{plan.status}</span>
                    {openJobs > 0 && <span className="text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" /> {openJobs} job{openJobs !== 1 ? "s" : ""}</span>}
                    {blocked > 0 && <span className="text-xs text-red-600 font-semibold">⚠ {blocked} blocked</span>}
                    {openIssues > 0 && <span className="text-xs text-orange-600">{openIssues} issue{openIssues !== 1 ? "s" : ""}</span>}
                    {partsNeeded > 0 && <span className="text-xs text-yellow-600">{partsNeeded} parts pending</span>}
                    {plan.approved_budget && <span className="text-xs text-gray-400">${plan.approved_budget.toLocaleString()} budget</span>}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}