import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { AlertCircle, ChevronDown } from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";

export default function AttentionNeeded({ units, scanLogs }) {
  const [expanded, setExpanded] = useState(true);
  const navigate = useNavigate();

  const alerts = useMemo(() => {
    const result = [];

    // Missing QR stickers
    const missingStickerCount = units.filter(u => u.qr_code_id && !u.qr_sticker_printed).length;
    if (missingStickerCount > 0) {
      result.push({
        icon: "🏷️",
        text: `${missingStickerCount} units need QR stickers printed`,
        action: () => navigate(createPageUrl("Dashboard"), { state: { showBatchPrintModal: true } }),
      });
    }

    // Received for 3+ days
    const receivedOld = units.filter(u => {
      if (u.current_status !== "Received") return false;
      if (!u.created_date) return false;
      return differenceInDays(new Date(), parseISO(u.created_date)) >= 3;
    }).length;
    if (receivedOld > 0) {
      result.push({
        icon: "⏰",
        text: `${receivedOld} units in Received status for 3+ days`,
        action: () => navigate(createPageUrl("ReceivingStation")),
      });
    }

    // Stale scans (30+ days)
    const lastScanMap = {};
    scanLogs.forEach(log => {
      if (log.unit_card_id && (!lastScanMap[log.unit_card_id] || new Date(log.scanned_at) > new Date(lastScanMap[log.unit_card_id]))) {
        lastScanMap[log.unit_card_id] = log.scanned_at;
      }
    });
    const staleCount = units.filter(u => {
      const lastScan = lastScanMap[u.id];
      if (!lastScan) return false;
      return differenceInDays(new Date(), parseISO(lastScan)) >= 30;
    }).length;
    if (staleCount > 0) {
      result.push({
        icon: "🔍",
        text: `${staleCount} units not scanned in 30+ days`,
        action: () => navigate(createPageUrl("Dashboard")),
      });
    }

    // Missing photos (under 50%)
    const missingPhotosCount = units.filter(u => {
      if (!u.equipment_class_id) return false;
      // Simple estimate: if no photos and has class, likely missing
      return !u.milestone_photos_complete;
    }).length;
    if (missingPhotosCount > 0 && missingPhotosCount < 200) {
      result.push({
        icon: "📸",
        text: `${missingPhotosCount} units missing photos`,
        action: () => navigate(createPageUrl("Dashboard")),
      });
    }

    return result;
  }, [units, scanLogs, navigate]);

  if (alerts.length === 0) return null;

  return (
    <div className="rounded-lg border-l-4 border-l-red-600 bg-white shadow">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors"
      >
        <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
        <h2 className="font-bold text-gray-900 flex-1">⚠ Needs Attention</h2>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded && (
        <div className="border-t border-gray-100 px-4 py-2 space-y-2">
          {alerts.slice(0, 5).map((alert, idx) => (
            <button
              key={idx}
              onClick={alert.action}
              className="w-full text-left text-xs py-2 hover:bg-gray-50 rounded px-2 transition-colors flex items-center justify-between gap-2"
            >
              <span>
                <span className="mr-2">{alert.icon}</span>
                {alert.text}
              </span>
              <span className="text-blue-600 text-xs font-medium whitespace-nowrap">View →</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}