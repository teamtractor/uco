import { Eye, Edit2, Camera, Search, Users } from "lucide-react";

const MODES = [
  { key: "Quick View", icon: Eye, label: "Quick View", color: "blue" },
  { key: "Edit", icon: Edit2, label: "Edit", color: "gray" },
  { key: "Photo Capture", icon: Camera, label: "Photos", color: "purple" },
  { key: "Inspection", icon: Search, label: "Inspect", color: "orange" },
  { key: "Customer Demo", icon: Users, label: "Customer Demo", color: "green" },
];

const COLOR_MAP = {
  blue: { active: "bg-blue-600 text-white border-blue-600", inactive: "text-blue-600 border-blue-200 hover:bg-blue-50" },
  gray: { active: "bg-gray-700 text-white border-gray-700", inactive: "text-gray-600 border-gray-200 hover:bg-gray-50" },
  purple: { active: "bg-purple-600 text-white border-purple-600", inactive: "text-purple-600 border-purple-200 hover:bg-purple-50" },
  orange: { active: "bg-orange-500 text-white border-orange-500", inactive: "text-orange-600 border-orange-200 hover:bg-orange-50" },
  green: { active: "bg-green-600 text-white border-green-600", inactive: "text-green-600 border-green-200 hover:bg-green-50" },
};

export default function ScanModeBar({ scanMode, onModeChange }) {
  return (
    <div className="mb-4 bg-white border border-blue-100 rounded-xl p-3 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        <span className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Opened via QR Scan — Select Mode</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {MODES.map(m => {
          const Icon = m.icon;
          const colors = COLOR_MAP[m.color];
          const isActive = scanMode === m.key;
          return (
            <button
              key={m.key}
              onClick={() => onModeChange(m.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${isActive ? colors.active : colors.inactive}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {m.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}