const FOOTER = "Team Tractor & Equipment Corp dba Tractor Ranch | Confidential";

const CHECKS_LIST = [
  { key: "engine_starts_runs", label: "Engine Starts & Runs" },
  { key: "hydraulics_operate", label: "Hydraulics Operate" },
  { key: "pto_drive_engages", label: "PTO/Drive Engages" },
  { key: "no_leaks_observed", label: "No Leaks Observed" },
  { key: "electrical_lights_ok", label: "Electrical/Lights OK" },
  { key: "safety_features_ok", label: "Safety Features OK" },
  { key: "steering_normal", label: "Steering Normal" },
  { key: "brakes_function", label: "Brakes Function" },
  { key: "no_unusual_noise", label: "No Unusual Noise" },
  { key: "gauges_indicators_ok", label: "Gauges/Indicators OK" },
  { key: "sheet_metal_body_ok", label: "Sheet Metal/Body OK" },
  { key: "seat_controls_ok", label: "Seat/Controls OK" },
];

const MILESTONES = [
  { key: "milestone_received", label: "Received" },
  { key: "milestone_inspection_complete", label: "Inspection Complete" },
  { key: "milestone_recon_complete", label: "Recon Complete" },
  { key: "milestone_cleaned_detailed", label: "Cleaned / Detailed" },
  { key: "milestone_photos_complete", label: "Photos Complete" },
  { key: "milestone_listings_active", label: "Listings Active" },
  { key: "milestone_title_mso_verified", label: "Title / MSO Verified" },
  { key: "milestone_retail_ready", label: "Retail Ready" },
];

function fmt(val) {
  if (val === null || val === undefined || val === "") return "—";
  return String(val);
}

function fmtCurrency(val) {
  const n = parseFloat(val);
  if (isNaN(n)) return "—";
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function Row({ label, value }) {
  return `
    <tr>
      <td style="background:#f3f4f6;font-weight:600;color:#374151;width:28%;padding:3px 6px;border:1px solid #d1d5db;font-size:9px;white-space:nowrap">${label}</td>
      <td style="background:#fff;color:#111827;padding:3px 6px;border:1px solid #d1d5db;font-size:9px;">${fmt(value)}</td>
    </tr>`;
}

function Row2(label1, val1, label2, val2) {
  return `
    <tr>
      <td style="background:#f3f4f6;font-weight:600;color:#374151;width:22%;padding:3px 6px;border:1px solid #d1d5db;font-size:9px;white-space:nowrap">${label1}</td>
      <td style="background:#fff;color:#111827;padding:3px 6px;border:1px solid #d1d5db;font-size:9px;width:28%">${fmt(val1)}</td>
      <td style="background:#f3f4f6;font-weight:600;color:#374151;width:22%;padding:3px 6px;border:1px solid #d1d5db;font-size:9px;white-space:nowrap">${label2}</td>
      <td style="background:#fff;color:#111827;padding:3px 6px;border:1px solid #d1d5db;font-size:9px;">${fmt(val2)}</td>
    </tr>`;
}

function SectionHead(title, color = "#0D2137") {
  return `<tr><td colspan="4" style="background:${color};color:#fff;font-weight:700;font-size:9px;text-transform:uppercase;letter-spacing:.05em;padding:4px 6px;border:1px solid ${color}">${title}</td></tr>`;
}

function buildSpecRows(data) {
  if (!data || typeof data !== "object") return "";
  return Object.entries(data)
    .filter(([, v]) => v !== "" && v !== null && v !== undefined)
    .map(([k, v]) => {
      const label = k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
      return `<tr>
        <td style="background:#f3f4f6;font-weight:600;color:#374151;width:30%;padding:3px 6px;border:1px solid #d1d5db;font-size:9px">${label}</td>
        <td style="background:#fff;color:#111827;padding:3px 6px;border:1px solid #d1d5db;font-size:9px">${fmt(v)}</td>
      </tr>`;
    }).join("");
}

function buildPhotoPage(form, photos, classes) {
  if (!photos || photos.length === 0) return "";

  const selectedClass = classes && classes.find(c => c.id === form.equipment_class_id);
  const className = selectedClass ? selectedClass.name : "";

  // Group photos by category; classify equipment-specific separately
  const universalCategories = ["Exterior 4-Corners", "Identification", "Condition"];
  const groups = {};
  photos.forEach(p => {
    const cat = universalCategories.includes(p.slot_category) ? p.slot_category : "Equipment-Specific";
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(p);
  });

  const categoryOrder = ["Exterior 4-Corners", "Identification", "Condition", "Equipment-Specific"];

  let photoRows = "";
  categoryOrder.forEach(cat => {
    if (!groups[cat] || groups[cat].length === 0) return;
    photoRows += `<tr><td colspan="4" style="padding:8px 0 4px 0;font-size:8px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid #e5e7eb;">${cat}</td></tr>`;
    const slots = groups[cat];
    for (let i = 0; i < slots.length; i += 4) {
      const row = slots.slice(i, i + 4);
      const cells = row.map(p => {
        const dateStr = p.captured_date ? new Date(p.captured_date).toLocaleDateString() : "";
        return `<td style="width:25%;padding:4px;vertical-align:top">
          <img src="${p.photo_url}" style="width:100%;height:130px;object-fit:cover;display:block;border:1px solid #e5e7eb" />
          <div style="font-size:8px;font-weight:700;color:#111827;margin-top:3px;text-transform:uppercase">${p.slot_label || p.slot_name}</div>
          <div style="font-size:7.5px;color:#9ca3af">${dateStr}</div>
        </td>`;
      });
      // Pad remaining cells
      while (cells.length < 4) cells.push(`<td style="width:25%;padding:4px"></td>`);
      photoRows += `<tr>${cells.join("")}</tr>`;
    }
  });

  return `
    <div style="page-break-before:always;padding:18px 22px;font-family:'Arial',sans-serif;max-width:780px;margin:0 auto">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:10px;border-bottom:3px solid #0D2137;padding-bottom:8px">
        <div>
          <div style="font-size:18px;font-weight:900;color:#0D2137;letter-spacing:.04em">TRACTOR RANCH</div>
          <div style="font-size:11px;font-weight:700;color:#C0392B;letter-spacing:.06em;margin-top:2px">UNIT PHOTO SHEET</div>
        </div>
        <div style="text-align:right;font-size:9px;color:#6b7280">
          <div>${fmt(form.year)} ${fmt(form.make)} ${fmt(form.model)}</div>
          <div>STK: ${fmt(form.stock_number)}</div>
          <div>Printed: ${new Date().toLocaleDateString()}</div>
        </div>
      </div>

      <div style="background:#0D2137;color:#fff;padding:6px 10px;margin-bottom:10px;font-size:13px;font-weight:700">
        ${fmt(form.year)} ${fmt(form.make)} ${fmt(form.model)} &nbsp;|&nbsp; STK: ${fmt(form.stock_number)}
        ${className ? `&nbsp;|&nbsp; ${className}` : ""}
      </div>

      <table style="width:100%;border-collapse:collapse">
        ${photoRows}
      </table>

      <div style="border-top:1px solid #d1d5db;padding-top:4px;font-size:8px;color:#9ca3af;text-align:center;margin-top:12px">${FOOTER}</div>
    </div>
  `;
}

export async function printUnitCard(form, classes, totalCostBasis, unitCardId) {
  let photos = [];
  if (unitCardId) {
    try {
      const { base44 } = await import("@/api/base44Client");
      photos = await base44.entities.UnitPhoto.filter({ unit_card_id: unitCardId });
    } catch (_) {}
  }
  const selectedClass = classes && classes.find(c => c.id === form.equipment_class_id);
  const className = selectedClass ? selectedClass.name : "—";
  const checks = form.inspection_checks || {};

  const page1 = `
    <div style="page-break-after:always;padding:18px 22px;font-family:'Arial',sans-serif;max-width:780px;margin:0 auto">
      <!-- Header -->
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:10px;border-bottom:3px solid #0D2137;padding-bottom:8px">
        <div>
          <div style="font-size:18px;font-weight:900;color:#0D2137;letter-spacing:.04em">TRACTOR RANCH</div>
          <div style="font-size:11px;font-weight:700;color:#C0392B;letter-spacing:.06em;margin-top:2px">UNIT INFORMATION DATA CARD</div>
        </div>
        <div style="text-align:right;font-size:9px;color:#6b7280">
          <div>Status: <strong>${fmt(form.current_status)}</strong></div>
          <div>Printed: ${new Date().toLocaleDateString()}</div>
        </div>
      </div>

      <!-- Identity Banner -->
      <div style="background:#0D2137;color:#fff;padding:6px 10px;margin-bottom:8px;display:flex;gap:24px;align-items:center">
        <span style="font-size:16px;font-weight:800">${fmt(form.year)} ${fmt(form.make)} ${fmt(form.model)}</span>
        <span style="font-size:11px;color:#cbd5e1">${fmt(form.variant_trim)}</span>
        <span style="font-size:11px;color:#cbd5e1">STK: ${fmt(form.stock_number)}</span>
        <span style="font-size:11px;color:#cbd5e1">ID: ${fmt(form.internal_unit_id)}</span>
        <span style="font-size:11px;color:#cbd5e1">${className}</span>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:8px">
        ${SectionHead("Unit Identity & Classification")}
        ${Row2("Condition", form.condition, "Fuel Type", form.fuel_type)}
        ${Row2("Hours / Mileage", form.hours_mileage, "Location / Lot / Bay", form.location_lot_bay)}
        ${Row2("Key Count", form.key_count, "Equipment Class", className)}
        ${SectionHead("Source & Acquisition")}
        ${Row2("Source Type", form.source_type, "Source Name", form.source_name)}
        ${Row2("Acquisition Date", form.acquisition_date, "Days in Stock", form.acquisition_date ? Math.floor((Date.now() - new Date(form.acquisition_date)) / 86400000) + " days" : "—")}
        ${SectionHead("Cost Basis")}
        ${Row2("Purchase / Trade Value", fmtCurrency(form.purchase_trade_value), "Est. Recon Budget", fmtCurrency(form.est_recon_budget))}
        ${Row2("Actual Recon Cost", fmtCurrency(form.actual_recon_cost), "Transport Cost", fmtCurrency(form.transport_cost))}
        ${Row2("Other Costs", fmtCurrency(form.other_costs), "Total Cost Basis", fmtCurrency(totalCostBasis))}
        ${Row2("Floorplan Lender", form.floorplan_lender, "", "")}
        ${SectionHead("Pricing & Margin")}
        ${Row2("Target List Price", fmtCurrency(form.target_list_price), "Min Acceptable Price", fmtCurrency(form.min_acceptable_price))}
        ${Row2("Target Gross", form.target_gross, "Finance Eligible", form.finance_eligible)}
        ${SectionHead("File & Document References")}
        ${Row2("Title Status", form.title_status, "Title State", form.title_state)}
        ${Row2("Warranty Status", form.warranty_status, "Warranty Exp. Date", form.warranty_exp_date)}
        ${Row2("Photo Folder", form.photo_folder, "Service File", form.service_file)}
        ${Row2("Title / MSO Location", form.title_mso_location, "Inspection Report", form.inspection_report)}
      </table>

      <!-- Retail Readiness -->
      <div style="margin-bottom:8px">
        <div style="background:#0D2137;color:#fff;font-weight:700;font-size:9px;text-transform:uppercase;letter-spacing:.05em;padding:4px 6px;margin-bottom:4px">Retail Readiness Milestones</div>
        <div style="display:flex;flex-wrap:wrap;gap:4px">
          ${MILESTONES.map(m => `<div style="border:1px solid ${form[m.key] ? '#16a34a' : '#d1d5db'};background:${form[m.key] ? '#f0fdf4' : '#f9fafb'};padding:3px 8px;font-size:8px;color:${form[m.key] ? '#15803d' : '#6b7280'};font-weight:${form[m.key] ? '700' : '400'}">${m.label}: ${form[m.key] ? '✓' : '○'}</div>`).join("")}
        </div>
      </div>

      <!-- Notes -->
      <div style="margin-bottom:8px">
        <div style="background:#0D2137;color:#fff;font-weight:700;font-size:9px;text-transform:uppercase;letter-spacing:.05em;padding:4px 6px;margin-bottom:4px">General Notes</div>
        <div style="border:1px solid #d1d5db;padding:5px 8px;font-size:9px;min-height:36px;color:#374151">${fmt(form.general_notes)}</div>
      </div>

      <!-- Prepared By -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:12px">
        ${SectionHead("Prepared By")}
        ${Row2("Staff Name", form.prepared_by, "Prepared Date", form.prepared_date)}
      </table>

      <div style="border-top:1px solid #d1d5db;padding-top:4px;font-size:8px;color:#9ca3af;text-align:center">${FOOTER}</div>
    </div>
  `;

  const page2 = `
    <div style="padding:18px 22px;font-family:'Arial',sans-serif;max-width:780px;margin:0 auto">
      <!-- Header -->
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:10px;border-bottom:3px solid #0D2137;padding-bottom:8px">
        <div>
          <div style="font-size:18px;font-weight:900;color:#0D2137;letter-spacing:.04em">TRACTOR RANCH</div>
          <div style="font-size:11px;font-weight:700;color:#C0392B;letter-spacing:.06em;margin-top:2px">${className.toLowerCase().includes("parts") || className.toLowerCase().includes("components") || className.toLowerCase().includes("miscellaneous") ? "ITEM CLASSIFICATION & DETAILS" : `TECHNICAL PROFILE — ${className.toUpperCase()}`}</div>
        </div>
        <div style="text-align:right;font-size:9px;color:#6b7280">
          <div>${fmt(form.year)} ${fmt(form.make)} ${fmt(form.model)}</div>
          <div>STK: ${fmt(form.stock_number)}</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:10px">
        <!-- Serial Numbers -->
        <div>
          <table style="width:100%;border-collapse:collapse">
            ${SectionHead("Serial Numbers")}
            ${buildSpecRows(form.serial_data)}
          </table>
        </div>
        <!-- Configuration -->
        <div>
          <table style="width:100%;border-collapse:collapse">
            ${SectionHead("Configuration")}
            ${buildSpecRows(form.config_data)}
          </table>
        </div>
      </div>

      <!-- Technical Specs full width -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:10px">
        ${SectionHead("Technical Specifications")}
        ${(() => {
          const entries = Object.entries(form.spec_data || {}).filter(([, v]) => v !== "" && v !== null && v !== undefined);
          const rows = [];
          for (let i = 0; i < entries.length; i += 2) {
            const [k1, v1] = entries[i];
            const [k2, v2] = entries[i + 1] || ["", ""];
            const l1 = k1.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
            const l2 = k2 ? k2.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) : "";
            rows.push(Row2(l1, v1, l2, k2 ? v2 : ""));
          }
          return rows.join("") || `<tr><td colspan="4" style="padding:6px;font-size:9px;color:#9ca3af;text-align:center">No technical specifications recorded.</td></tr>`;
        })()}
      </table>

      <!-- Inspection Quick Check -->
      <div style="margin-bottom:10px">
        <div style="background:#C0392B;color:#fff;font-weight:700;font-size:9px;text-transform:uppercase;letter-spacing:.05em;padding:4px 6px;margin-bottom:5px">Inspection Quick Check</div>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-bottom:8px">
          ${CHECKS_LIST.map(({ key, label }) => `
            <div style="border:1px solid ${checks[key] ? '#16a34a' : '#d1d5db'};background:${checks[key] ? '#f0fdf4' : '#f9fafb'};padding:4px 5px;text-align:center">
              <div style="font-size:13px;color:${checks[key] ? '#16a34a' : '#9ca3af'};font-weight:700;margin-bottom:1px">${checks[key] ? '✓' : '○'}</div>
              <div style="font-size:7.5px;color:${checks[key] ? '#15803d' : '#6b7280'};font-weight:${checks[key] ? '700' : '400'};line-height:1.2">${label}</div>
            </div>
          `).join("")}
        </div>
        <div style="border:1px solid #d1d5db;padding:5px 8px;font-size:9px;min-height:54px;color:#374151">
          <div style="font-size:8px;font-weight:600;color:#6b7280;margin-bottom:3px">INSPECTION / RECON NOTES</div>
          ${fmt(form.inspection_notes)}
        </div>
      </div>

      <div style="border-top:1px solid #d1d5db;padding-top:4px;font-size:8px;color:#9ca3af;text-align:center">${FOOTER}</div>
    </div>
  `;

  const page3 = buildPhotoPage(form, photos, classes);

  const win = window.open("", "_blank");
  win.document.write(`<!DOCTYPE html><html><head><title>Unit Card — ${form.stock_number || "Print"}</title>
    <style>
      @media print {
        body { margin: 0; }
        @page { size: letter landscape; margin: 0.4in; }
      }
      body { font-family: Arial, sans-serif; background: #fff; }
    </style>
  </head><body>${page1}${page2}${page3}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}