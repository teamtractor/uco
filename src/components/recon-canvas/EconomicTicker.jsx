const LABOR_RATE = 65;

function fmt$(n) {
  if (n == null || n === "" || n === 0) return "—";
  return `$${Number(n).toLocaleString()}`;
}

function Tile({ label, value, color }) {
  return (
    <div className="flex flex-col items-center min-w-[80px] shrink-0">
      <div className={`text-sm font-bold font-mono ${color || "text-white"}`}>{value}</div>
      <div className="text-[10px] text-gray-400 uppercase tracking-wide mt-0.5 text-center whitespace-nowrap">{label}</div>
    </div>
  );
}

export default function EconomicTicker({ workplan, laborEntries }) {
  const approvedBudget = parseFloat(workplan?.approved_cost) || parseFloat(workplan?.est_total_cost) || 0;

  const laborCost = (laborEntries || []).reduce(
    (s, e) => s + (parseFloat(e.hours) || 0) * (parseFloat(e.internal_rate) || LABOR_RATE), 0
  );
  const partsActual = (workplan?.line_items || []).reduce(
    (s, i) => s + (parseFloat(i.parts_actual) || 0), 0
  );
  const outsourceActual = (workplan?.line_items || []).reduce(
    (s, i) => s + (parseFloat(i.outsource_actual) || 0), 0
  );
  const actualSpend = laborCost + partsActual + outsourceActual;
  const variance = approvedBudget > 0 ? actualSpend - approvedBudget : null;
  const variancePct = approvedBudget > 0 && variance != null ? (variance / approvedBudget) * 100 : null;

  const daysOpen = workplan?.created_date
    ? Math.floor((Date.now() - new Date(workplan.created_date)) / 86400000)
    : null;

  function varianceColor(pct) {
    if (pct == null) return "text-gray-300";
    const p = Math.abs(pct);
    if (p <= 10) return "text-green-400";
    if (p <= 20) return "text-yellow-300";
    if (p <= 30) return "text-orange-400";
    return "text-red-400";
  }

  return (
    <div className="sticky top-14 md:top-16 z-30 bg-[#0D2137] border-b border-[#1B3A5C] shadow">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 shrink-0 mr-2">Economics</span>
        <div className="flex items-center gap-5 divide-x divide-[#1B3A5C]">
          <Tile label="Approved Budget" value={fmt$(approvedBudget || null)} />
          <div className="pl-5">
            <Tile label="Actual Spend" value={fmt$(actualSpend || null)} />
          </div>
          <div className="pl-5">
            <Tile
              label="Variance $"
              value={variance != null ? fmt$(variance) : "—"}
              color={varianceColor(variancePct)}
            />
          </div>
          <div className="pl-5">
            <Tile
              label="Variance %"
              value={variancePct != null ? `${variancePct.toFixed(1)}%` : "—"}
              color={varianceColor(variancePct)}
            />
          </div>
          <div className="pl-5">
            <Tile label="Days Open" value={daysOpen != null ? `${daysOpen}d` : "—"} />
          </div>
        </div>
      </div>
    </div>
  );
}