import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Wrench, Loader2, ChevronDown, ChevronRight, AlertTriangle } from "lucide-react";

const STATUSES = ["Open", "In Progress", "Blocked", "Complete"];
const STATUS_STYLES = {
  Open: "bg-gray-50 border-gray-200 text-gray-700",
  "In Progress": "bg-blue-50 border-blue-200 text-blue-800",
  Blocked: "bg-red-50 border-red-200 text-red-800",
  Complete: "bg-green-50 border-green-200 text-green-800",
};

export default function WorkBoard() {
  const [expanded, setExpanded] = useState(["Open", "In Progress", "Blocked"]);
  const [techFilter, setTechFilter] = useState("");
  const qc = useQueryClient();

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["recon-jobs-wb"],
    queryFn: () => base44.entities.ReconJob.list("-updated_date", 500),
  });
  const { data: units = [] } = useQuery({
    queryKey: ["unit-cards-wb"],
    queryFn: () => base44.entities.UnitCard.list("-created_date", 500),
  });
  const { data: parts = [] } = useQuery({
    queryKey: ["parts-req-wb"],
    queryFn: () => base44.entities.PartsRequirement.list("-updated_date", 200),
  });
  const { data: photos = [] } = useQuery({
    queryKey: ["unit-photos-wb"],
    queryFn: () => base44.entities.UnitPhoto.list("-created_date", 500),
  });

  const updateJob = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ReconJob.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["recon-jobs-wb"] }),
  });

  const unitMap = Object.fromEntries(units.map(u => [u.id, u]));
  const partsNeededByJob = {};
  parts.filter(p => ["Needed","Ordered","Backordered"].includes(p.status)).forEach(p => { if (p.recon_job_id) partsNeededByJob[p.recon_job_id] = (partsNeededByJob[p.recon_job_id] || 0) + 1; });

  const allTechs = [...new Set(jobs.map(j => j.assigned_to).filter(Boolean))];
  const filtered = techFilter ? jobs.filter(j => j.assigned_to === techFilter) : jobs;
  const toggle = (s) => setExpanded(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s]);

  const totalBlocked = jobs.filter(j => j.status === "Blocked").length;

  const photoByUnit = Object.fromEntries(photos.filter(p => p.unit_card_id).map(p => [p.unit_card_id, p.photo_url]));

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Wrench className="w-5 h-5 text-gray-500" /> Work Board
        </h1>
        <button onClick={() => qc.invalidateQueries({ queryKey: ["unit-photos-wb"] })} className="px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Refresh</button>
        <div className="flex gap-2 items-center">
          {allTechs.length > 0 && (
            <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5" value={techFilter} onChange={e => setTechFilter(e.target.value)}>
              <option value="">All technicians</option>
              {allTechs.map(t => <option key={t}>{t}</option>)}
            </select>
          )}
        </div>
      </div>

      {totalBlocked > 0 && (
        <Link to="/PartsAndBlockers" className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 hover:bg-red-100">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {totalBlocked} blocked job{totalBlocked !== 1 ? "s" : ""} — View Parts & Blockers
        </Link>
      )}

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
      ) : (
        <div className="space-y-3">
          {STATUSES.map(status => {
            const statusJobs = filtered.filter(j => j.status === status).sort((a, b) => {
              const po = { High: 0, Medium: 1, Low: 2 };
              return (po[a.priority] ?? 1) - (po[b.priority] ?? 1);
            });
            const open = expanded.includes(status);
            return (
              <div key={status} className={`border rounded-lg overflow-hidden ${STATUS_STYLES[status]}`}>
                <button onClick={() => toggle(status)} className="w-full flex items-center justify-between px-4 py-3 font-semibold text-sm">
                  <span>{status} <span className="font-normal opacity-60">({statusJobs.length})</span></span>
                  {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                {open && (
                  <div className="bg-white border-t divide-y divide-gray-50">
                    {statusJobs.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-gray-400">No jobs.</div>
                    ) : statusJobs.map(job => {
                      const unit = unitMap[job.unit_card_id];
                      const unitLabel = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "";
                      const pendingParts = partsNeededByJob[job.id] || 0;
                      return (
                        <div key={job.id} className="px-4 py-3">
                          <div className="flex items-start gap-3 flex-wrap">
                            {photoByUnit[job.unit_card_id] && <img src={photoByUnit[job.unit_card_id]} alt="Unit" className="w-12 h-12 object-cover rounded shrink-0" />}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-medium text-gray-800">{job.title}</span>
                                {job.priority === "High" && <span className="text-xs font-bold text-red-500">HIGH</span>}
                                {pendingParts > 0 && <span className="text-xs text-orange-600 font-semibold">⚠ {pendingParts} part{pendingParts !== 1 ? "s" : ""} pending</span>}
                              </div>
                              <div className="text-xs text-gray-400 flex gap-3 mt-0.5 flex-wrap">
                                {unitLabel && <Link to={`/ReconPlanPage?unit_id=${job.unit_card_id}`} className="text-blue-500 hover:underline">{unitLabel}</Link>}
                                {unit?.stock_number && <span className="font-mono">{unit.stock_number}</span>}
                                {job.assigned_to && <span>→ {job.assigned_to}</span>}
                                {job.category && <span>{job.category}</span>}
                                {job.est_hours && <span>{job.est_hours}h</span>}
                              </div>
                              {job.status === "Blocked" && job.blocker_notes && <div className="text-xs text-red-600 mt-1">⚠ {job.blocker_notes}</div>}
                            </div>
                            <select value={job.status} onChange={e => updateJob.mutate({ id: job.id, data: { status: e.target.value } })}
                              className="text-xs border border-gray-200 rounded px-2 py-1 text-gray-600 bg-white shrink-0">
                              {["Open","In Progress","Blocked","Complete","Cancelled"].map(s => <option key={s}>{s}</option>)}
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}