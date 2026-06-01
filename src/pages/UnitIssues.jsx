import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { AlertCircle, Loader2, ChevronRight } from "lucide-react";

const SEV_COLORS = { Critical:"bg-red-100 text-red-700", Major:"bg-orange-100 text-orange-700", Minor:"bg-yellow-100 text-yellow-700", Cosmetic:"bg-gray-100 text-gray-500" };
const STATUS_COLORS = { Open:"text-red-600", "In Progress":"text-blue-600", Resolved:"text-green-600", Deferred:"text-gray-400", Disclosed:"text-purple-600" };

export default function UnitIssues() {
  const [statusFilter, setStatusFilter] = useState("Open");
  const [severityFilter, setSeverityFilter] = useState("");
  const qc = useQueryClient();

  const { data: issues = [], isLoading } = useQuery({
    queryKey: ["unit-issues-all"],
    queryFn: () => base44.entities.UnitIssue.list("-created_date", 500),
  });
  const { data: units = [] } = useQuery({
    queryKey: ["unit-cards-issues"],
    queryFn: () => base44.entities.UnitCard.list("-created_date", 500),
  });
  const { data: photos = [] } = useQuery({
    queryKey: ["unit-photos-issues"],
    queryFn: () => base44.entities.UnitPhoto.list("-created_date", 500),
  });

  const updateIssue = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UnitIssue.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["unit-issues-all"] }),
  });

  const unitMap = Object.fromEntries(units.map(u => [u.id, u]));

  const filtered = issues.filter(i => {
    if (statusFilter && statusFilter !== "All" && i.status !== statusFilter) return false;
    if (severityFilter && i.severity !== severityFilter) return false;
    return true;
  });

  const counts = { Open: issues.filter(i => i.status === "Open").length, Critical: issues.filter(i => i.severity === "Critical" && i.status === "Open").length, Disclosure: issues.filter(i => i.disclosure_required && i.status !== "Disclosed").length };

  const photoByUnit = Object.fromEntries(photos.filter(p => p.unit_card_id).map(p => [p.unit_card_id, p.photo_url]));

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-gray-500" /> Unit Issues
        </h1>
        <button onClick={() => qc.invalidateQueries({ queryKey: ["unit-photos-issues"] })} className="px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Refresh</button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center"><div className="text-2xl font-bold text-red-700">{counts.Open}</div><div className="text-xs text-gray-500">Open</div></div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center"><div className="text-2xl font-bold text-orange-700">{counts.Critical}</div><div className="text-xs text-gray-500">Critical</div></div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-center"><div className="text-2xl font-bold text-amber-700">{counts.Disclosure}</div><div className="text-xs text-gray-500">Disclosure Req.</div></div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          {["Open","In Progress","Resolved","Deferred","Disclosed","All"].map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5" value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}>
          <option value="">All severities</option>
          {["Critical","Major","Minor","Cosmetic"].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm">No issues found.</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(issue => {
            const unit = unitMap[issue.unit_card_id];
            const unitLabel = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "";
            return (
              <div key={issue.id} className="bg-white border border-gray-200 rounded-lg px-4 py-3">
                <div className="flex items-start gap-3 flex-wrap">
                  {photoByUnit[issue.unit_card_id] && <img src={photoByUnit[issue.unit_card_id]} alt="Unit" className="w-12 h-12 object-cover rounded shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-800">{issue.description}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold shrink-0 ${SEV_COLORS[issue.severity]}`}>{issue.severity}</span>
                      {issue.safety_impact && <span className="text-xs font-bold text-red-600 shrink-0">SAFETY</span>}
                      {issue.disclosure_required && <span className="text-xs font-bold text-amber-600 shrink-0">DISCLOSE</span>}
                    </div>
                    <div className="text-xs text-gray-400 flex gap-3 mt-0.5 flex-wrap">
                      {unitLabel && <Link to={`/ReconPlanPage?unit_id=${issue.unit_card_id}`} className="text-blue-500 hover:underline">{unitLabel}</Link>}
                      {unit?.stock_number && <span className="font-mono">{unit.stock_number}</span>}
                      {issue.component_system && <span>{issue.component_system}</span>}
                      {issue.repair_class && <span className="font-semibold text-gray-600">{issue.repair_class}</span>}
                    </div>
                    {issue.recommended_action && <div className="text-xs text-gray-500 mt-1 italic">→ {issue.recommended_action}</div>}
                  </div>
                  <select value={issue.status} onChange={e => updateIssue.mutate({ id: issue.id, data: { status: e.target.value } })}
                    className="text-xs border border-gray-200 rounded px-2 py-1 text-gray-600 bg-white shrink-0">
                    {["Open","In Progress","Resolved","Deferred","Disclosed"].map(s => <option key={s}>{s}</option>)}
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