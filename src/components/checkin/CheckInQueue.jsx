import { differenceInDays, parseISO } from "date-fns";
import { ClipboardCheck, ChevronRight } from "lucide-react";

export default function CheckInQueue({ units, onStart }) {
  if (units.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-xl border border-[#E2E8F0]">
        <ClipboardCheck className="w-10 h-10 text-green-400 mx-auto mb-3" />
        <p className="text-sm text-[#64748B]">No units waiting for check-in.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm divide-y divide-[#E2E8F0]">
          <thead style={{ backgroundColor: "#0D2137" }}>
            <tr>
              {["Stock #", "Make / Model / Year", "Received Date", "Days Waiting", ""].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {units.map(u => {
              const days = u.acquisition_date ? differenceInDays(new Date(), parseISO(u.acquisition_date)) : null;
              return (
                <tr key={u.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-[#0D2137]">{u.stock_number || u.qr_code_id || "—"}</td>
                  <td className="px-4 py-3 text-[#334155]">{[u.year, u.make, u.model].filter(Boolean).join(" ") || "—"}</td>
                  <td className="px-4 py-3 text-[#64748B] text-xs">
                    {u.acquisition_date ? new Date(u.acquisition_date).toLocaleDateString() : u.created_date ? new Date(u.created_date).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {days !== null ? (
                      <span className={`text-xs font-semibold ${days > 3 ? "text-red-600" : days > 1 ? "text-yellow-600" : "text-green-600"}`}>{days}d</span>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => onStart(u)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0D2137] text-white text-xs font-bold rounded-lg hover:bg-[#1B3A5C] transition-colors"
                    >
                      Start Check-In <ChevronRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}