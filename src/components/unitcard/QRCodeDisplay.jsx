import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import QRCode from "qrcode";
import { QrCode, Printer, Maximize2, X } from "lucide-react";
import PrintLabelModal from "./PrintLabelModal";

function buildQrCodeId(unit) {
  const base = unit.stock_number || unit.internal_unit_id || unit.id || "UNKNOWN";
  return `TR-${base}`;
}

function buildQrUrl(unitId) {
  return `${window.location.origin}/UnitCard?id=${unitId}`;
}

export default function QRCodeDisplay({ unitId, form, onQrGenerated, classes = [] }) {
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [scanCount, setScanCount] = useState(0);
  const [lastScan, setLastScan] = useState(null);
  const [enlarged, setEnlarged] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Generate QR code image whenever unitId changes (encode the real DB id in the QR)
  useEffect(() => {
    if (!unitId) return;
    const url = buildQrUrl(unitId);
    QRCode.toDataURL(url, {
      errorCorrectionLevel: "H",
      width: 300,
      margin: 2,
      color: { dark: "#0D2137", light: "#ffffff" },
    }).then(setQrDataUrl);
  }, [unitId]);

  // Load scan stats
  useEffect(() => {
    if (!unitId) return;
    base44.entities.ScanLog.filter({ unit_card_id: unitId }, "-scanned_at").then(logs => {
      setScanCount(logs.length);
      if (logs.length > 0) setLastScan(logs[0]);
    });
  }, [unitId]);

  // Stock number is now immutable — no change warning needed

  // Auto-generate qr_code_id if not set (new unit just saved)
  useEffect(() => {
    if (!unitId || form.qr_code_id) return;
    const newId = buildQrCodeId(form);
    const now = new Date().toISOString();
    base44.entities.UnitCard.update(unitId, {
      qr_code_id: newId,
      qr_generated_date: now,
    }).then(() => {
      if (onQrGenerated) onQrGenerated({ qr_code_id: newId, qr_generated_date: now });
    });
  }, [unitId, form.qr_code_id]);

  if (!unitId) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 p-4 border border-dashed border-gray-200 rounded bg-gray-50 min-w-[130px]">
        <QrCode className="w-8 h-8 text-gray-300" />
        <p className="text-xs text-gray-400 text-center">QR generated after first save</p>
      </div>
    );
  }

  const qrId = form.qr_code_id;

  return (
    <>
      <div className="flex flex-col items-center gap-1.5 min-w-[130px]">
        {/* QR Image */}
        <div
          className="border border-gray-200 rounded p-1 bg-white cursor-pointer hover:shadow-md transition-shadow relative group"
          onClick={() => qrDataUrl && setEnlarged(true)}
          title="Click to enlarge"
        >
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="QR Code" className="w-[120px] h-[120px]" />
          ) : (
            <div className="w-[120px] h-[120px] flex items-center justify-center">
              <QrCode className="w-10 h-10 text-gray-300 animate-pulse" />
            </div>
          )}
          {qrDataUrl && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10 rounded">
              <Maximize2 className="w-4 h-4 text-white drop-shadow" />
            </div>
          )}
        </div>

        {/* QR ID */}
        {qrId && (
          <span className="font-mono text-xs text-gray-700 font-semibold tracking-wider">{qrId}</span>
        )}

        {/* Scan stats */}
        <div className="text-center">
          <div className="text-xs text-gray-500">
            Scan count: <span className="font-semibold text-gray-800">{scanCount}</span>
          </div>
          {lastScan && (
            <div className="text-xs text-gray-400 leading-tight">
              Last: {new Date(lastScan.scanned_at).toLocaleDateString()}<br />
              by {lastScan.scanned_by?.split("@")[0] || "unknown"}
            </div>
          )}
        </div>

        {/* Sticker status */}
        {qrId && (
          <div className="text-xs text-center">
            {form.qr_sticker_printed
              ? <span className="text-green-600 font-medium">✓ Sticker Printed</span>
              : <span className="text-orange-500 font-medium">⚠ Sticker Not Printed</span>
            }
          </div>
        )}

        {/* Print Label button */}
        {qrId && (
          <button
            className="flex items-center gap-1 px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50 text-gray-600 transition-colors"
            onClick={() => setShowPrintModal(true)}
          >
            <Printer className="w-3 h-3" /> Print Label
          </button>
        )}
      </div>

      {/* Print label modal */}
      {showPrintModal && (
        <PrintLabelModal
          unit={{ ...form, id: unitId }}
          className={classes.find(c => c.id === form.equipment_class_id)?.name || ""}
          onClose={() => setShowPrintModal(false)}
          onPrinted={() => {
            setShowPrintModal(false);
            if (onQrGenerated) onQrGenerated({
              qr_sticker_printed: true,
              qr_sticker_printed_date: new Date().toISOString(),
            });
          }}
        />
      )}

      {/* Enlarged modal */}
      {enlarged && qrDataUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setEnlarged(false)}
        >
          <div className="bg-white rounded-xl p-6 shadow-2xl flex flex-col items-center gap-3 max-w-xs w-full mx-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between w-full">
              <span className="font-mono font-bold text-gray-800">{qrId}</span>
              <button onClick={() => setEnlarged(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <img src={qrDataUrl} alt="QR Code" className="w-64 h-64" />
            <p className="text-xs text-gray-500 text-center break-all">{unitId ? buildQrUrl(unitId) : "—"}</p>
            <div className="text-xs text-gray-400">Scan count: {scanCount}</div>
          </div>
        </div>
      )}
    </>
  );
}