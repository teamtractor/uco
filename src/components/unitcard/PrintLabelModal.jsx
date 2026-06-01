import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { X, Printer, RefreshCw } from "lucide-react";
import {
  generateQrDataUrl,
  buildLabelHtml,
  buildPrintDocument,
  LABEL_CSS,
  PRINT_THERMAL_CSS,
} from "./QRLabel";

export default function PrintLabelModal({ unit, className, onClose, onPrinted }) {
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [printing, setPrinting] = useState(false);
  const [copies, setCopies] = useState(1);

  useEffect(() => {
    if (unit?.qr_code_id) {
      generateQrDataUrl(unit.qr_code_id).then(setQrDataUrl);
    }
  }, [unit?.qr_code_id]);

  const handlePrint = async (isDuplicate = false) => {
    if (!qrDataUrl) return;
    setPrinting(true);

    const labelHtml = Array(copies)
      .fill(buildLabelHtml(unit, qrDataUrl, className))
      .join("\n");

    const doc = buildPrintDocument(labelHtml, PRINT_THERMAL_CSS);
    const win = window.open("", "_blank");
    win.document.write(doc);
    win.document.close();

    // After a short delay, trigger print
    setTimeout(() => {
      win.focus();
      win.print();
      win.onafterprint = () => win.close();
      // Fallback close for browsers that don't fire onafterprint
      setTimeout(() => { try { win.close(); } catch {} }, 3000);
    }, 400);

    // Mark as printed (unless it's just a duplicate copy)
    if (!isDuplicate) {
      const user = await base44.auth.me().catch(() => null);
      await base44.entities.UnitCard.update(unit.id, {
        qr_sticker_printed: true,
        qr_sticker_printed_date: new Date().toISOString(),
        qr_sticker_printed_by: user?.email || "unknown",
      });
      if (onPrinted) onPrinted();
    }

    setPrinting(false);
  };

  const printedDate = unit?.qr_sticker_printed_date
    ? new Date(unit.qr_sticker_printed_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : null;
  const printedBy = unit?.qr_sticker_printed_by?.split("@")[0] || null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">Print QR Label</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="p-5 flex flex-col items-center gap-4">
          {/* Label Preview */}
          <div>
            <p className="text-xs text-gray-400 text-center mb-2">Label Preview — Brother DK-2212 (62mm × 90mm)</p>
            {qrDataUrl ? (
              <div
                style={{
                  width: "186px",   /* 62mm at 96dpi */
                  height: "270px",  /* 90mm at 96dpi */
                  border: "1px solid #e5e7eb",
                  borderRadius: 4,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  overflow: "hidden",
                  background: "#fff",
                  fontFamily: "Arial, Helvetica, sans-serif",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
                }}
              >
                {/* Top */}
                <div style={{ width: "100%", height: "75px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: 6 }}>
                  <div style={{ fontSize: "10pt", fontWeight: "bold", letterSpacing: "0.08em" }}>TRACTOR RANCH</div>
                  <div style={{ width: "85%", height: 1.5, background: "#000", marginTop: 5 }} />
                </div>
                {/* Middle */}
                <div style={{ width: "100%", height: "138px", display: "flex", alignItems: "center", justifyContent: "center", padding: 4 }}>
                  <img src={qrDataUrl} alt="QR" style={{ width: "126px", height: "126px", display: "block", imageRendering: "crisp-edges" }} />
                </div>
                {/* Bottom */}
                <div style={{ width: "100%", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 4px 6px", gap: 1 }}>
                  <div style={{ fontSize: "11pt", fontWeight: "bold", letterSpacing: "0.04em", textAlign: "center" }}>
                    {unit.stock_number ? `STK# ${unit.stock_number}` : unit.qr_code_id}
                  </div>
                  <div style={{ fontSize: "7pt", textAlign: "center" }}>
                    {[unit.year, unit.make, unit.model].filter(Boolean).join(" ").toUpperCase() || "—"}
                  </div>
                  {className && (
                    <div style={{ fontSize: "6pt", textAlign: "center", color: "#555" }}>{className}</div>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ width: "186px", height: "270px" }} className="flex items-center justify-center bg-gray-50 border rounded">
                <RefreshCw className="w-6 h-6 text-gray-300 animate-spin" />
              </div>
            )}
          </div>

          {/* Previously printed info */}
          {unit?.qr_sticker_printed && printedDate && (
            <div className="text-xs text-center text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2 w-full">
              ✓ Label printed: <strong>{printedDate}</strong>{printedBy ? ` by ${printedBy}` : ""}
            </div>
          )}

          {/* Copies selector */}
          <div className="flex items-center gap-3 w-full justify-center">
            <span className="text-xs text-gray-500">Copies:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCopies(c => Math.max(1, c - 1))}
                className="w-7 h-7 rounded border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-100 flex items-center justify-center"
              >−</button>
              <span className="text-sm font-semibold w-6 text-center">{copies}</span>
              <button
                onClick={() => setCopies(c => Math.min(10, c + 1))}
                className="w-7 h-7 rounded border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-100 flex items-center justify-center"
              >+</button>
            </div>
          </div>

          {/* Print buttons */}
          <div className="flex gap-2 w-full">
            {unit?.qr_sticker_printed ? (
              <>
                <button
                  onClick={() => handlePrint(false)}
                  disabled={printing || !qrDataUrl}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  <Printer className="w-4 h-4" /> Reprint Label
                </button>
                <button
                  onClick={() => handlePrint(true)}
                  disabled={printing || !qrDataUrl}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-50"
                  style={{ backgroundColor: "#0D2137" }}
                >
                  <Printer className="w-4 h-4" /> Print Duplicate
                </button>
              </>
            ) : (
              <button
                onClick={() => handlePrint(false)}
                disabled={printing || !qrDataUrl}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-50"
                style={{ backgroundColor: "#C0392B" }}
              >
                <Printer className="w-4 h-4" /> {printing ? "Opening Print..." : "Print Label"}
              </button>
            )}
          </div>

          <p className="text-xs text-gray-400 text-center">
            Optimized for Brother QL-820NWB with DK-2212 (62mm continuous roll)
          </p>
        </div>
      </div>
    </div>
  );
}