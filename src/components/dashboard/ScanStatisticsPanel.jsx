import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";

export default function ScanStatisticsPanel({ units, onStaleUnitsFilter }) {
  const [expanded, setExpanded] = useState(false);
  const [scanLogs, setScanLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);

  const loadStats = async () => {
    setLoading(true);
    const [logs, lotWalks] = await Promise.all([
      base44.entities.ScanLog.list(),
      base44.entities.LotWalkSession.list("-start_time", 1),
    ]);
    setScanLogs(logs);
    setSessions(lotWalks);
    setLoading(false);
  };

  useEffect(() => {
    if (expanded && scanLogs.length === 0) {
      loadStats();
    }
  }, [expanded]);

  const stats = useMemo(() => {
    if (loading || scanLogs.length === 0) return null;

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // QR sticker status
    const printed = units.filter(u => u.qr_sticker_printed).length;
    const notPrinted = units.filter(u => !u.qr_sticker_printed).length;

    // Scan activity (last 7 days)
    const logsLast7Days = scanLogs.filter(log => new Date(log.scanned_at) > sevenDaysAgo);
    const logsToday = scanLogs.filter(log => new Date(log.scanned_at).toDateString() === now.toDateString());

    // Scan type breakdown
    const typeBreakdown = {};
    logsLast7Days.forEach(log => {
      const type = log.scan_type || "Other";
      typeBreakdown[type] = (typeBreakdown[type] || 0) + 1;
    });

    // Top scanner
    const scannerCounts = {};
    logsLast7Days.forEach(log => {
      const scanner = log.scanned_by || "Unknown";
      scannerCounts[scanner] = (scannerCounts[scanner] || 0) + 1;
    });
    const topScanner = Object.entries(scannerCounts).sort((a, b) => b[1] - a[1])[0];

    // Most scanned unit
    const unitCounts = {};
    logsLast7Days.forEach(log => {
      if (log.unit_card_id) {
        unitCounts[log.unit_card_id] = (unitCounts[log.unit_card_id] || 0) + 1;
      }
    });
    const mostScannedId = Object.entries(unitCounts).sort((a, b) => b[1] - a[1])[0];

    // Stale units (not scanned in 30+ days)
    const lastScanMap = {};
    scanLogs.forEach(log => {
      if (log.unit_card_id && (!lastScanMap[log.unit_card_id] || new Date(log.scanned_at) > new Date(lastScanMap[log.unit_card_id]))) {
        lastScanMap[log.unit_card_id] = log.scanned_at;
      }
    });

    const staleUnits = units.filter(u => {
      if (!lastScanMap[u.id]) return true; // Never scanned
      const lastScanDate = new Date(lastScanMap[u.id]);
      return differenceInDays(now, lastScanDate) >= 30;
    });

    return {
      printed,
      notPrinted,
      logsToday: logsToday.length,
      logsWeek: logsLast7Days.length,
      topScanner,
      mostScannedId,
      typeBreakdown,
      staleCount: staleUnits.length,
      lastScanMap,
    };
  }, [loading, scanLogs, units]);

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold text-blue-600 border border-blue-300 bg-blue-50 hover:bg-blue-100 transition-colors w-full justify-between"
      >
        <span>📊 QR & Activity Stats</span>
        <ChevronDown className="w-4 h-4" />
      </button>
    );
  }

  return (
    <div className="bg-white rounded border border-gray-200 overflow-hidden mb-4">
      <button
        onClick={() => setExpanded(false)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-200"
      >
        <h3 className="font-semibold text-gray-900">📊 QR & Activity Statistics</h3>
        <ChevronUp className="w-4 h-4 text-gray-400" />
      </button>

      <div className="p-4 space-y-4">
        {loading ? (
          <div className="text-center text-sm text-gray-500">Loading statistics...</div>
        ) : stats ? (
          <>
            {/* QR Sticker Status */}
            <div className="bg-gray-50 rounded p-3">
              <div className="text-xs font-semibold text-gray-600 mb-2">QR STICKER STATUS</div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span>✓ Printed: <strong className="text-green-600">{stats.printed}</strong></span>
                <span>⚠ Not Printed: <strong className="text-orange-600">{stats.notPrinted}</strong></span>
                <span>Total: <strong>{stats.printed + stats.notPrinted}</strong></span>
              </div>
              {stats.notPrinted > 0 && (
                <button className="text-xs text-blue-600 hover:underline">
                  Print All Missing Labels
                </button>
              )}
            </div>

            {/* Scan Activity */}
            <div className="bg-gray-50 rounded p-3">
              <div className="text-xs font-semibold text-gray-600 mb-2">SCAN ACTIVITY (Last 7 Days)</div>
              <div className="space-y-1 text-sm">
                <div>Today: <strong className="text-blue-600">{stats.logsToday}</strong> scans</div>
                <div>This Week: <strong className="text-blue-600">{stats.logsWeek}</strong> scans</div>
                {stats.topScanner && (
                  <div>Top Scanner: <strong>{stats.topScanner[0]}</strong> ({stats.topScanner[1]} scans)</div>
                )}
              </div>
            </div>

            {/* Scan Type Breakdown */}
            {Object.keys(stats.typeBreakdown).length > 0 && (
              <div className="bg-gray-50 rounded p-3">
                <div className="text-xs font-semibold text-gray-600 mb-2">SCAN TYPE BREAKDOWN</div>
                <div className="space-y-1 text-xs">
                  {Object.entries(stats.typeBreakdown)
                    .sort((a, b) => b[1] - a[1])
                    .map(([type, count]) => {
                      const total = stats.logsWeek;
                      const pct = Math.round((count / total) * 100);
                      return (
                        <div key={type} className="flex items-center justify-between">
                          <span>{type}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-gray-600 w-8 text-right">{pct}%</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Stale Units Alert */}
            {stats.staleCount > 0 && (
              <div className="bg-red-50 border border-red-200 rounded p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <div className="text-xs font-semibold text-red-800">
                      {stats.staleCount} units not scanned in 30+ days
                    </div>
                    <button
                      onClick={() => onStaleUnitsFilter(stats.lastScanMap)}
                      className="text-xs text-red-600 hover:underline mt-1"
                    >
                      View stale units →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Lot Walk History */}
            {sessions.length > 0 && (
              <div className="bg-gray-50 rounded p-3">
                <div className="text-xs font-semibold text-gray-600 mb-2">LOT WALK HISTORY</div>
                {sessions[0] && (
                  <div className="text-sm space-y-1">
                    <div>
                      Last Lot Walk: <strong>{new Date(sessions[0].start_time).toLocaleDateString()}</strong> by {sessions[0].walker_name}
                    </div>
                    <div>
                      Found: <strong className="text-green-600">{sessions[0].total_matched}</strong> / {sessions[0].total_scanned} units
                      {sessions[0].total_missing > 0 && (
                        <span className="text-red-600 ml-2">({sessions[0].total_missing} missing)</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="text-center text-sm text-gray-500">No scan data available</div>
        )}
      </div>
    </div>
  );
}