import { useState } from "react";
import { CheckCircle, Download, AlertTriangle, FileText, Bell, ExternalLink } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function CheckInCompleteScreen({
  unit,
  pdfDoc,
  hasCritical,
  findingsCount,
  stockNum,
  unitLabel,
  onDone,
}) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = () => {
    if (!pdfDoc) return;
    setDownloading(true);
    pdfDoc.save(`CheckIn_${stockNum}_${new Date().toISOString().split("T")[0]}.pdf`);
    setTimeout(() => setDownloading(false), 1000);
  };

  return (
    <div className="text-center py-6">
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${hasCritical ? "bg-red-100" : "bg-green-100"}`}>
        {hasCritical
          ? <AlertTriangle className="w-8 h-8 text-red-600" />
          : <CheckCircle className="w-8 h-8 text-green-600" />
        }
      </div>

      <h3 className="text-xl font-bold text-[#1E293B] mb-1">Check-In Complete</h3>
      <p className="text-sm text-[#64748B] mb-6">{unitLabel || stockNum}</p>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 text-left">
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-4 h-4 text-[#0D2137]" />
            <span className="text-xs font-bold text-[#0D2137] uppercase tracking-wider">Report</span>
          </div>
          <p className="text-sm text-[#334155]">PDF generated</p>
          <p className="text-xs text-[#94A3B8] mt-0.5">Ready to download</p>
        </div>

        <div className={`border rounded-xl p-4 ${hasCritical ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"}`}>
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className={`w-4 h-4 ${hasCritical ? "text-red-600" : "text-green-600"}`} />
            <span className={`text-xs font-bold uppercase tracking-wider ${hasCritical ? "text-red-700" : "text-green-700"}`}>Quick Wrench</span>
          </div>
          <p className={`text-sm font-semibold ${hasCritical ? "text-red-700" : "text-green-700"}`}>
            {findingsCount} finding{findingsCount !== 1 ? "s" : ""}
          </p>
          <p className={`text-xs mt-0.5 ${hasCritical ? "text-red-500" : "text-green-500"}`}>
            {hasCritical ? "Critical alert email sent" : "All clear"}
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Bell className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">Notified</span>
          </div>
          <p className="text-sm text-blue-700">sean@tractorranch.com</p>
          <p className="text-xs text-blue-400 mt-0.5">Email{hasCritical ? "s" : ""} sent</p>
        </div>
      </div>

      {hasCritical && (
        <div className="mb-5 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-left">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-red-700">Critical findings flagged</p>
            <p className="text-xs text-red-500 mt-0.5">A separate high-priority alert email was sent. Please review this unit before proceeding.</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          onClick={handleDownload}
          disabled={!pdfDoc || downloading}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          {downloading ? "Downloading…" : "Download Report PDF"}
        </button>

        <a
          href={createPageUrl("UnitCard") + `?id=${unit.id}`}
          className="flex items-center justify-center gap-2 px-5 py-2.5 border border-[#E2E8F0] text-[#334155] text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          Open Unit Card
        </a>

        <button
          onClick={onDone}
          className="px-5 py-2.5 border border-[#E2E8F0] text-[#64748B] text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
        >
          Back to Queue
        </button>
      </div>
    </div>
  );
}