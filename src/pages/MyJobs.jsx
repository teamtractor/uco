import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { UserCheck, Loader2, Clock, CheckCircle2, AlertTriangle } from "lucide-react";

const STATUS_COLORS = {
  Open: "bg-gray-100 text-gray-600",
  "In Progress": "bg-blue-100 text-blue-700",
  Blocked: "bg-red-100 text-red-700",
  Complete: "bg-green-100 text-green-700",
  Cancelled: "bg-gray-100 text-gray-400",
};

export default function MyJobs() {
  const [userEmail, setUserEmail] = useState("");
  const [filter, setFilter] = useState("Active");
  const qc = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(u => { if (u?.email) setUserEmail(u.email); }).catch(() => {});
  }, []);

  const { data: allJobs = [], isLoading } = useQuery({
    queryKey: ["recon-jobs-all-my"],
    queryFn: () => base44.entities.ReconJob.list("-updated_date", 500),
  });

  const { data: units = [] } = useQuery({
    queryKey: ["unit-cards-mj"],
    queryFn: () => base44.entities.UnitCard.list("-created_date", 500),
  });
  const { data: photos = [] } = useQuery({
    queryKey: ["unit-photos-mj"],
    queryFn: () => base44.entities.UnitPhoto.list("-created_date", 500),
  });

  const updateJob = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ReconJob.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["recon-jobs-all-my"] }),
  });

  const unitMap = Object.fromEntries(units.map(u => [u.id, u]));

  const myJobs = allJobs.filter(j => {
    if (!userEmail) return false;
    const name = userEmail.split("@")[0].toLowerCase();
    return (j.assigned_to || "").toLowerCase().includes(name) || (j.assigned_to || "").toLowerCase().includes(userEmail.toLowerCase());
  });

  const filtered = myJobs.filter(j => {
    if (filter === "Active") return !["Complete","Cancelled"].includes(j.status);
    if (filter === "Complete") return j.status === "Complete";
    return true;
  });

  const openCount = myJobs.filter(j => j.status === "Open").length;
  const inProgressCount = myJobs.filter(j => j.status === "In Progress").length;
  const blockedCount = myJobs.filter(j => j.status === "Blocked").length;

  const photoByUnit = Object.fromEntries(photos.filter(p => p.unit_card_id).map(p => [p.unit_card_id, p.photo_url]));

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-gray-500" /> My Jobs
        </h1>
        <button onClick={() => qc.invalidateQueries({ queryKey: ["unit-photos-mj"] })} className="px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Refresh</button>
      </div>

      {userEmail && (
        <div className="text-sm text-gray-500">Showing jobs assigned to <span className="font-medium text-gray-700">{userEmail}</span></div>
      )}

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-gray-700">{openCount}</div>
          <div className="text-xs text-gray-500">Open</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-blue-700">{inProgressCount}</div>
          <div className="text-xs text-gray-500">In Progress</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-red-700">{blockedCount}</div>
          <div className="text-xs text-gray-500">Blocked</div>
        </div>
      </div>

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
      ) : !userEmail ? (
        <div className="text-center py-10 text-gray-400 text-sm">Loading your assignments…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm">
          {filter === "Active" ? "No active jobs assigned to you." : "No jobs found."}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(job => {
            const unit = unitMap[job.unit_card_id];
            const unitLabel = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "";
            return (
              <div key={job.id} className="bg-white border border-gray-200 rounded-lg px-4 py-3">
                <div className="flex items-start gap-3 flex-wrap">
                  {photoByUnit[job.unit_card_id] && <img src={photoByUnit[job.unit_card_id]} alt="Unit" className="w-12 h-12 object-cover rounded shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-800">{job.title}</span>
                      {job.priority === "High" && <span className="text-xs font-bold text-red-500">HIGH</span>}
                    </div>
                    <div className="text-xs text-gray-400 flex gap-3 mt-0.5 flex-wrap">
                      {unitLabel && <Link to={`/ReconPlanPage?unit_id=${job.unit_card_id}`} className="text-blue-500 hover:underline">{unitLabel}</Link>}
                      {unit?.stock_number && <span className="font-mono">{unit.stock_number}</span>}
                      {job.category && <span>{job.category}</span>}
                      {job.est_hours && <span>{job.est_hours}h est.</span>}
                    </div>
                    {job.status === "Blocked" && job.blocker_notes && (
                      <div className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> {job.blocker_notes}</div>
                    )}
                  </div>
                  <select value={job.status} onChange={e => updateJob.mutate({ id: job.id, data: { status: e.target.value } })}
                    className={`text-xs border-0 rounded-full px-2 py-0.5 font-semibold ${STATUS_COLORS[job.status]} shrink-0`}>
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
}