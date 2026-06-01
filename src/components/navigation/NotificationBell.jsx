import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Bell, CheckCircle, AlertTriangle, X } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function NotificationBell() {
  const [checkInNotifs, setCheckInNotifs] = useState([]);
  const [receivingCount, setReceivingCount] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const load = async () => {
      const [notifs, units] = await Promise.all([
        base44.entities.CheckInNotification.filter({ read: false }, "-notified_at", 20),
        base44.entities.UnitCard.filter({ current_status: "Received" }),
      ]);
      setCheckInNotifs(notifs);
      setReceivingCount(units.length);
    };
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const markRead = async (id) => {
    await base44.entities.CheckInNotification.update(id, { read: true });
    setCheckInNotifs(n => n.filter(x => x.id !== id));
  };

  const markAllRead = async () => {
    await Promise.all(checkInNotifs.map(n => base44.entities.CheckInNotification.update(n.id, { read: true })));
    setCheckInNotifs([]);
  };

  const totalCount = Math.min(checkInNotifs.length + (receivingCount > 0 ? 1 : 0), 99);
  const hasCritical = checkInNotifs.some(n => n.has_critical);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="text-gray-300 hover:text-white p-2 relative transition-colors"
      >
        <Bell className="w-5 h-5" />
        {totalCount > 0 && (
          <span className={`absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center ${hasCritical ? "bg-red-500 animate-pulse" : "bg-red-500"}`}>
            {totalCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-10 w-80 bg-white rounded-xl shadow-xl border border-[#E2E8F0] z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
            <span className="text-sm font-bold text-[#1E293B]">Notifications</span>
            {checkInNotifs.length > 0 && (
              <button onClick={markAllRead} className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {checkInNotifs.length === 0 && receivingCount === 0 && (
              <div className="px-4 py-8 text-center text-[#94A3B8] text-sm">No new notifications</div>
            )}

            {checkInNotifs.map(n => (
              <div key={n.id} className={`flex items-start gap-3 px-4 py-3 border-b border-[#F1F5F9] hover:bg-[#F8FAFC] transition-colors ${n.has_critical ? "bg-red-50" : ""}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${n.has_critical ? "bg-red-100" : "bg-green-100"}`}>
                  {n.has_critical
                    ? <AlertTriangle className="w-4 h-4 text-red-600" />
                    : <CheckCircle className="w-4 h-4 text-green-600" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <a
                    href={createPageUrl("UnitCard") + `?id=${n.unit_card_id}`}
                    onClick={() => markRead(n.id)}
                    className="block"
                  >
                    <p className={`text-xs font-bold ${n.has_critical ? "text-red-700" : "text-[#0D2137]"}`}>
                      {n.has_critical ? "⚠ CRITICAL — " : ""}Check-In Complete: STK# {n.stock_number}
                    </p>
                    <p className="text-xs text-[#64748B] truncate">{n.unit_label}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      {n.findings_count} finding{n.findings_count !== 1 ? "s" : ""} · {n.technician}
                    </p>
                  </a>
                </div>
                <button onClick={() => markRead(n.id)} className="text-gray-300 hover:text-gray-500 shrink-0 mt-0.5">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {receivingCount > 0 && (
              <div className="flex items-start gap-3 px-4 py-3 border-b border-[#F1F5F9] bg-yellow-50">
                <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="w-4 h-4 text-yellow-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-yellow-700">{receivingCount} unit{receivingCount !== 1 ? "s" : ""} awaiting check-in</p>
                  <a href={createPageUrl("Checkin")} className="text-xs text-yellow-600 hover:text-yellow-800 underline">Go to Check-In Queue</a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}