import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { differenceInDays, parseISO } from "date-fns";
import { X, Printer, Mail, Save, CheckCircle, AlertTriangle, Search } from "lucide-react";

function formatDuration(start, end) {
  if (!start || !end) return "—";
  const mins = Math.round((new Date(end) - new Date(start)) / 60000);
  if (mins < 60) return `${mins} minute${mins !== 1 ? "s" : ""}`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${h}h ${m}m`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

export default function LotWalkSummary({ session, units, onClose }) {
  const [emailSent, setEmailSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [missingFilter, setMissingFilter] = useState("");

  const unitMap = {};
  units.forEach(u => { unitMap[u.id] = u; });

  const missingIds = session.missing_unit_ids || [];
  const flaggedIds = session.flagged_unit_ids || [];
  const scannedIds = session.scanned_unit_ids || [];

  const missingUnits = missingIds.map(id => unitMap[id]).filter(Boolean);
  const filteredMissing = missingFilter
    ? missingUnits.filter(u =>
        `${u.year} ${u.make} ${u.model} ${u.stock_number} ${u.qr_code_id}`.toLowerCase().includes(missingFilter.toLowerCase())
      )
    : missingUnits;

  const handlePrint = () => {
    const w = window.open("", "_blank");
    w.document.write(buildReportHTML());
    w.document.close();
    w.print();
  };

  const handleEmail = async () => {
    setSending(true);
    try {
      const user = await base44.auth.me();
      const htmlBody = buildReportHTML(true);
      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject: `Lot Walk Report — ${session.area_zone} — ${formatDate(session.start_time)}`,
        body: htmlBody,
      });
      setEmailSent(true);
    } catch (e) {
      alert("Email failed: " + e.message);
    }
    setSending(false);
  };

  const buildReportHTML = (forEmail = false) => {
    const missingRows = missingUnits.map(u => {
      const days = u.acquisition_date ? differenceInDays(new Date(), parseISO(u.acquisition_date)) : null;
      return `<tr>
        <td style="padding:6px 8px;font-family:monospace;color:#c0392b">${u.qr_code_id || "—"}</td>
        <td style="padding:6px 8px">${u.year || ""} ${u.make || ""} ${u.model || ""}</td>
        <td style="padding:6px 8px">${u.current_status || "—"}</td>
        <td style="padding:6px 8px">${u.location_lot_bay || "—"}</td>
        ${days !== null ? `<td style="padding:6px 8px">${days}d in stock</td>` : "<td></td>"}
      </tr>`;
    }).join("");

    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Lot Walk Report</title>
    <style>body{font-family:sans-serif;font-size:13px;color:#1a1a1a;max-width:800px;margin:0 auto;padding:20px}
    h1{font-size:18px;margin:0 0 4px}h2{font-size:14px;font-weight:600;margin:16px 0 8px;border-bottom:1px solid #ddd;padding-bottom:4px}
    table{width:100%;border-collapse:collapse}th{background:#0D2137;color:white;padding:6px 8px;text-align:left;font-size:11px}
    td{border-bottom:1px solid #eee}tr:hover td{background:#f9f9f9}
    .stat{display:inline-block;padding:8px 16px;border:1px solid #ddd;border-radius:8px;margin:4px;min-width:100px;text-align:center}
    .stat-val{font-size:22px;font-weight:700}.stat-lbl{font-size:11px;color:#666}</style></head><body>
    <h1>LOT WALK REPORT</h1>
    <p style="color:#666;font-size:12px">${formatDate(session.start_time)}</p>
    <p><strong>Walker:</strong> ${session.walker_name || session.walker} &nbsp;|&nbsp; 
    <strong>Area:</strong> ${session.area_zone} &nbsp;|&nbsp;
    <strong>Duration:</strong> ${formatDuration(session.start_time, session.end_time)}</p>
    ${session.session_notes ? `<p><em>Notes: ${session.session_notes}</em></p>` : ""}
    <hr/>
    <div>
      <div class="stat"><div class="stat-val">${session.total_scanned || 0}</div><div class="stat-lbl">Scanned</div></div>
      <div class="stat"><div class="stat-val" style="color:#16a34a">${session.total_matched || 0}</div><div class="stat-lbl">Matched</div></div>
      <div class="stat"><div class="stat-val" style="color:#ea580c">${session.total_flagged || 0}</div><div class="stat-lbl">Flagged</div></div>
      <div class="stat"><div class="stat-val" style="color:#2563eb">${session.total_location_updated || 0}</div><div class="stat-lbl">Loc. Updated</div></div>
      <div class="stat"><div class="stat-val" style="color:#c0392b">${missingUnits.length}</div><div class="stat-lbl">Not Found</div></div>
      <div class="stat"><div class="stat-val" style="color:#eab308">${session.total_unknown || 0}</div><div class="stat-lbl">Unknown QR</div></div>
    </div>
    ${missingUnits.length > 0 ? `
    <h2>NOT FOUND ON LOT (${missingUnits.length})</h2>
    <table><thead><tr><th>QR ID</th><th>Unit</th><th>Status</th><th>Last Known Location</th><th>Days in Stock</th></tr></thead>
    <tbody>${missingRows}</tbody></table>` : "<p style='color:green;font-weight:bold'>✓ All units accounted for!</p>"}
    </body></html>`;
  };

  return (
    <div className="min-h-screen bg-gray-900 overflow-y-auto pb-8">
      {/* Header */}
      <div className="bg-gray-800 px-4 py-5 border-b border-gray-700">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-1">
            <h1 className="text-white text-xl font-bold">Lot Walk Complete</h1>
            <button onClick={onClose} className="text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-gray-400 text-xs">
            {session.walker_name || session.walker} · {session.area_zone} · {formatDuration(session.start_time, session.end_time)}
          </p>
          <p className="text-gray-500 text-xs">{formatDate(session.start_time)}</p>
        </div>
      </div>

      <div className="px-4 pt-4 max-w-lg mx-auto">
        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: "Scanned", value: session.total_scanned || 0, color: "text-white" },
            { label: "Matched", value: session.total_matched || 0, color: "text-green-400" },
            { label: "Flagged", value: session.total_flagged || 0, color: "text-orange-400" },
            { label: "Loc Updated", value: session.total_location_updated || 0, color: "text-blue-400" },
            { label: "Unknown QR", value: session.total_unknown || 0, color: "text-yellow-400" },
            { label: "Not Found", value: missingUnits.length, color: "text-red-400" },
          ].map(s => (
            <div key={s.label} className="bg-gray-800 rounded-xl px-3 py-3 text-center">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Not found on lot — the critical section */}
        <div className="bg-gray-800 rounded-2xl overflow-hidden mb-4">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <h2 className="text-white font-semibold text-sm">Not Found on Lot</h2>
              <span className="bg-red-600 text-white text-xs px-1.5 py-0.5 rounded-full font-bold">{missingUnits.length}</span>
            </div>
          </div>

          {missingUnits.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <p className="text-green-300 text-sm font-semibold">All units accounted for!</p>
            </div>
          ) : (
            <>
              <div className="px-4 py-2 border-b border-gray-700">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                  <input
                    type="text"
                    value={missingFilter}
                    onChange={e => setMissingFilter(e.target.value)}
                    placeholder="Filter missing units..."
                    className="w-full bg-gray-700 text-white text-xs rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-red-500 placeholder-gray-500"
                  />
                </div>
              </div>
              <div className="divide-y divide-gray-700 max-h-80 overflow-y-auto">
                {filteredMissing.map(u => {
                  const days = u.acquisition_date ? differenceInDays(new Date(), parseISO(u.acquisition_date)) : null;
                  return (
                    <div key={u.id} className="px-4 py-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-orange-400 font-mono text-xs font-semibold">{u.qr_code_id || "—"}</span>
                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                              u.current_status === "Retail Ready" ? "bg-green-800 text-green-300" :
                              u.current_status === "Listed-Active" ? "bg-blue-800 text-blue-300" :
                              "bg-gray-700 text-gray-300"
                            }`}>{u.current_status}</span>
                          </div>
                          <div className="text-white text-sm font-medium">{u.year} {u.make} {u.model}</div>
                          <div className="text-gray-400 text-xs mt-0.5">
                            Last known: {u.location_lot_bay || "Unknown"}
                            {days !== null && <span className="ml-2 text-gray-500">· {days}d in stock</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-700 text-gray-200 text-sm font-semibold active:scale-95"
          >
            <Printer className="w-4 h-4" /> Print Report
          </button>
          <button
            onClick={handleEmail}
            disabled={sending || emailSent}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-700 text-gray-200 text-sm font-semibold active:scale-95 disabled:opacity-60"
          >
            {emailSent
              ? <><CheckCircle className="w-4 h-4 text-green-400" /> Sent!</>
              : <><Mail className="w-4 h-4" /> {sending ? "Sending..." : "Email Report"}</>
            }
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full py-4 rounded-2xl font-bold text-base text-white active:scale-95"
          style={{ backgroundColor: '#C0392B' }}
        >
          Done — Return to Dashboard
        </button>
      </div>
    </div>
  );
}