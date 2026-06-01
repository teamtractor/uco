import { Tag } from "lucide-react";

export default function QRLabelManagement() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[#1E293B] mb-2">QR Label Management</h1>
        <p className="text-sm text-[#64748B]">Print QR stickers, track which units have labels, batch print for new arrivals.</p>
      </div>

      <div className="bg-white rounded-lg border border-[#E2E8F0] p-8 text-center">
        <div className="w-16 h-16 bg-[#EFF6FF] rounded-full flex items-center justify-center mx-auto mb-4">
          <Tag className="w-8 h-8 text-[#0D2137]" />
        </div>
        <div className="inline-block px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full mb-4">
          Coming Soon
        </div>
        <h2 className="text-lg font-semibold text-[#1E293B] mb-2">QR Label Management</h2>
        <p className="text-sm text-[#64748B] max-w-md mx-auto">
          Manage QR code stickers for your units. Print labels, track printing status, and batch print for new arrivals.
        </p>
      </div>
    </div>
  );
}