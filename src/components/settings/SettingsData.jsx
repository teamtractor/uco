import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle, XCircle, RefreshCw, Download, Upload, AlertTriangle } from "lucide-react";

export default function SettingsData({ units, loadingUnits }) {
  const [connStatus, setConnStatus] = useState(null); // null | "ok" | "error"
  const [connDetails, setConnDetails] = useState(null);
  const [testing, setTesting] = useState(false);
  const [dupes, setDupes] = useState(null);
  const [missingReport, setMissingReport] = useState(null);

  const testConnection = async () => {
    setTesting(true);
    setConnStatus(null);
    try {
      const [modRes, lookupRes] = await Promise.all([
        base44.functions.invoke("getInspectionModules", { equipment_type: "all" }),
        base44.functions.invoke("makeModelLookup", { action: "families" }),
      ]);
      const modulesCount = (modRes?.data || []).length;
      const familiesCount = (lookupRes?.data?.families || []).length;
      setConnDetails({ modulesCount, familiesCount });
      setConnStatus("ok");
    } catch (e) {
      setConnStatus("error");
      setConnDetails({ error: e.message });
    }
    setTesting(false);
  };

  const exportCSV = () => {
    if (!units.length) return;
    const headers = ["stock_number", "make", "model", "year", "current_status", "condition", "source_type", "acquisition_date", "purchase_trade_value", "actual_recon_cost", "target_list_price", "location_lot_bay"];
    const rows = units.map(u => headers.map(h => {
      const v = u[h] ?? "";
      return typeof v === "string" && v.includes(",") ? `"${v}"` : v;
    }).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tractor-ranch-units-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const findDuplicates = () => {
    const seen = {};
    const dupeList = [];
    units.forEach(u => {
      const key = [u.make, u.model, u.year, u.stock_number].filter(Boolean).join("|").toLowerCase();
      if (seen[key]) dupeList.push({ key, units: [seen[key], u] });
      else seen[key] = u;
    });
    setDupes(dupeList);
  };

  const missingDataReport = () => {
    const missing = {
      noStockNumber: units.filter(u => !u.stock_number).length,
      noMake: units.filter(u => !u.make).length,
      noCondition: units.filter(u => !u.condition).length,
      noAcquisitionDate: units.filter(u => !u.acquisition_date).length,
      noQrCode: units.filter(u => !u.qr_code_id).length,
      noPrice: units.filter(u => !u.target_list_price).length,
    };
    setMissingReport(missing);
  };

  return (
    <div className="space-y-5">
      {/* Supabase Connection */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider">Supabase Connection</h2>
          <div className="flex items-center gap-2">
            {connStatus === "ok"    && <><CheckCircle className="w-4 h-4 text-green-500" /><span className="text-xs font-semibold text-green-600">Connected</span></>}
            {connStatus === "error" && <><XCircle className="w-4 h-4 text-red-500" /><span className="text-xs font-semibold text-red-600">Failed</span></>}
            {connStatus === null    && <span className="text-xs text-[#94A3B8]">Not tested</span>}
          </div>
        </div>

        <button onClick={testConnection} disabled={testing}
          className="flex items-center gap-2 px-5 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] disabled:opacity-60 transition-colors mb-4">
          <RefreshCw className={`w-4 h-4 ${testing ? "animate-spin" : ""}`} />
          {testing ? "Testing…" : "Test Connection"}
        </button>

        {connDetails && connStatus === "ok" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: "Inspection Modules", value: connDetails.modulesCount },
              { label: "Equipment Families", value: connDetails.familiesCount },
            ].map(item => (
              <div key={item.label} className="bg-[#F8FAFC] rounded-lg p-3 border border-[#E2E8F0]">
                <div className="text-lg font-bold text-[#0D2137]">{item.value}</div>
                <div className="text-xs text-[#64748B]">{item.label}</div>
              </div>
            ))}
          </div>
        )}
        {connDetails?.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700">{connDetails.error}</div>
        )}
      </div>

      {/* Import / Export */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-4">Import / Export</h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={exportCSV} disabled={loadingUnits || !units.length}
            className="flex items-center gap-2 px-5 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] disabled:opacity-60 transition-colors">
            <Download className="w-4 h-4" />
            Export Units CSV ({units.length} records)
          </button>
          <label className="flex items-center gap-2 px-5 py-2 border border-[#0D2137] text-[#0D2137] text-sm font-semibold rounded-lg hover:bg-[#EFF6FF] cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={() => {}} />
          </label>
        </div>
        <p className="text-xs text-[#94A3B8] mt-3">CSV export includes: Stock #, Make, Model, Year, Status, Condition, Source, Acquisition Date, Costs, List Price, Location.</p>
      </div>

      {/* Data Cleanup */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-4">Data Cleanup Tools</h2>
        <div className="flex flex-wrap gap-3 mb-4">
          <button onClick={findDuplicates} disabled={loadingUnits}
            className="px-4 py-2 border border-[#E2E8F0] text-[#334155] text-sm rounded-lg hover:bg-[#F8FAFC] disabled:opacity-60 transition-colors">
            Find Duplicates
          </button>
          <button onClick={missingDataReport} disabled={loadingUnits}
            className="px-4 py-2 border border-[#E2E8F0] text-[#334155] text-sm rounded-lg hover:bg-[#F8FAFC] disabled:opacity-60 transition-colors">
            Missing Data Report
          </button>
        </div>

        {dupes !== null && (
          <div className="bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] p-4 mb-3">
            <p className="text-sm font-semibold text-[#1E293B] mb-2">Duplicate Check</p>
            {dupes.length === 0
              ? <p className="text-sm text-green-600">✓ No duplicate units found.</p>
              : dupes.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-red-700 py-1 border-b border-red-100">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Possible duplicate: {d.units.map(u => u.stock_number || u.id).join(" / ")}
                  </div>
                ))
            }
          </div>
        )}

        {missingReport !== null && (
          <div className="bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] p-4">
            <p className="text-sm font-semibold text-[#1E293B] mb-3">Missing Data Report</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { label: "No Stock #",        value: missingReport.noStockNumber },
                { label: "No Make",           value: missingReport.noMake },
                { label: "No Condition",      value: missingReport.noCondition },
                { label: "No Acquisition Date", value: missingReport.noAcquisitionDate },
                { label: "No QR Code",        value: missingReport.noQrCode },
                { label: "No List Price",     value: missingReport.noPrice },
              ].map(item => (
                <div key={item.label} className={`rounded p-2.5 border ${item.value > 0 ? "bg-amber-50 border-amber-200" : "bg-green-50 border-green-200"}`}>
                  <div className={`text-base font-bold ${item.value > 0 ? "text-amber-700" : "text-green-700"}`}>{item.value}</div>
                  <div className="text-xs text-[#64748B]">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}