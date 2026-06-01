import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { AlertCircle, LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";

// This page handles /unit/TR-[identifier] QR scan routes
// The Layout.js passes the qr identifier via URL param ?qr=TR-xxx

export default function UnitScan() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const qrCodeId = params.get("qr"); // e.g. "TR-24-0147"

  const [status, setStatus] = useState("loading"); // loading | found | notfound | invalid

  useEffect(() => {
    if (!qrCodeId) {
      setStatus("invalid");
      return;
    }

    // Check auth first
    base44.auth.isAuthenticated().then(async (authed) => {
      if (!authed) {
        // Redirect to login, come back here after
        const returnUrl = window.location.href;
        base44.auth.redirectToLogin(returnUrl);
        return;
      }

      // Look up the unit by qr_code_id
      const units = await base44.entities.UnitCard.filter({ qr_code_id: qrCodeId });
      if (!units || units.length === 0) {
        setStatus("notfound");
        return;
      }

      const unit = units[0];

      // Log the scan immediately (fire and forget)
      base44.auth.me().then(user => {
        base44.entities.ScanLog.create({
          unit_card_id: unit.id,
          scanned_by: user?.email || "unknown",
          scanned_at: new Date().toISOString(),
          scan_type: "Quick View",
          scan_source: "Mobile Camera",
          device_info: navigator.userAgent,
        }).catch(() => {}); // don't block on failure
      }).catch(() => {});

      // Redirect to unit card with scan flag
      navigate(createPageUrl("UnitCard") + `?id=${unit.id}&from_scan=1`);
    });
  }, [qrCodeId]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Looking up unit...</p>
        </div>
      </div>
    );
  }

  if (status === "invalid") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
        <div className="max-w-sm w-full bg-white border border-orange-200 rounded-xl p-8 flex flex-col items-center gap-4 shadow-sm">
          <AlertCircle className="w-12 h-12 text-orange-400" />
          <h1 className="text-lg font-bold text-gray-800 text-center">Invalid QR Code</h1>
          <p className="text-sm text-gray-500 text-center">This QR code is not a Tractor Ranch unit code.</p>
          <Link to={createPageUrl("Dashboard")} className="mt-2 flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold text-white" style={{ backgroundColor: '#0D2137' }}>
            <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
        <div className="max-w-sm w-full bg-white border border-red-200 rounded-xl p-8 flex flex-col items-center gap-4 shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <h1 className="text-lg font-bold text-gray-800 text-center">Unit Not Found</h1>
          <p className="text-sm text-gray-500 text-center">
            This QR code may have been reassigned or the unit may have been removed from inventory.
          </p>
          <p className="text-xs text-gray-400 font-mono">{qrCodeId}</p>
          <Link to={createPageUrl("Dashboard")} className="mt-2 flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold text-white" style={{ backgroundColor: '#0D2137' }}>
            <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return null;
}