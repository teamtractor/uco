import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { formatDistanceToNow, parseISO } from "date-fns";

const ACTION_ICONS = {
  "Photo Capture": "📷",
  "Edit": "✏️",
  "Receiving": "📦",
  "Inspection": "🔍",
  "Quick View": "👁",
  "Lot Walk": "🚶",
  "Customer Demo": "🤝",
  "Other": "📝",
};

export default function RecentActivity({ scanLogs, units }) {
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(k => k + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const unitMap = useMemo(() => {
    const map = {};
    units.forEach(u => { map[u.id] = u; });
    return map;
  }, [units]);

  const activity = useMemo(() => {
    return scanLogs
      .sort((a, b) => new Date(b.scanned_at) - new Date(a.scanned_at))
      .slice(0, 10)
      .map(log => {
        const unit = unitMap[log.unit_card_id];
        return {
          id: log.id,
          icon: ACTION_ICONS[log.scan_type] || "📝",
          action: log.scan_type || "Action",
          user: log.scanned_by?.split("@")[0] || "User",
          unitId: log.unit_card_id,
          unitDesc: unit ? `${unit.stock_number || "Unit"} (${unit.year} ${unit.make} ${unit.model})` : "Unknown Unit",
          time: log.scanned_at,
        };
      });
  }, [scanLogs, unitMap, refreshKey]);

  if (activity.length === 0) {
    return (
      <div className="rounded-lg bg-white shadow p-5">
        <h2 className="font-bold text-gray-900 mb-3">Recent Activity</h2>
        <div className="text-center text-gray-400 text-sm py-8">No activity yet</div>
      </div>
    );
  }

  return (
    <div className="rounded-lg bg-white shadow p-5 space-y-3">
      <h2 className="font-bold text-gray-900">Recent Activity</h2>
      {activity.map(item => (
        <button
          key={item.id}
          onClick={() => navigate(createPageUrl("UnitCard") + `?id=${item.unitId}`)}
          className="w-full text-left text-xs py-2 px-3 rounded hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200"
        >
          <div className="flex items-start gap-2">
            <span className="text-lg">{item.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="text-gray-900 font-medium">
                {item.user} {item.action.toLowerCase()}
              </div>
              <div className="text-gray-600 text-xs truncate">{item.unitDesc}</div>
            </div>
            <div className="text-gray-400 text-xs whitespace-nowrap ml-2">
              {formatDistanceToNow(parseISO(item.time), { addSuffix: true })}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}