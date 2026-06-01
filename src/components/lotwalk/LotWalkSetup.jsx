import { useState } from "react";
import { ArrowLeft, MapPin, ClipboardList } from "lucide-react";

const AREAS = [
  "All Areas",
  "Main Lot",
  "Overflow",
  "Shop",
  "Storage Yard",
  "Customer Pickup",
];

export default function LotWalkSetup({ user, onStart, onCancel }) {
  const [areaZone, setAreaZone] = useState("All Areas");
  const [sessionNotes, setSessionNotes] = useState("");
  const [starting, setStarting] = useState(false);

  const handleStart = async () => {
    setStarting(true);
    await onStart({ area_zone: areaZone, session_notes: sessionNotes });
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button onClick={onCancel} className="text-gray-400 hover:text-white p-1">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-white text-xl font-bold">Lot Walk</h1>
            <p className="text-gray-400 text-xs">{today}</p>
          </div>
        </div>

        <div className="bg-gray-800 rounded-2xl p-6 space-y-5">
          {/* Walker */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Walker</label>
            <div className="w-full px-4 py-3 bg-gray-700 rounded-xl text-white text-sm font-medium">
              {user?.full_name || user?.email || "Unknown"}
            </div>
          </div>

          {/* Area / Zone */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              <MapPin className="w-3 h-3 inline mr-1" />Area / Zone
            </label>
            <select
              value={areaZone}
              onChange={e => setAreaZone(e.target.value)}
              className="w-full px-4 py-3 bg-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none cursor-pointer"
            >
              {AREAS.map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          {/* Session Notes */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              <ClipboardList className="w-3 h-3 inline mr-1" />Session Notes (optional)
            </label>
            <textarea
              value={sessionNotes}
              onChange={e => setSessionNotes(e.target.value)}
              placeholder="e.g. Post-storm audit, checking for damage..."
              rows={2}
              className="w-full px-4 py-3 bg-gray-700 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
            />
          </div>

          {/* Start button */}
          <button
            onClick={handleStart}
            disabled={starting}
            className="w-full py-4 rounded-2xl text-white font-bold text-lg tracking-wide transition-all active:scale-95 disabled:opacity-60"
            style={{ backgroundColor: '#C0392B' }}
          >
            {starting ? "Starting..." : "🚶 Start Lot Walk"}
          </button>
        </div>

        <p className="text-gray-500 text-xs text-center mt-4">
          Keep your phone with you while walking the lot.<br />All scans are saved automatically.
        </p>
      </div>
    </div>
  );
}