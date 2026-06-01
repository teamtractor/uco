import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Tag, Printer, Check, SkipForward } from "lucide-react";
import { generateQrDataUrl, buildLabelHtml, buildPrintDocument, PRINT_THERMAL_CSS } from "../unitcard/QRLabel";

// Smaller parts-tag CSS: 1.1" x 1.1" thermal
const PRINT_PARTS_TAG_CSS = `
  @page { size: 28mm 28mm; margin: 0; }
  body { margin: 0; padding: 0; }
  .label-page { width: 28mm; height: 28mm; display: flex; align-items: center; justify-content: center; }
  .label { border: none; width: 28mm; height: 28mm; }
  .top-section { height: 6mm; }
  .brand { font-size: 5pt; }
  .divider { margin-top: 2pt; }
  .middle-section { height: 16mm; }
  .qr-img { width: 14mm; height: 14mm; }
  .bottom-section { height: 6mm; }
  .stock-number { font-size: 5pt; }
  .unit-name { display: none; }
`;

export default function Step2QRCode({ unit, qrPrinted, onQrPrinted, skipped, onSkip }) {
  const [printing, setPrinting] = useState(false);

  const doPrint = async (cssOverride, label) => {
    if (!unit.qr_code_id && !unit.id) return;
    setPrinting(true);
    const qrUrl = await generateQrDataUrl(unit.id);
    const labelHtml = buildLabelHtml(unit, qrUrl);
    const doc = buildPrintDocument(labelHtml, cssOverride);
    const win = window.open("", "", "width=400,height=500");
    win.document.write(doc);
    win.document.close();
    setTimeout(() => win.print(), 300);
    await base44.entities.UnitCard.update(unit.id, {
      qr_sticker_printed: true,
      qr_sticker_printed_date: new Date().toISOString(),
    });
    onQrPrinted(label);
    setPrinting(false);
  };

  return (
    <div>
      <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-1 flex items-center gap-2">
        <Tag className="w-4 h-4" /> QR Code Label
      </h3>
      <p className="text-xs text-[#64748B] mb-5">Print and apply the QR sticker to the unit now.</p>

      {unit.qr_code_id ? (
        <div className="mb-2 inline-block bg-gray-100 text-[#0D2137] font-mono font-bold px-4 py-2 rounded-lg text-sm border border-[#E2E8F0]">
          {unit.qr_code_id}
        </div>
      ) : (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
          No QR code assigned yet. You can assign one from the Unit Data Card after check-in.
        </div>
      )}

      <div className="flex flex-wrap gap-3 mt-4">
        <button
          onClick={() => doPrint(PRINT_THERMAL_CSS, "equipment")}
          disabled={printing || !unit.qr_code_id}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] transition-colors disabled:opacity-50"
        >
          <Printer className="w-4 h-4" /> Print QR Equipment Label (2.4in)
        </button>
        <button
          onClick={() => doPrint(PRINT_PARTS_TAG_CSS, "parts")}
          disabled={printing || !unit.qr_code_id}
          className="flex items-center gap-2 px-4 py-2.5 border border-[#0D2137] text-[#0D2137] text-sm font-semibold rounded-lg hover:bg-[#EFF6FF] transition-colors disabled:opacity-50"
        >
          <Tag className="w-4 h-4" /> Print QR Parts Tag (1.1in)
        </button>
        <button
          onClick={onSkip}
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-[#64748B] text-sm rounded-lg hover:bg-gray-50 transition-colors"
        >
          <SkipForward className="w-4 h-4" /> Skip
        </button>
      </div>

      {qrPrinted && (
        <div className="mt-4 flex items-center gap-2 text-sm text-green-600 font-medium">
          <Check className="w-4 h-4" /> {qrPrinted === "parts" ? "Parts tag" : "Equipment label"} printed
        </div>
      )}
      {skipped && !qrPrinted && (
        <div className="mt-4 text-sm text-[#94A3B8]">Label printing skipped.</div>
      )}
    </div>
  );
}