import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { unit, inventoryForm, findings, checks, technicianName, hasCritical, findingsCount } = await req.json();

    const stockNum = unit.stock_number || unit.qr_code_id || "N/A";
    const unitLabel = [inventoryForm.year || unit.year, inventoryForm.make || unit.make, inventoryForm.model || unit.model].filter(Boolean).join(" ") || "Unknown Unit";
    const dateStr = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    // Build findings table rows for email
    const findingRows = Object.entries(findings).map(([key, f]) => {
      const CHECKS_LABELS = {
        engine_oil: "Engine oil — critically low or absent?",
        coolant: "Coolant — critically low or absent?",
        flat_tires: "Flat tires or tracks falling off?",
        hydraulic_leak: "Major hydraulic or oil leak?",
        fuel_leak: "Major fuel leak?",
        structural_damage: "Structural damage / safety risk?",
        battery_hazard: "Battery hazard?",
        other_urgent: "Other urgent condition?",
      };
      const label = CHECKS_LABELS[key] || key;
      return `<tr style="border-bottom:1px solid #e2e8f0;">
        <td style="padding:8px 12px;font-size:13px;color:#334155;">${label}</td>
        <td style="padding:8px 12px;font-size:13px;color:#${f.severity === 'Critical' ? 'dc2626' : f.severity === 'High' ? 'ea580c' : '334155'};">${f.severity || "—"}</td>
        <td style="padding:8px 12px;font-size:13px;color:#334155;">${f.action || "—"}</td>
        <td style="padding:8px 12px;font-size:13px;color:#334155;">${f.parts || "—"}</td>
        <td style="padding:8px 12px;font-size:13px;color:#334155;">${f.time_spent || "—"}</td>
      </tr>`;
    }).join("");

    const criticalFindings = Object.entries(findings).filter(([, f]) => f.severity === "Critical");

    // Standard check-in complete email
    const standardBody = `
<div style="font-family:Inter,system-ui,sans-serif;max-width:620px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
  <div style="background:#0D2137;padding:20px 28px;">
    <div style="color:#fff;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;opacity:0.6;">TRACTOR RANCH</div>
    <div style="color:#fff;font-size:20px;font-weight:700;margin-top:4px;">Check-In Complete</div>
    <div style="color:#94a3b8;font-size:13px;margin-top:2px;">${dateStr}</div>
  </div>
  <div style="padding:24px 28px;">
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
      <tr><td style="padding:6px 0;font-size:12px;color:#64748b;text-transform:uppercase;font-weight:600;width:140px;">Stock #</td><td style="padding:6px 0;font-size:14px;font-weight:700;color:#0D2137;">${stockNum}</td></tr>
      <tr><td style="padding:6px 0;font-size:12px;color:#64748b;text-transform:uppercase;font-weight:600;">Unit</td><td style="padding:6px 0;font-size:14px;color:#334155;">${unitLabel}</td></tr>
      <tr><td style="padding:6px 0;font-size:12px;color:#64748b;text-transform:uppercase;font-weight:600;">Serial #</td><td style="padding:6px 0;font-size:14px;color:#334155;">${inventoryForm.serial || unit.serial_data?.primary_serial || "—"}</td></tr>
      <tr><td style="padding:6px 0;font-size:12px;color:#64748b;text-transform:uppercase;font-weight:600;">Hours</td><td style="padding:6px 0;font-size:14px;color:#334155;">${inventoryForm.hour_meter || unit.hours_mileage || "—"}</td></tr>
      <tr><td style="padding:6px 0;font-size:12px;color:#64748b;text-transform:uppercase;font-weight:600;">Checked In By</td><td style="padding:6px 0;font-size:14px;color:#334155;">${technicianName || user.full_name || "—"}</td></tr>
    </table>

    ${findingRows ? `
    <div style="font-size:14px;font-weight:700;color:#0D2137;margin-bottom:10px;">Quick Wrench Findings (${findingsCount})</div>
    <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:6px;overflow:hidden;margin-bottom:24px;">
      <thead>
        <tr style="background:#f8fafc;">
          <th style="padding:8px 12px;font-size:11px;text-align:left;color:#64748b;text-transform:uppercase;">Item</th>
          <th style="padding:8px 12px;font-size:11px;text-align:left;color:#64748b;text-transform:uppercase;">Severity</th>
          <th style="padding:8px 12px;font-size:11px;text-align:left;color:#64748b;text-transform:uppercase;">Action</th>
          <th style="padding:8px 12px;font-size:11px;text-align:left;color:#64748b;text-transform:uppercase;">Parts/Fluids</th>
          <th style="padding:8px 12px;font-size:11px;text-align:left;color:#64748b;text-transform:uppercase;">Time</th>
        </tr>
      </thead>
      <tbody>${findingRows}</tbody>
    </table>
    ` : `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;padding:12px 16px;color:#16a34a;font-size:14px;margin-bottom:24px;">✓ No Quick Wrench findings — unit passed all checks.</div>`}

    ${hasCritical ? `<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:12px 16px;color:#dc2626;font-size:14px;margin-bottom:16px;font-weight:600;">⚠ Critical findings detected — see separate alert email.</div>` : ""}
  </div>
</div>`;

    await base44.integrations.Core.SendEmail({
      to: "sean@tractorranch.com",
      subject: `Check-In Complete: STK# ${stockNum} — ${unitLabel}`,
      body: standardBody,
    });

    // Critical alert email
    if (hasCritical && criticalFindings.length > 0) {
      const critRows = criticalFindings.map(([key, f]) => {
        const CHECKS_LABELS = {
          engine_oil: "Engine oil", coolant: "Coolant", flat_tires: "Flat tires/tracks",
          hydraulic_leak: "Hydraulic/oil leak", fuel_leak: "Fuel leak",
          structural_damage: "Structural damage", battery_hazard: "Battery hazard", other_urgent: "Other urgent",
        };
        return `<li style="margin-bottom:12px;padding:12px;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;">
          <strong style="color:#dc2626;">${CHECKS_LABELS[key] || key}</strong><br/>
          <span style="color:#334155;font-size:13px;">Severity: ${f.severity} | Action: ${f.action || "none"} | Parts: ${f.parts || "none"} | Time: ${f.time_spent || "?"}</span>
        </li>`;
      }).join("");

      const criticalBody = `
<div style="font-family:Inter,system-ui,sans-serif;max-width:620px;margin:0 auto;background:#fff;border:2px solid #dc2626;border-radius:8px;overflow:hidden;">
  <div style="background:#dc2626;padding:20px 28px;">
    <div style="color:#fff;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;opacity:0.8;">TRACTOR RANCH — URGENT ALERT</div>
    <div style="color:#fff;font-size:20px;font-weight:700;margin-top:4px;">⚠ Critical Quick Wrench Alert</div>
    <div style="color:#fecaca;font-size:13px;margin-top:2px;">${stockNum} — ${unitLabel} — ${dateStr}</div>
  </div>
  <div style="padding:24px 28px;">
    <p style="color:#334155;font-size:14px;margin:0 0 16px;">The following critical items were flagged during check-in by <strong>${technicianName || user.full_name || "technician"}</strong>:</p>
    <ul style="list-style:none;padding:0;margin:0 0 20px;">${critRows}</ul>
    <p style="color:#64748b;font-size:13px;margin:0;">Immediate review recommended. Unit status set to <strong>In Inspection</strong>.</p>
  </div>
</div>`;

      await base44.integrations.Core.SendEmail({
        to: "sean@tractorranch.com",
        subject: `⚠ CRITICAL: Quick Wrench Alert — STK# ${stockNum}`,
        body: criticalBody,
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});