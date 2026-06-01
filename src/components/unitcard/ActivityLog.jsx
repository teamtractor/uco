import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { ChevronDown, ChevronRight, Activity } from "lucide-react";
import { format } from "date-fns";

function getDeviceLabel(userAgent) {
  if (!userAgent) return "Unknown";
  if (/iPhone/i.test(userAgent)) return "iPhone";
  if (/iPad/i.test(userAgent)) return "iPad";
  if (/Android/i.test(userAgent)) return "Android";
  if (/Mac/i.test(userAgent)) return "Mac";
  return "Desktop";
}

export default function ActivityLog({ unitCardId }) {
  const [open, setOpen] = useState(false);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!open || !unitCardId) return;
    setLoading(true);
    base44.entities.ScanLog.filter({ unit_card_id: unitCardId }, "-scanned_at", 20).then(data => {
      setLogs(data);
      setLoading(false);
    });
    // Get total count
    base44.entities.ScanLog.filter({ unit_card_id: unitCardId }).then(all => setTotal(all.length));
  }, [open, unitCardId]);

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        style={{ backgroundColor: '#0D2137' }}
        onClick={() => setOpen(o => !o)}
      >
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-gray-300" />
          <span className="text-sm font-semibold text-white">Activity Log</span>
          {total > 0 && (
            <span className="text-xs text-gray-400 ml-1">({total} scans)</span>
          )}
        </div>
        {open ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
      </button>

      {open && (
        <div className="bg-white">
          {loading ? (
            <div className="px-4 py-6 text-center text-gray-400 text-sm">Loading...</div>
          ) : logs.length === 0 ? (
            <div className="px-4 py-6 text-center text-gray-400 text-sm">No scan activity yet.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="px-4 py-2 text-left font-semibold text-gray-500">Date / Time</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-500">User</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-500">Type</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-500">Device</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-500">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {logs.map(log => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-gray-700 whitespace-nowrap tabular-nums">
                          {log.scanned_at ? format(new Date(log.scanned_at), "MMM d, h:mm a") : "—"}
                        </td>
                        <td className="px-4 py-2 text-gray-700">
                          {log.scanned_by ? log.scanned_by.split("@")[0] : "—"}
                        </td>
                        <td className="px-4 py-2">
                          <span className={`inline-flex px-1.5 py-0.5 rounded text-xs font-medium ${
                            log.scan_type === "Customer Demo" ? "bg-green-100 text-green-800" :
                            log.scan_type === "Photo Capture" ? "bg-purple-100 text-purple-800" :
                            log.scan_type === "Inspection" ? "bg-orange-100 text-orange-800" :
                            log.scan_type === "Edit" ? "bg-gray-100 text-gray-800" :
                            "bg-blue-100 text-blue-800"
                          }`}>
                            {log.scan_type || "Quick View"}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-gray-500">{getDeviceLabel(log.device_info)}</td>
                        <td className="px-4 py-2 text-gray-500">{log.scan_source || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {total > 20 && (
                <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-400 text-center">
                  Showing 20 of {total} entries
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}