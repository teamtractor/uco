import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronDown } from "lucide-react";

export default function InventoryByClass({ units, classes }) {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  const classMap = useMemo(() => {
    const map = {};
    classes.forEach(c => { map[c.id] = c.name; });
    return map;
  }, [classes]);

  const classSummary = useMemo(() => {
    const summary = {};
    units.forEach(u => {
      const classId = u.equipment_class_id || "__none__";
      if (!summary[classId]) {
        summary[classId] = {
          className: classMap[classId] || "Unclassified",
          active: 0,
          received: 0,
          inRecon: 0,
          listed: 0,
          total: 0,
        };
      }
      summary[classId].total++;
      if (u.current_status !== "Sold" && u.current_status !== "Wholesale") summary[classId].active++;
      if (u.current_status === "Received") summary[classId].received++;
      if (u.current_status === "In Recon") summary[classId].inRecon++;
      if (u.current_status === "Listed-Active") summary[classId].listed++;
    });

    return Object.entries(summary)
      .sort((a, b) => b[1].total - a[1].total)
      .map(([classId, data]) => ({ classId, ...data }));
  }, [units, classMap]);

  const totals = useMemo(() => {
    return {
      active: classSummary.reduce((sum, c) => sum + c.active, 0),
      received: classSummary.reduce((sum, c) => sum + c.received, 0),
      inRecon: classSummary.reduce((sum, c) => sum + c.inRecon, 0),
      listed: classSummary.reduce((sum, c) => sum + c.listed, 0),
      total: units.length,
    };
  }, [classSummary, units]);

  if (!expanded && classSummary.length === 0) return null;

  return (
    <div className="rounded-lg bg-white shadow overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-200"
      >
        <h2 className="font-bold text-gray-900">Inventory by Equipment Class</h2>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead style={{ backgroundColor: "#f3f4f6" }}>
              <tr>
                <th className="px-4 py-2 text-left font-bold text-gray-900">Equipment Class</th>
                <th className="px-4 py-2 text-right font-bold text-gray-900">Active</th>
                <th className="px-4 py-2 text-right font-bold text-gray-900">Received</th>
                <th className="px-4 py-2 text-right font-bold text-gray-900">Recon</th>
                <th className="px-4 py-2 text-right font-bold text-gray-900">Listed</th>
                <th className="px-4 py-2 text-right font-bold text-gray-900">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {classSummary.map(row => (
                <tr key={row.classId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-2">
                    <button
                      onClick={() => navigate(createPageUrl("Dashboard") + `?class=${row.classId}`)}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      {row.className}
                    </button>
                  </td>
                  <td className="px-4 py-2 text-right text-gray-700">{row.active}</td>
                  <td className="px-4 py-2 text-right text-gray-700">{row.received}</td>
                  <td className="px-4 py-2 text-right text-gray-700">{row.inRecon}</td>
                  <td className="px-4 py-2 text-right text-gray-700">{row.listed}</td>
                  <td className="px-4 py-2 text-right font-semibold text-gray-900">{row.total}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-gray-300 bg-gray-50 font-bold">
                <td className="px-4 py-2">TOTALS</td>
                <td className="px-4 py-2 text-right">{totals.active}</td>
                <td className="px-4 py-2 text-right">{totals.received}</td>
                <td className="px-4 py-2 text-right">{totals.inRecon}</td>
                <td className="px-4 py-2 text-right">{totals.listed}</td>
                <td className="px-4 py-2 text-right">{totals.total}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}