import { jsPDF } from "jspdf";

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

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext("2d").drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function generateCheckInPDF({ unit, inventoryForm, serialPhotos, qrPrinted, qrSkipped, findings, technicianName, user }) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentW = pageW - margin * 2;
  let y = margin;

  const stockNum = unit.stock_number || unit.qr_code_id || "N/A";
  const unitLabel = [inventoryForm.year || unit.year, inventoryForm.make || unit.make, inventoryForm.model || unit.model].filter(Boolean).join(" ");
  const dateStr = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const checkedBy = technicianName || user?.full_name || "—";

  // ── Header ──
  doc.setFillColor(13, 33, 55);
  doc.rect(0, 0, pageW, 72, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("TRACTOR RANCH", margin, 28);
  doc.setFontSize(18);
  doc.text("CHECK-IN REPORT", margin, 52);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`STK# ${stockNum}   |   ${dateStr}   |   Checked In By: ${checkedBy}`, pageW - margin, 52, { align: "right" });

  y = 96;

  // ── Section: Unit Identity ──
  const drawSectionHeader = (title) => {
    doc.setFillColor(240, 244, 248);
    doc.rect(margin, y, contentW, 20, "F");
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(13, 33, 55);
    doc.text(title.toUpperCase(), margin + 8, y + 13);
    y += 28;
  };

  const drawField = (label, value, x, colW) => {
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(label.toUpperCase(), x, y);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text(String(value || "—"), x, y + 12, { maxWidth: colW - 8 });
  };

  const drawRow = (fields) => {
    const colW = contentW / fields.length;
    fields.forEach(([label, value], i) => {
      drawField(label, value, margin + i * colW, colW);
    });
    y += 30;
  };

  drawSectionHeader("Unit Identity");
  drawRow([
    ["Make", inventoryForm.make || unit.make],
    ["Model", inventoryForm.model || unit.model],
    ["Year", inventoryForm.year || unit.year],
    ["Condition", unit.condition],
  ]);
  drawRow([
    ["Serial #", inventoryForm.serial || unit.serial_data?.primary_serial],
    ["Engine Serial", inventoryForm.engine_serial || unit.serial_data?.engine_serial],
    ["Hours / Mileage", inventoryForm.hour_meter || unit.hours_mileage],
    ["Color", inventoryForm.color || unit.spec_data?.color],
  ]);
  drawRow([
    ["Stock #", stockNum],
    ["Location", unit.location_lot_bay],
    ["Fuel Type", unit.fuel_type],
    ["Source", unit.source_type],
  ]);
  y += 4;

  // ── Section: QR Label ──
  drawSectionHeader("QR Label");
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(30, 41, 59);
  const qrStatus = qrSkipped ? "Skipped" : qrPrinted ? "Printed ✓" : "Not printed";
  const qrColor = qrSkipped ? [234, 88, 12] : qrPrinted ? [22, 163, 74] : [148, 163, 184];
  doc.setTextColor(...qrColor);
  doc.text(qrStatus, margin + 8, y);
  doc.setTextColor(30, 41, 59);
  y += 26;

  // ── Section: Serial Plate Photos ──
  const photoEntries = Object.entries(serialPhotos).filter(([, url]) => url);
  if (photoEntries.length > 0) {
    drawSectionHeader("Serial Plate Photos");
    const thumbSize = 90;
    const thumbGap = 12;
    const perRow = Math.floor(contentW / (thumbSize + thumbGap));
    let px = margin;
    let thumbRow = 0;

    for (let i = 0; i < photoEntries.length; i++) {
      const [key, url] = photoEntries[i];
      if (i > 0 && i % perRow === 0) {
        px = margin;
        y += thumbSize + 20;
        thumbRow++;
      }
      const imgData = await loadImage(url);
      if (imgData) {
        doc.addImage(imgData, "JPEG", px, y, thumbSize, thumbSize);
      } else {
        doc.setDrawColor(226, 232, 240);
        doc.rect(px, y, thumbSize, thumbSize);
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text("No image", px + thumbSize / 2, y + thumbSize / 2, { align: "center" });
      }
      doc.setFontSize(6);
      doc.setTextColor(100, 116, 139);
      doc.text(key.replace(/_/g, " ").toUpperCase(), px, y + thumbSize + 9, { maxWidth: thumbSize });
      px += thumbSize + thumbGap;
    }
    y += thumbSize + 24;
  }

  // ── Section: Quick Wrench Findings ──
  const findingEntries = Object.entries(findings);

  // Check if we need a new page
  if (y > pageH - 200) {
    doc.addPage();
    y = margin;
  }

  drawSectionHeader("Quick Wrench Findings");

  if (findingEntries.length === 0) {
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(22, 163, 74);
    doc.text("✓ No findings — unit passed all Quick Wrench checks.", margin + 8, y);
    y += 24;
  } else {
    // Table header
    const cols = [
      { label: "Item", w: 160 },
      { label: "Severity", w: 60 },
      { label: "Action Taken", w: 140 },
      { label: "Parts / Fluids", w: 110 },
      { label: "Time", w: 60 },
    ];
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, y, contentW, 18, "F");
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, y, contentW, 18, "S");
    let cx = margin + 8;
    cols.forEach(col => {
      doc.setFontSize(7);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(100, 116, 139);
      doc.text(col.label.toUpperCase(), cx, y + 12);
      cx += col.w;
    });
    y += 18;

    findingEntries.forEach(([key, f], idx) => {
      const rowH = 22;
      if (y + rowH > pageH - margin) {
        doc.addPage();
        y = margin;
      }
      doc.setFillColor(idx % 2 === 0 ? 255 : 252, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
      doc.rect(margin, y, contentW, rowH, "F");
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + rowH, margin + contentW, y + rowH);

      const label = CHECKS_LABELS[key] || key;
      const vals = [
        label,
        f.severity || "—",
        f.action || "—",
        f.parts || "—",
        f.time_spent || "—",
      ];

      let vx = margin + 8;
      cols.forEach((col, ci) => {
        if (ci === 1 && f.severity) {
          const sevColor = { Critical: [220, 38, 38], High: [234, 88, 12], Medium: [202, 138, 4], Low: [22, 163, 74] };
          const c = sevColor[f.severity] || [51, 65, 85];
          doc.setTextColor(...c);
        } else {
          doc.setTextColor(51, 65, 85);
        }
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(String(vals[ci] || "—"), vx, y + 14, { maxWidth: col.w - 8 });
        vx += col.w;
      });
      y += rowH;
    });

    // Summary row
    y += 8;
    const totalFindings = findingEntries.length;
    const totalActions = findingEntries.filter(([, f]) => f.action).length;
    const partsList = findingEntries.filter(([, f]) => f.parts).map(([, f]) => f.parts).join(", ");

    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(13, 33, 55);
    doc.text(`Summary: ${totalFindings} finding${totalFindings !== 1 ? "s" : ""}, ${totalActions} action${totalActions !== 1 ? "s" : ""} taken.`, margin, y);
    if (partsList) {
      y += 14;
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(`Parts/fluids used: ${partsList}`, margin, y, { maxWidth: contentW });
      y += 12;
    }
    y += 12;
  }

  // ── Section: Signature ──
  if (y > pageH - 100) {
    doc.addPage();
    y = margin;
  }
  drawSectionHeader("Signature");
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Checked In By:", margin, y);
  doc.setDrawColor(148, 163, 184);
  doc.line(margin + 80, y + 2, margin + 300, y + 2);
  doc.text("Date:", margin + 320, y);
  doc.line(margin + 350, y + 2, margin + 480, y + 2);
  y += 20;
  doc.setFontSize(8);
  doc.text(checkedBy, margin + 80, y);
  doc.text(dateStr, margin + 350, y);

  // Footer
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(`Tractor Ranch — Check-In Report — ${stockNum} — Generated ${dateStr}`, pageW / 2, pageH - 24, { align: "center" });

  return doc;
}