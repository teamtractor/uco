import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { AlertTriangle, Package, Loader2 } from "lucide-react";

const PARTS_STATUS_COLORS = { Needed:"bg-red-100 text-red-700", Ordered:"bg-yellow-100 text-yellow-700", Backordered:"bg-orange-100 text-orange-700" };

export default function PartsAndBlockers() {
  const [view, setView] = useState("parts");
  const qc = useQueryClient();

  const { data: parts = [], isLoading: partsLoading } = useQuery({
    queryKey: ["parts-req-pb"],
    queryFn: () => base44.entities.PartsRequirement.list("-updated_date", 500),
  });
  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ["recon-jobs-pb"],
    queryFn: () => base44.entities.ReconJob.list("-updated_date", 500),
  });
  const { data: units = [] } = useQuery({
    queryKey: ["unit-cards-pb2"],
    queryFn: () => base44.entities.UnitCard.list("-created_date", 500),
  });
  const { data: photos = [] } = useQuery({
    queryKey: ["unit-photos-pb"],
    queryFn: () => base44.entities.UnitPhoto.list("-created_date", 500),
  });

  const updatePart = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PartsRequirement.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["parts-req-pb"] }),
  });
  const updateJob = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ReconJob.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["recon-jobs-pb"] }),
  });

  const unitMap = Object.fromEntries(units.map(u => [u.id, u]));

  const pendingParts = parts.filter(p => ["Needed","Ordered","Backordered"].includes(p.status));
  const blockedJobs = jobs.filter(j => j.status === "Blocked");

  const photoByUnit = Object.fromEntries(photos.filter(p => p.unit_card_id).map(p => [p.unit_card_id, p.photo_url]));

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-gray-500" /> Parts & Blockers
        </h1>
        <button onClick={() => qc.invalidateQueries({ queryKey: ["unit-photos-pb"] })} className="px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Refresh</button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center cursor-pointer" onClick={() => setView("parts")}>
          <div className="text-2xl font-bold text-red-700">{pendingParts.length}</div>
          <div className="text-xs text-gray-500">Parts Pending</div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center cursor-pointer" onClick={() => setView("blocked")}>
          <div className="text-2xl font-bold text-orange-700">{blockedJobs.length}</div>
          <div className="text-xs text-gray-500">Blocked Jobs</div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        {[["parts", `Parts (${pendingParts.length})`], ["blocked", `Blocked Jobs (${blockedJobs.length})`]].map(([v, l]) => (
          <button key={v} onClick={() => setView(v)}
            className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${view === v ? "border-[#0D2137] text-[#0D2137]" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            {l}
          </button>
        ))}
      </div>

      {view === "parts" && (
        partsLoading ? <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div> :
        pendingParts.length === 0 ? <div className="text-center py-10 text-gray-400 text-sm">No pending parts. 🎉</div> :
        <div className="space-y-2">
          {pendingParts.sort((a, b) => a.status === "Needed" ? -1 : 1).map(p => {
            const unit = unitMap[p.unit_card_id];
            const unitLabel = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "";
            return (
              <div key={p.id} className="bg-white border border-gray-200 rounded-lg px-4 py-3">
                <div className="flex items-start gap-3 flex-wrap">
                  {photoByUnit[p.unit_card_id] && <img src={photoByUnit[p.unit_card_id]} alt="Unit" className="w-12 h-12 object-cover rounded shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-800">{p.description}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold shrink-0 ${PARTS_STATUS_COLORS[p.status]}`}>{p.status}</span>
                    </div>
                    <div className="text-xs text-gray-400 flex gap-3 mt-0.5 flex-wrap">
                      {unitLabel && <Link to={`/ReconPlanPage?unit_id=${p.unit_card_id}`} className="text-blue-500 hover:underline">{unitLabel}</Link>}
                      {unit?.stock_number && <span className="font-mono">{unit.stock_number}</span>}
                      {p.part_number && <span className="font-mono">{p.part_number}</span>}
                      {p.source_vendor && <span>{p.source_vendor}</span>}
                      {p.quantity > 1 && <span>×{p.quantity}</span>}
                      {p.estimated_cost && <span>${(p.estimated_cost * (p.quantity || 1)).toLocaleString()}</span>}
                      {p.eta && <span className="font-semibold text-gray-600">ETA: {p.eta}</span>}
                    </div>
                  </div>
                  <select value={p.status} onChange={e => updatePart.mutate({ id: p.id, data: { status: e.target.value } })}
                    className="text-xs border border-gray-200 rounded px-2 py-1 text-gray-600 bg-white shrink-0">
                    {["Needed","Ordered","Backordered","Received","Installed","Cancelled"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === "blocked" && (
        jobsLoading ? <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div> :
        blockedJobs.length === 0 ? <div className="text-center py-10 text-gray-400 text-sm">No blocked jobs.</div> :
        <div className="space-y-2">
          {blockedJobs.map(job => {
            const unit = unitMap[job.unit_card_id];
            const unitLabel = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "";
            return (
              <div key={job.id} className="bg-white border border-red-200 rounded-lg px-4 py-3">
                <div className="flex items-start gap-3 flex-wrap">
                  {photoByUnit[job.unit_card_id] && <img src={photoByUnit[job.unit_card_id]} alt="Unit" className="w-12 h-12 object-cover rounded shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-gray-800">{job.title}</span>
                    <div className="text-xs text-gray-400 flex gap-3 mt-0.5 flex-wrap">
                      {unitLabel && <Link to={`/ReconPlanPage?unit_id=${job.unit_card_id}`} className="text-blue-500 hover:underline">{unitLabel}</Link>}
                      {unit?.stock_number && <span className="font-mono">{unit.stock_number}</span>}
                      {job.assigned_to && <span>→ {job.assigned_to}</span>}
                    </div>
                    {job.blocker_notes && <div className="text-xs text-red-600 mt-1 font-medium">⚠ {job.blocker_notes}</div>}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => updateJob.mutate({ id: job.id, data: { status: "In Progress" } })} className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">Unblock</button>
                    <input placeholder="Blocker notes..." defaultValue={job.blocker_notes || ""} onBlur={e => e.target.value !== (job.blocker_notes || "") && updateJob.mutate({ id: job.id, data: { blocker_notes: e.target.value } })} className="text-xs border border-gray-200 rounded px-2 py-1 w-40" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}