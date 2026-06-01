import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { differenceInDays, parseISO } from "date-fns";

const STATUS_CONFIG = {
  "Received": { color: "bg-blue-500", label: "Received" },
  "In Inspection": { color: "bg-orange-500", label: "Inspection" },
  "In Recon": { color: "bg-yellow-500", label: "Recon" },
  "Retail Ready": { color: "bg-green-500", label: "Ready" },
  "Listed-Active": { color: "bg-emerald-600", label: "Listed" },
  "Under Contract": { color: "bg-purple-500", label: "Contract" },
  "Sold": { color: "bg-gray-500", label: "Sold" },
};

export default function PipelineSnapshot({ units }) {
  const navigate = useNavigate();

  const statusCounts = useMemo(() => {
    const counts = {};
    Object.keys(STATUS_CONFIG).forEach(status => {
      counts[status] = units.filter(u => u.current_status === status).length;
    });
    return counts;
  }, [units]);

  const metrics = useMemo(() => {
    // Average days from Received to Retail Ready
    const readyUnits = units.filter(u => u.milestone_retail_ready && u.acquisition_date);
    const avgToReady = readyUnits.length > 0
      ? Math.round(readyUnits.reduce((sum, u) => sum + differenceInDays(new Date(), parseISO(u.acquisition_date)), 0) / readyUnits.length)
      : 0;

    // Average days from Received to Sold
    const soldUnits = units.filter(u => u.current_status === "Sold" && u.acquisition_date);
    const avgToSold = soldUnits.length > 0
      ? Math.round(soldUnits.reduce((sum, u) => sum + differenceInDays(new Date(), parseISO(u.acquisition_date)), 0) / soldUnits.length)
      : 0;

    return { avgToReady, avgToSold };
  }, [units]);

  const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);
  const statuses = Object.keys(STATUS_CONFIG);

  return (
    <div className="rounded-lg bg-white shadow p-6 space-y-6">
      <h2 className="text-section-header">Pipeline</h2>

      {/* Pipeline pills with connecting lines */}
      <div className="flex flex-wrap items-center justify-center gap-0">
        {statuses.map((status, idx) => {
          const count = statusCounts[status];
          const config = STATUS_CONFIG[status];
          const isSold = status === "Sold";
          return (
            <div key={status} className="flex flex-col items-center">
              <div className="flex items-center gap-0">
                <div className="flex flex-col items-center">
                  <button
                    onClick={() => navigate(createPageUrl("Dashboard") + `?status=${status}`)}
                    className="flex flex-col items-center group"
                  >
                    <div className={`${isSold ? "bg-[#9CA3AF]" : config.color} text-white w-20 h-20 rounded-full font-bold text-2xl flex items-center justify-center shadow-sm hover:shadow-md transition-all`}>
                      {count}
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mt-2">{config.label}</div>
                  </button>
                </div>
                {idx < statuses.length - 1 && (
                  <div className="flex flex-col items-center justify-center gap-1 mx-2">
                    <div className="w-8 h-0.5 bg-[#E2E8F0]" />
                    <div className="text-[#D1D5DB] text-lg">›</div>
                    <div className="w-8 h-0.5 bg-[#E2E8F0]" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-4 pt-6 border-t border-[#E2E8F0]">
        <div>
          <div className="text-xs text-[#64748B] font-semibold uppercase mb-1">Avg Days to Retail Ready</div>
          <div className="text-2xl font-bold text-[#1E293B]">{metrics.avgToReady} <span className="text-sm text-[#94A3B8] font-normal">days</span></div>
        </div>
        <div>
          <div className="text-xs text-[#64748B] font-semibold uppercase mb-1">Avg Days to Sold</div>
          <div className="text-2xl font-bold text-[#1E293B]">{metrics.avgToSold} <span className="text-sm text-[#94A3B8] font-normal">days</span></div>
        </div>
      </div>
    </div>
  );
}