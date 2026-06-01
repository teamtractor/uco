import FieldGroup from "./FieldGroup";
import { FTextarea } from "./FormInput";

const CHECKS = [
  { key: "engine_starts_runs", label: "Engine Starts & Runs" },
  { key: "hydraulics_operate", label: "Hydraulics Operate" },
  { key: "pto_drive_engages", label: "PTO/Drive Engages" },
  { key: "no_leaks_observed", label: "No Leaks Observed" },
  { key: "electrical_lights_ok", label: "Electrical/Lights OK" },
  { key: "safety_features_ok", label: "Safety Features OK" },
  { key: "steering_normal", label: "Steering Normal" },
  { key: "brakes_function", label: "Brakes Function" },
  { key: "no_unusual_noise", label: "No Unusual Noise" },
  { key: "gauges_indicators_ok", label: "Gauges/Indicators OK" },
  { key: "sheet_metal_body_ok", label: "Sheet Metal/Body OK" },
  { key: "seat_controls_ok", label: "Seat/Controls OK" },
];

export default function InspectionQuickCheck({ inspectionChecks, inspectionNotes, onChecksChange, onNotesChange, showAppliesNote }) {
  const checks = inspectionChecks || {};

  const toggle = (key) => {
    onChecksChange({ ...checks, [key]: !checks[key] });
  };

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <div className="px-4 py-2 text-sm font-semibold text-white tracking-wide uppercase" style={{ backgroundColor: '#C0392B' }}>
        Inspection Quick Check
      </div>
      <div className="bg-white p-4">
        {showAppliesNote && (
          <div className="mb-3 text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded px-3 py-1.5 italic">
            Check only items that apply.
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
          {CHECKS.map(({ key, label }) => (
            <div
              key={key}
              onClick={() => toggle(key)}
              className={`border rounded p-2.5 flex flex-col items-center gap-1.5 cursor-pointer transition-colors select-none ${
                checks[key] ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-white hover:bg-gray-50'
              }`}
            >
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                checks[key] ? 'border-green-500 bg-green-500' : 'border-gray-300'
              }`}>
                {checks[key] && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span className={`text-xs text-center leading-tight ${checks[key] ? 'text-green-700 font-medium' : 'text-gray-600'}`}>
                {label}
              </span>
            </div>
          ))}
        </div>

        <FieldGroup label="Inspection / Recon Notes" span={4}>
          <FTextarea
            value={inspectionNotes || ""}
            onChange={onNotesChange}
            placeholder="Inspection findings, required recon items, parts needed, estimated labor hours..."
            rows={3}
          />
        </FieldGroup>
      </div>
    </div>
  );
}