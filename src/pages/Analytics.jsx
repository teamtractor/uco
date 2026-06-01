import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from "recharts";
import { TrendingUp, DollarSign, Package, Clock, Users, ClipboardCheck, Calendar } from "lucide-react";

const DATE_PRESETS = [
  { label: "Today", value: "today" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
  { label: "This Quarter", value: "quarter" },
  { label: "This Year", value: "year" },
  { label: "All Time", value: "all" },
];

function getDateRange(preset) {
  const now = new Date();
  const start = new Date();
  switch (preset) {
    case "today":
      start.setHours(0, 0, 0, 0);
      break;
    case "week":
      start.setDate(now.getDate() - now.getDay());
      start.setHours(0, 0, 0, 0);
      break;
    case "month":
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      break;
    case "quarter":
      start.setMonth(Math.floor(now.getMonth() / 3) * 3, 1);
      start.setHours(0, 0, 0, 0);
      break;
    case "year":
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      break;
    default:
      return null;
  }
  return start;
}

function filterByDate(units, preset) {
  const start = getDateRange(preset);
  if (!start) return units;
  return units.filter(u => {
    const d = new Date(u.created_date || u.acquisition_date);
    return d >= start;
  });
}

function KPICard({ label, value, sub, icon: Icon, color = "text-[#0D2137]", bg = "bg-[#EFF6FF]" }) {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-start gap-3">
      <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div>
        <div className="text-xs text-[#64748B] font-medium uppercase tracking-wide">{label}</div>
        <div className="text-xl font-bold text-[#1E293B] mt-0.5">{value}</div>
        {sub && <div className="text-xs text-[#94A3B8] mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

const PIPELINE_STATUSES = ["Received", "In Inspection", "In Recon", "Retail Ready", "Listed-Active", "Under Contract", "Sold"];
const STATUS_COLORS = {
  "Received": "#94A3B8",
  "In Inspection": "#F59E0B",
  "In Recon": "#3B82F6",
  "Retail Ready": "#10B981",
  "Listed-Active": "#6366F1",
  "Under Contract": "#F97316",
  "Sold": "#22C55E",
  "Wholesale": "#A78BFA",
};
const CHART_COLORS = ["#0D2137", "#C0392B", "#3B82F6", "#10B981", "#F59E0B", "#6366F1", "#F97316", "#A78BFA"];

// ── Tab 1: Pipeline ────────────────────────────────────────────────────────────
function PipelineTab({ units }) {
  const funnelData = PIPELINE_STATUSES.map(s => ({
    name: s.replace("Listed-Active", "Listed"),
    count: units.filter(u => u.current_status === s).length,
    fill: STATUS_COLORS[s],
  }));

  const completed = units.filter(u => u.current_status === "Sold").length;
  const totalDaysArr = units
    .filter(u => u.acquisition_date)
    .map(u => Math.floor((Date.now() - new Date(u.acquisition_date)) / 86400000));
  const avgDays = totalDaysArr.length ? Math.round(totalDaysArr.reduce((a, b) => a + b, 0) / totalDaysArr.length) : 0;

  const stalled = units.filter(u => {
    if (!u.acquisition_date) return false;
    const days = Math.floor((Date.now() - new Date(u.acquisition_date)) / 86400000);
    return days > 30 && !["Sold", "Wholesale"].includes(u.current_status);
  }).sort((a, b) => new Date(a.acquisition_date) - new Date(b.acquisition_date)).slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Units" value={units.length} icon={Package} />
        <KPICard label="Completed / Sold" value={completed} icon={TrendingUp} color="text-green-600" bg="bg-green-50" />
        <KPICard label="Avg Days in Stock" value={`${avgDays}d`} icon={Clock} color="text-amber-600" bg="bg-amber-50" />
        <KPICard label="In Active Pipeline" value={units.filter(u => !["Sold","Wholesale"].includes(u.current_status)).length} icon={Package} color="text-blue-600" bg="bg-blue-50" />
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Pipeline Funnel</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={funnelData} layout="vertical" margin={{ left: 20, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={95} />
            <Tooltip formatter={(v) => [v, "Units"]} />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {funnelData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {stalled.length > 0 && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-3">Stalled Units (&gt;30 days)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-[#64748B] border-b border-[#F1F5F9]">
                  <th className="pb-2 text-left font-semibold">Stock #</th>
                  <th className="pb-2 text-left font-semibold">Unit</th>
                  <th className="pb-2 text-left font-semibold">Status</th>
                  <th className="pb-2 text-right font-semibold">Days</th>
                </tr>
              </thead>
              <tbody>
                {stalled.map(u => {
                  const days = Math.floor((Date.now() - new Date(u.acquisition_date)) / 86400000);
                  return (
                    <tr key={u.id} className="border-b border-[#F8FAFC] hover:bg-[#F8FAFC]">
                      <td className="py-2 font-mono font-bold text-[#0D2137]">{u.stock_number || "—"}</td>
                      <td className="py-2 text-[#334155]">{[u.year, u.make, u.model].filter(Boolean).join(" ") || "—"}</td>
                      <td className="py-2"><span className="px-2 py-0.5 rounded-full text-xs bg-[#FFF7ED] text-[#EA580C] font-medium">{u.current_status}</span></td>
                      <td className="py-2 text-right font-bold text-red-600">{days}d</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tab 2: Financial ───────────────────────────────────────────────────────────
function FinancialTab({ units }) {
  const totalAcq = units.reduce((s, u) => s + (u.purchase_trade_value || 0), 0);
  const totalRecon = units.reduce((s, u) => s + (u.actual_recon_cost || 0), 0);
  const totalEst = units.reduce((s, u) => s + (u.est_recon_budget || 0), 0);
  const totalValue = units.reduce((s, u) => s + (u.target_list_price || 0), 0);
  const avgRecon = units.filter(u => u.actual_recon_cost > 0).length
    ? Math.round(totalRecon / units.filter(u => u.actual_recon_cost > 0).length)
    : 0;

  const fmt = (n) => n >= 1000000
    ? `$${(n / 1000000).toFixed(1)}M`
    : n >= 1000 ? `$${(n / 1000).toFixed(0)}K` : `$${n}`;

  // Cost breakdown by source type
  const bySource = {};
  units.forEach(u => {
    const src = u.source_type || "Unknown";
    bySource[src] = (bySource[src] || 0) + (u.purchase_trade_value || 0);
  });
  const sourceData = Object.entries(bySource).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);

  // Est vs Actual recon
  const estActualData = [
    { name: "Est. Recon", value: totalEst },
    { name: "Actual Recon", value: totalRecon },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Acquisition" value={fmt(totalAcq)} icon={DollarSign} />
        <KPICard label="Recon Investment" value={fmt(totalRecon)} icon={TrendingUp} color="text-amber-600" bg="bg-amber-50" />
        <KPICard label="Inventory Value" value={fmt(totalValue)} icon={Package} color="text-green-600" bg="bg-green-50" />
        <KPICard label="Avg Recon Cost" value={fmt(avgRecon)} icon={Clock} color="text-blue-600" bg="bg-blue-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Acquisition Cost by Source</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sourceData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tickFormatter={v => `$${(v/1000).toFixed(0)}K`} tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [`$${v.toLocaleString()}`, "Cost"]} />
              <Bar dataKey="value" fill="#0D2137" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Estimate vs Actual Recon</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={estActualData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `$${(v/1000).toFixed(0)}K`} tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [`$${v.toLocaleString()}`, ""]} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                <Cell fill="#0D2137" />
                <Cell fill={totalRecon > totalEst ? "#C0392B" : "#10B981"} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-[#64748B] mt-2 text-center">
            {totalRecon > totalEst
              ? `Over budget by $${(totalRecon - totalEst).toLocaleString()}`
              : `Under budget by $${(totalEst - totalRecon).toLocaleString()}`}
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Tab 3: Inventory ──────────────────────────────────────────────────────────
function InventoryTab({ units }) {
  const active = units.filter(u => !["Sold", "Wholesale"].includes(u.current_status));
  const totalValue = active.reduce((s, u) => s + (u.target_list_price || 0), 0);
  const avgDays = (() => {
    const arr = active.filter(u => u.acquisition_date).map(u => Math.floor((Date.now() - new Date(u.acquisition_date)) / 86400000));
    return arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  })();
  const fmt = (n) => n >= 1000000 ? `$${(n/1000000).toFixed(1)}M` : n >= 1000 ? `$${(n/1000).toFixed(0)}K` : `$${n}`;

  // By category
  const byMake = {};
  active.forEach(u => { const k = u.make || "Unknown"; byMake[k] = (byMake[k] || 0) + 1; });
  const makeData = Object.entries(byMake).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 8);

  // Aging buckets
  const buckets = [
    { label: "0-30d", min: 0, max: 30 },
    { label: "31-60d", min: 31, max: 60 },
    { label: "61-90d", min: 61, max: 90 },
    { label: "91-120d", min: 91, max: 120 },
    { label: "121-180d", min: 121, max: 180 },
    { label: "180+d", min: 181, max: Infinity },
  ];
  const agingData = buckets.map(b => ({
    name: b.label,
    count: active.filter(u => {
      if (!u.acquisition_date) return false;
      const days = Math.floor((Date.now() - new Date(u.acquisition_date)) / 86400000);
      return days >= b.min && days <= b.max;
    }).length,
    fill: b.min >= 90 ? "#C0392B" : b.min >= 60 ? "#F59E0B" : "#0D2137",
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Units" value={units.length} icon={Package} />
        <KPICard label="Active Inventory" value={active.length} icon={TrendingUp} color="text-blue-600" bg="bg-blue-50" />
        <KPICard label="Retail Value" value={fmt(totalValue)} icon={DollarSign} color="text-green-600" bg="bg-green-50" />
        <KPICard label="Avg Days in Stock" value={`${avgDays}d`} icon={Clock} color="text-amber-600" bg="bg-amber-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Units by Make</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={makeData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={80} />
              <Tooltip />
              <Bar dataKey="value" fill="#0D2137" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Aging Analysis (Active Inventory)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={agingData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [v, "Units"]} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {agingData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ── Tab 4: Cycle Times ────────────────────────────────────────────────────────
function CycleTimesTab({ units }) {
  const withDates = units.filter(u => u.acquisition_date);
  const getDays = u => Math.floor((Date.now() - new Date(u.acquisition_date)) / 86400000);
  const daysArr = withDates.map(getDays).sort((a, b) => a - b);

  const avg = daysArr.length ? Math.round(daysArr.reduce((a, b) => a + b, 0) / daysArr.length) : 0;
  const median = daysArr.length ? daysArr[Math.floor(daysArr.length / 2)] : 0;
  const fastest = daysArr.length ? daysArr[0] : 0;
  const slowest = daysArr.length ? daysArr[daysArr.length - 1] : 0;

  // Pipeline step distribution
  const stepData = PIPELINE_STATUSES.map(s => ({
    name: s.replace("Listed-Active", "Listed").replace("In Inspection", "Inspection").replace("In Recon", "Recon").replace("Retail Ready", "Retail Rdy"),
    count: units.filter(u => u.current_status === s).length,
  }));

  // By tier (if available)
  const tierData = ["Minor", "Standard", "Complex", "Major"].map(t => {
    const arr = withDates.filter(u => u.tier === t).map(getDays);
    return { name: t, avg: arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0, count: arr.length };
  }).filter(t => t.count > 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Avg Cycle Time" value={`${avg}d`} icon={Clock} />
        <KPICard label="Median Cycle Time" value={`${median}d`} icon={Clock} color="text-blue-600" bg="bg-blue-50" />
        <KPICard label="Fastest" value={`${fastest}d`} icon={TrendingUp} color="text-green-600" bg="bg-green-50" />
        <KPICard label="Slowest" value={`${slowest}d`} icon={Clock} color="text-red-600" bg="bg-red-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Units per Pipeline Step</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stepData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {tierData.length > 0 ? (
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
            <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Avg Cycle Time by Tier</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={tierData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={v => `${v}d`} tick={{ fontSize: 10 }} />
                <Tooltip formatter={v => [`${v} days`, "Avg"]} />
                <Bar dataKey="avg" fill="#0D2137" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 flex items-center justify-center">
            <p className="text-sm text-[#94A3B8]">No tier data available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Tab 5: Team Performance ────────────────────────────────────────────────────
function TeamTab({ units }) {
  // Group by created_by (tech/staff who created unit cards)
  const byUser = {};
  units.forEach(u => {
    if (!u.created_by) return;
    if (!byUser[u.created_by]) byUser[u.created_by] = { units: 0, estHours: 0, actualCost: 0 };
    byUser[u.created_by].units++;
    byUser[u.created_by].actualCost += u.actual_recon_cost || 0;
  });
  const teamData = Object.entries(byUser).map(([email, d]) => ({
    name: email.split("@")[0],
    units: d.units,
    actualCost: d.actualCost,
  })).sort((a, b) => b.units - a.units).slice(0, 8);

  // Recon est vs actual per user doesn't apply here — show unit counts
  const totalCreators = Object.keys(byUser).length;
  const avgUnitsPerPerson = totalCreators ? Math.round(units.length / totalCreators) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Team Members Active" value={totalCreators} icon={Users} />
        <KPICard label="Total Units Processed" value={units.length} icon={Package} color="text-blue-600" bg="bg-blue-50" />
        <KPICard label="Avg Units / Person" value={avgUnitsPerPerson} icon={TrendingUp} color="text-green-600" bg="bg-green-50" />
        <KPICard label="Units w/ Recon" value={units.filter(u => u.actual_recon_cost > 0).length} icon={ClipboardCheck} color="text-amber-600" bg="bg-amber-50" />
      </div>

      {teamData.length > 0 ? (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Units Processed by Team Member</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={teamData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
              <Tooltip />
              <Bar dataKey="units" fill="#0D2137" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 text-center">
          <p className="text-sm text-[#94A3B8]">No team activity data available yet.</p>
        </div>
      )}
    </div>
  );
}

// ── Tab 6: Inspection Analytics ───────────────────────────────────────────────
function InspectionTab({ units }) {
  const withInspection = units.filter(u => u.milestone_inspection_complete);
  const totalInspections = withInspection.length;

  // Milestone completion rates
  const milestones = [
    { key: "milestone_received", label: "Received" },
    { key: "milestone_inspection_complete", label: "Inspection" },
    { key: "milestone_recon_complete", label: "Recon" },
    { key: "milestone_cleaned_detailed", label: "Cleaned" },
    { key: "milestone_photos_complete", label: "Photos" },
    { key: "milestone_listings_active", label: "Listed" },
    { key: "milestone_title_mso_verified", label: "Title" },
    { key: "milestone_retail_ready", label: "Retail Ready" },
  ];
  const milestoneData = milestones.map(m => ({
    name: m.label,
    pct: units.length ? Math.round((units.filter(u => u[m.key]).length / units.length) * 100) : 0,
    count: units.filter(u => u[m.key]).length,
  }));

  // Condition breakdown
  const byCondition = {};
  units.forEach(u => { const k = u.condition || "Unknown"; byCondition[k] = (byCondition[k] || 0) + 1; });
  const conditionData = Object.entries(byCondition).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Inspections Complete" value={totalInspections} icon={ClipboardCheck} />
        <KPICard label="Inspection Rate" value={`${units.length ? Math.round((totalInspections / units.length) * 100) : 0}%`} icon={TrendingUp} color="text-green-600" bg="bg-green-50" />
        <KPICard label="Retail Ready" value={units.filter(u => u.milestone_retail_ready).length} icon={Package} color="text-blue-600" bg="bg-blue-50" />
        <KPICard label="Photos Complete" value={units.filter(u => u.milestone_photos_complete).length} icon={ClipboardCheck} color="text-amber-600" bg="bg-amber-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Milestone Completion Rate</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={milestoneData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={75} />
              <Tooltip formatter={v => [`${v}%`, "Complete"]} />
              <Bar dataKey="pct" fill="#0D2137" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wide mb-4">Units by Condition</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={conditionData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${Math.round(percent * 100)}%`} labelLine={false}>
                {conditionData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const TABS = [
  { key: "pipeline", label: "Pipeline" },
  { key: "financial", label: "Financial" },
  { key: "inventory", label: "Inventory" },
  { key: "cycle", label: "Cycle Times" },
  { key: "team", label: "Team Performance" },
  { key: "inspection", label: "Inspection Analytics" },
];

export default function Analytics() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("pipeline");
  const [datePreset, setDatePreset] = useState("all");

  useEffect(() => {
    base44.entities.UnitCard.list().then(data => {
      setUnits(data);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => filterByDate(units, datePreset), [units, datePreset]);

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">Reports & Analytics</h1>
          <p className="text-sm text-[#64748B] mt-1">Real-time operational intelligence for Tractor Ranch</p>
        </div>
        {/* Date range */}
        <div className="flex items-center gap-2 flex-wrap">
          <Calendar className="w-4 h-4 text-[#64748B]" />
          {DATE_PRESETS.map(p => (
            <button
              key={p.value}
              onClick={() => setDatePreset(p.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                datePreset === p.value
                  ? "bg-[#0D2137] text-white"
                  : "bg-white border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-[#E2E8F0] mb-6 gap-0">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === t.key
                ? "border-[#0D2137] text-[#0D2137]"
                : "border-transparent text-[#64748B] hover:text-[#334155]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-[#94A3B8] text-sm">Loading data…</div>
      ) : (
        <>
          {activeTab === "pipeline"    && <PipelineTab    units={filtered} />}
          {activeTab === "financial"   && <FinancialTab   units={filtered} />}
          {activeTab === "inventory"   && <InventoryTab   units={filtered} />}
          {activeTab === "cycle"       && <CycleTimesTab  units={filtered} />}
          {activeTab === "team"        && <TeamTab        units={filtered} />}
          {activeTab === "inspection"  && <InspectionTab  units={filtered} />}
        </>
      )}
    </div>
  );
}