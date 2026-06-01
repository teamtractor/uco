import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { X, Printer, RefreshCw, ChevronDown } from "lucide-react";
import {
  generateQrDataUrl,
  buildLabelHtml,
  buildPrintDocument,
  PRINT_THERMAL_CSS,
  PRINT_AVERY5163_CSS,
  PRINT_AVERY5168_CSS,
} from "../unitcard/QRLabel";

const PRINT_FORMATS = [
  { id: "thermal", label: "Thermal Roll (2\" × 3\")", css: PRINT_THERMAL_CSS },
  { id: "avery5163", label: "Avery 5163 (2\" × 4\", 10/sheet)", css: PRINT_AVERY5163_CSS },
  { id: "avery5168", label: "Avery 5168 (3.5\" × 5\", 4/sheet)", css: PRINT_AVERY5168_CSS },
];

export default function BatchPrintModal({ units, categories, types, selectedIds = [], onClose }) {
  const [mode, setMode] = useState("missing"); // missing | selected | received | category | daterange
  const [filterCategoryId, setFilterCategoryId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [format, setFormat] = useState("thermal");
  const [printing, setPrinting] = useState(false);

  const categoryMap = useMemo(() => {
    const m = {};
    (categories || []).forEach(c => { m[c.id] = c.name; });
    return m;
  }, [categories]);

  const targetUnits = useMemo(() => {
    switch (mode) {
      case "selected":
        return units.filter(u => selectedIds.includes(u.id) && u.qr_code_id);
      case "missing":
        return units.filter(u => !u.qr_sticker_printed && u.qr_code_id);
      case "received":
        return units.filter(u => u.current_status === "Received" && u.qr_code_id);
      case "category":
        return filterCategoryId
          ? units.filter(u => {
              const type = (types || []).find(t => t.id === u.equipment_type_id);
              return type?.category_id === filterCategoryId && u.qr_code_id;
            })
          : [];
      case "daterange":
        return units.filter(u => {
          if (!u.acquisition_date || !u.qr_code_id) return false;
          const d = u.acquisition_date;
          if (dateFrom && d < dateFrom) return false;
          if (dateTo && d > dateTo) return false;
          return true;
        });
      default:
        return [];
    }
  }, [mode, units, selectedIds, filterCategoryId, dateFrom, dateTo, types]);

  const handlePrint = async () => {
    if (!targetUnits.length) return;
    setPrinting(true);

    // Generate all QR data URLs in parallel
    const qrUrls = await Promise.all(
      targetUnits.map(u => generateQrDataUrl(u.qr_code_id))
    );

    const labelsHtml = targetUnits
      .map((u, i) => {
        const type = (types || []).find(t => t.id === u.equipment_type_id);
        const catName = categoryMap[type?.category_id] || "";
        return buildLabelHtml(u, qrUrls[i], catName);
      })
      .join("\n");

    const selectedFormat = PRINT_FORMATS.find(f => f.id === format);
    const doc = buildPrintDocument(labelsHtml, selectedFormat.css);

    const win = window.open("", "_blank");
    win.document.write(doc);
    win.document.close();
    setTimeout(() => {
      win.focus();
      win.print();
      win.onafterprint = () => win.close();
      setTimeout(() => { try { win.close(); } catch {} }, 4000);
    }, 500);

    // Mark all as printed
    const user = await base44.auth.me().catch(() => null);
    const now = new Date().toISOString();
    await Promise.all(
      targetUnits.map(u =>
        base44.entities.UnitCard.update(u.id, {
          qr_sticker_printed: true,
          qr_sticker_printed_date: now,
          qr_sticker_printed_by: user?.email || "unknown",
        })
      )
    );

    setPrinting(false);
    onClose();
  };

  const radioClass = (id) =>
    `flex items-start gap-2 cursor-pointer rounded-lg px-3 py-2.5 border transition-colors ${
      mode === id ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:bg-gray-50"
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">Batch Print QR Labels</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Mode selection */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Print labels for:</p>
            <div className="space-y-1.5">

              <label className={radioClass("missing")}>
                <input type="radio" name="mode" value="missing" checked={mode === "missing"} onChange={() => setMode("missing")} className="mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-800">All units missing stickers</div>
                  <div className="text-xs text-gray-500">Where sticker has not yet been printed</div>
                </div>
              </label>

              <label className={radioClass("received")}>
                <input type="radio" name="mode" value="received" checked={mode === "received"} onChange={() => setMode("received")} className="mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-800">All "Received" units</div>
                  <div className="text-xs text-gray-500">New arrivals in receiving status</div>
                </div>
              </label>

              {selectedIds.length > 0 && (
                <label className={radioClass("selected")}>
                  <input type="radio" name="mode" value="selected" checked={mode === "selected"} onChange={() => setMode("selected")} className="mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-gray-800">Selected units ({selectedIds.length})</div>
                    <div className="text-xs text-gray-500">Units checked on the dashboard table</div>
                  </div>
                </label>
              )}

              <label className={radioClass("category")}>
                <input type="radio" name="mode" value="category" checked={mode === "category"} onChange={() => setMode("category")} className="mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-800 mb-1">Specific equipment category:</div>
                  <select
                    value={filterCategoryId}
                    onChange={e => { setFilterCategoryId(e.target.value); setMode("category"); }}
                    className="w-full text-sm border border-gray-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="">Select category...</option>
                    {(categories || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </label>

              <label className={radioClass("daterange")}>
                <input type="radio" name="mode" value="daterange" checked={mode === "daterange"} onChange={() => setMode("daterange")} className="mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-800 mb-1">Custom date range (received):</div>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={e => { setDateFrom(e.target.value); setMode("daterange"); }}
                      className="flex-1 text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <span className="text-xs text-gray-400 self-center">to</span>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={e => { setDateTo(e.target.value); setMode("daterange"); }}
                      className="flex-1 text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Print format */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Label format / printer type:</p>
            <select
              value={format}
              onChange={e => setFormat(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {PRINT_FORMATS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </div>

          {/* Label count */}
          <div className={`rounded-lg px-4 py-3 text-sm font-semibold text-center ${
            targetUnits.length > 0 ? "bg-green-50 text-green-800 border border-green-200" : "bg-gray-50 text-gray-400 border border-gray-200"
          }`}>
            {targetUnits.length > 0
              ? `${targetUnits.length} label${targetUnits.length !== 1 ? "s" : ""} will be printed`
              : "No units match this selection"}
          </div>

          {/* Note about no QR */}
          {mode === "missing" && units.filter(u => !u.qr_code_id).length > 0 && (
            <p className="text-xs text-orange-600">
              ⚠ {units.filter(u => !u.qr_code_id).length} unit{units.filter(u => !u.qr_code_id).length !== 1 ? "s" : ""} have no QR code assigned yet and will be skipped.
            </p>
          )}

          {/* Buttons */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handlePrint}
              disabled={printing || targetUnits.length === 0}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: "#C0392B" }}
            >
              {printing
                ? <><RefreshCw className="w-4 h-4 animate-spin" /> Generating...</>
                : <><Printer className="w-4 h-4" /> Print {targetUnits.length > 0 ? targetUnits.length : ""} Labels</>
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}