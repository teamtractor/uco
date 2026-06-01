import { useState } from "react";
import { Wrench, AlertTriangle, Check, ChevronDown, ChevronUp } from "lucide-react";
import PhotoUploadSlot from "../shared/PhotoUploadSlot";

const CHECKS = [
  { key: "engine_oil", label: "Engine oil — critically low or absent?" },
  { key: "coolant", label: "Coolant — critically low or absent?" },
  { key: "flat_tires", label: "Flat tires or tracks falling off?" },
  { key: "hydraulic_leak", label: "Major hydraulic or oil leak?" },
  { key: "fuel_leak", label: "Major fuel leak?" },
  { key: "structural_damage", label: "Structural damage / safety risk?" },
  { key: "battery_hazard", label: "Battery hazard?" },
  { key: "other_urgent", label: "Other urgent condition?" },
];

const SEVERITY_OPTIONS = ["Low", "Medium", "High", "Critical"];

function FindingDetail({ checkKey, finding, onChange }) {
  const set = (field) => (e) => onChange(checkKey, { ...finding, [field]: e.target.value });

  return (
    <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">Severity</label>
          <select className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137] bg-white" value={finding.severity || ""} onChange={set("severity")}>
            <option value="">Select…</option>
            {SEVERITY_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">Time Spent</label>
          <input type="text" className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137]" placeholder="e.g. 15 min" value={finding.time_spent || ""} onChange={set("time_spent")} />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">What was done to fix it?</label>
        <textarea className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137] resize-none" rows={2} placeholder="Describe the repair or action taken…" value={finding.action || ""} onChange={set("action")} />
      </div>
      <div>
        <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">Parts / Fluids Used</label>
        <input type="text" className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137]" placeholder="e.g. 2 qts 15W-40, air filter" value={finding.parts || ""} onChange={set("parts")} />
      </div>
      <div className="flex gap-4 flex-wrap">
        <PhotoUploadSlot label="Before Photo" value={finding.photo_before || ""} onChange={url => onChange(checkKey, { ...finding, photo_before: url })} />
        <PhotoUploadSlot label="After Photo" value={finding.photo_after || ""} onChange={url => onChange(checkKey, { ...finding, photo_after: url })} />
      </div>
    </div>
  );
}

export default function Step4QuickWrench({ technicianName, onTechnicianChange, checks, onChecksChange, findings, onFindingsChange }) {
  const [expanded, setExpanded] = useState({});

  const toggleCheck = (key, value) => {
    onChecksChange({ ...checks, [key]: value });
    if (value === "yes") {
      setExpanded(e => ({ ...e, [key]: true }));
      if (!findings[key]) onFindingsChange({ ...findings, [key]: {} });
    } else {
      setExpanded(e => ({ ...e, [key]: false }));
      const next = { ...findings };
      delete next[key];
      onFindingsChange(next);
    }
  };

  const updateFinding = (key, data) => {
    onFindingsChange({ ...findings, [key]: data });
  };

  const yesCount = Object.values(checks).filter(v => v === "yes").length;
  const actionsCount = Object.values(findings).filter(f => f.action).length;

  return (
    <div>
      <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-1 flex items-center gap-2">
        <Wrench className="w-4 h-4" /> Quick Wrench Inspect & Repair
      </h3>
      <p className="text-xs text-[#64748B] mb-4">Flag any urgent conditions found on the physical unit. For each YES, document what was done.</p>

      <div className="mb-4">
        <label className="block text-xs font-semibold text-[#64748B] uppercase mb-1">Technician Name</label>
        <input
          type="text"
          value={technicianName}
          onChange={e => onTechnicianChange(e.target.value)}
          placeholder="Your name"
          className="w-full max-w-xs border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0D2137]"
        />
      </div>

      <div className="space-y-2 mb-5">
        {CHECKS.map((c, i) => {
          const val = checks[c.key] || "";
          const isYes = val === "yes";
          return (
            <div key={c.key} className={`border rounded-lg overflow-hidden transition-colors ${isYes ? "border-red-300" : "border-[#E2E8F0]"}`}>
              <div className="flex items-center gap-3 px-4 py-3 bg-white">
                <span className="text-xs font-bold text-[#94A3B8] w-5 shrink-0">{i + 1}</span>
                <span className="flex-1 text-sm text-[#334155]">{c.label}</span>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => toggleCheck(c.key, "yes")}
                    className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${isYes ? "bg-red-600 text-white border-red-600" : "bg-white text-[#64748B] border-[#E2E8F0] hover:border-red-300 hover:text-red-600"}`}
                  >
                    YES
                  </button>
                  <button
                    onClick={() => toggleCheck(c.key, "no")}
                    className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${val === "no" ? "bg-green-600 text-white border-green-600" : "bg-white text-[#64748B] border-[#E2E8F0] hover:border-green-300 hover:text-green-600"}`}
                  >
                    NO
                  </button>
                </div>
                {isYes && (
                  <button onClick={() => setExpanded(e => ({ ...e, [c.key]: !e[c.key] }))} className="text-gray-400 hover:text-gray-600 ml-1">
                    {expanded[c.key] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                )}
              </div>
              {isYes && expanded[c.key] && (
                <div className="px-4 pb-4">
                  <FindingDetail checkKey={c.key} finding={findings[c.key] || {}} onChange={updateFinding} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="flex gap-4 flex-wrap">
        <div className={`px-4 py-2.5 rounded-lg text-sm font-semibold border ${yesCount > 0 ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700"}`}>
          {yesCount > 0 ? <AlertTriangle className="w-4 h-4 inline mr-1" /> : <Check className="w-4 h-4 inline mr-1" />}
          {yesCount} finding{yesCount !== 1 ? "s" : ""}
        </div>
        {actionsCount > 0 && (
          <div className="px-4 py-2.5 rounded-lg text-sm font-semibold border bg-blue-50 border-blue-200 text-blue-700">
            <Wrench className="w-4 h-4 inline mr-1" /> {actionsCount} action{actionsCount !== 1 ? "s" : ""} taken
          </div>
        )}
      </div>
    </div>
  );
}

export { CHECKS };