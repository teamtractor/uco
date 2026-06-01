import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { differenceInDays, parseISO } from "date-fns";
import { Package, Clock, AlertCircle } from "lucide-react";

export default function ExpectedArrivals({ onReceiveUnit }) {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Units in "Received" status that don't yet have a receiving record
    Promise.all([
      base44.entities.UnitCard.filter({ current_status: "Received" }, "-created_date"),
      base44.entities.ReceivingRecord.list(),
    ]).then(([cards, records]) => {
      // Units that already have a receiving record
      const receivedCardIds = new Set(records.map(r => r.unit_card_id).filter(Boolean));
      // Show all "Received" units not yet in the receiving log
      const pending = cards.filter(c => !receivedCardIds.has(c.id));
      setUnits(pending);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="text-sm text-gray-400 py-12 text-center">Loading expected arrivals...</div>;

  if (units.length === 0) {
    return (
      <div className="text-center py-16">
        <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 text-sm font-medium">No units pending receiving.</p>
        <p className="text-gray-400 text-xs mt-1">All units have been received or the queue is empty.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Stock #</th>
            <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Make / Model</th>
            <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Year</th>
            <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Source</th>
            <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Days Waiting</th>
            <th className="px-3 py-2.5"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {units.map(u => {
            const days = u.acquisition_date
              ? differenceInDays(new Date(), parseISO(u.acquisition_date))
              : differenceInDays(new Date(), parseISO(u.created_date));
            const stale = days > 7;
            return (
              <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-3 py-3">
                  <span className="font-mono font-semibold text-blue-800 text-xs bg-blue-50 px-2 py-0.5 rounded">
                    {u.stock_number || "—"}
                  </span>
                </td>
                <td className="px-3 py-3 font-medium text-gray-900">
                  {[u.make, u.model].filter(Boolean).join(" ") || <span className="text-gray-400">—</span>}
                </td>
                <td className="px-3 py-3 text-gray-600">{u.year || "—"}</td>
                <td className="px-3 py-3 text-gray-600">
                  <div>{u.source_type || "—"}</div>
                  {u.source_name && <div className="text-xs text-gray-400">{u.source_name}</div>}
                </td>
                <td className="px-3 py-3">
                  <span className={`flex items-center gap-1 text-xs font-semibold ${stale ? "text-red-600" : "text-gray-600"}`}>
                    {stale && <AlertCircle className="w-3 h-3" />}
                    <Clock className="w-3 h-3" />
                    {days}d
                  </span>
                </td>
                <td className="px-3 py-3 text-right">
                  <button
                    onClick={() => onReceiveUnit(u)}
                    className="px-3 py-1.5 rounded text-xs font-bold text-white whitespace-nowrap transition-colors hover:opacity-90"
                    style={{ backgroundColor: "#C0392B" }}
                  >
                    Receive Unit →
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}