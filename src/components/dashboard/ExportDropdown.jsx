import { useState, useRef, useEffect } from "react";
import { Download, FileText, FileSpreadsheet } from "lucide-react";
import { exportCSV, exportXLSX } from "./ExportUtils";

export default function ExportDropdown({ units, categoryMap, typeMap, filterStatus, filterCategory, filterType, filterMissingPhotos }) {
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtersActive = filterStatus !== "All" || (filterCategory && filterCategory !== "All") || (filterType && filterType !== "All") || filterMissingPhotos;
  const filterParts = [];
  if (filterStatus !== "All") filterParts.push(`Status: ${filterStatus}`);
  if (filterCategory && filterCategory !== "All") filterParts.push(`Category filter active`);
  if (filterType && filterType !== "All") filterParts.push(`Type filter active`);
  if (filterMissingPhotos) filterParts.push("Missing Photos Only");
  const filterDesc = filterParts.join(", ");

  const handle = async (type) => {
    setOpen(false);
    setExporting(true);
    try {
      if (type === "csv") exportCSV(units, categoryMap, typeMap, filtersActive);
      else await exportXLSX(units, categoryMap, typeMap, filtersActive, filterDesc);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Export failed. Please try again.");
    }
    setExporting(false);
  };

  return (
    <div className="relative" ref={ref} style={{ overflow: 'visible' }}>
      <button
        onClick={() => setOpen(o => !o)}
        disabled={exporting}
        className="flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold text-gray-700 border border-gray-300 bg-white hover:bg-gray-50 transition-colors disabled:opacity-60"
      >
        <Download className="w-4 h-4" />
        {exporting ? "Exporting..." : "Export"}
        <svg className="w-3 h-3 ml-0.5 text-gray-400" fill="none" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 w-52 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1">
          <button
            onClick={() => handle("csv")}
            className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <FileText className="w-4 h-4 text-gray-400" />
            Export as CSV
          </button>
          <button
            onClick={() => handle("xlsx")}
            className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-green-600" />
            Export as Excel (.xlsx)
          </button>
        </div>
      )}
    </div>
  );
}