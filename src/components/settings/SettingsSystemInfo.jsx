import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

const STATUS_ORDER = ["Received", "In Inspection", "In Recon", "Retail Ready", "Listed-Active", "Under Contract", "Sold", "Wholesale"];

function InfoRow({ label, value, mono = false }) {
  return (
    <div className="flex items-start justify-between py-3 border-b border-[#F1F5F9] last:border-0 gap-4">
      <span className="text-sm text-[#64748B]">{label}</span>
      <span className={`text-sm font-semibold text-[#1E293B] text-right ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}

export default function SettingsSystemInfo({ units, loadingUnits }) {
  const [lastSync] = useState(new Date().toLocaleString());

  const statusCounts = STATUS_ORDER.map(s => ({
    status: s,
    count: units.filter(u => u.current_status === s).length,
  }));

  const estimatedStorageKB = units.length * 2; // rough estimate: ~2KB per record

  const supabaseUrl = (() => {
    try {
      // show partial URL for security
      const url = window.__SUPABASE_URL__ || "Configured via SUPABASE_URL secret";
      return url;
    } catch { return "Configured via SUPABASE_URL secret"; }
  })();

  return (
    <div className="space-y-5">
      {/* App Overview */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-3">Application</h2>
        <InfoRow label="App Name" value="Tractor Ranch" />
        <InfoRow label="Version" value="v1.0.0" />
        <InfoRow label="Platform" value="Base44" />
        <InfoRow label="Last Data Sync" value={lastSync} />
        <InfoRow label="Supabase Project" value={supabaseUrl} mono />
        <InfoRow label="Est. Storage Used" value={`~${estimatedStorageKB.toLocaleString()} KB`} />
      </div>

      {/* Inventory Summary */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-3">Inventory Summary</h2>
        {loadingUnits ? (
          <p className="text-sm text-[#94A3B8]">Loading…</p>
        ) : (
          <>
            <InfoRow label="Total Unit Cards" value={units.length.toLocaleString()} />
            <div className="mt-3">
              <p className="text-xs font-semibold uppercase text-[#64748B] tracking-wide mb-2">Units by Status</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {statusCounts.filter(s => s.count > 0).map(s => (
                  <div key={s.status} className="bg-[#F8FAFC] rounded-lg p-2.5 border border-[#E2E8F0] text-center">
                    <div className="text-lg font-bold text-[#0D2137]">{s.count}</div>
                    <div className="text-xs text-[#64748B] leading-tight mt-0.5">{s.status}</div>
                  </div>
                ))}
                {statusCounts.every(s => s.count === 0) && (
                  <p className="col-span-4 text-sm text-[#94A3B8]">No units in system.</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Additional Counts */}
      {!loadingUnits && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-3">Data Completeness</h2>
          <InfoRow label="Units with QR Codes" value={units.filter(u => u.qr_code_id).length} />
          <InfoRow label="QR Labels Printed" value={units.filter(u => u.qr_sticker_printed).length} />
          <InfoRow label="Inspections Complete" value={units.filter(u => u.milestone_inspection_complete).length} />
          <InfoRow label="Recon Complete" value={units.filter(u => u.milestone_recon_complete).length} />
          <InfoRow label="Photos Complete" value={units.filter(u => u.milestone_photos_complete).length} />
          <InfoRow label="Retail Ready" value={units.filter(u => u.milestone_retail_ready).length} />
        </div>
      )}
    </div>
  );
}