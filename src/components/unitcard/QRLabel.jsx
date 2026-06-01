/**
 * QRLabel.js
 * Utility to generate the printable label HTML for one or multiple units.
 * Label size: 2" x 3" (width x height), black & white, thermal-friendly.
 */

import QRCode from "qrcode";

/**
 * Build the URL that a QR code scan should open.
 * Uses the actual DB record ID so the UnitCard page can load it directly.
 */
export function buildQrUrl(unitId) {
  return `${window.location.origin}/UnitCard?id=${unitId}`;
}

/**
 * Generate a QR code data URL at high resolution (4x the display size).
 * @param {string} unitId - the actual DB record ID of the UnitCard
 * @param {number} displayPx - intended display size in px (default 120). Rendered at 4x for crispness.
 */
export async function generateQrDataUrl(unitId, displayPx = 120) {
  return QRCode.toDataURL(buildQrUrl(unitId), {
    errorCorrectionLevel: "H",
    width: displayPx * 4,
    margin: 1,
    color: { dark: "#000000", light: "#ffffff" },
  });
}

/**
 * Build the HTML for a single 2"×3" label.
 */
export function buildLabelHtml(unit, qrDataUrl, className = "") {
  const stockNum = unit.stock_number
    ? `STK# ${unit.stock_number}`
    : unit.qr_code_id || "—";
  const yearMakeModel = [unit.year, unit.make, unit.model]
    .filter(Boolean)
    .join(" ")
    .toUpperCase() || "—";
  const equipClass = className || "";

  return `
    <div class="label-page">
      <div class="label">
        <!-- TOP SECTION -->
        <div class="top-section">
          <div class="brand">TRACTOR RANCH</div>
          <div class="divider"></div>
        </div>
        <!-- MIDDLE SECTION -->
        <div class="middle-section">
          <img class="qr-img" src="${qrDataUrl}" alt="QR Code" />
        </div>
        <!-- BOTTOM SECTION -->
        <div class="bottom-section">
          <div class="stock-number">${stockNum}</div>
          <div class="unit-name">${yearMakeModel}</div>
          ${equipClass ? `<div class="equip-class">${equipClass}</div>` : ""}
        </div>
      </div>
    </div>
  `;
}

/**
 * Shared CSS for the label (for both preview and print).
 */
export const LABEL_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #fff; }

  .label {
    width: 62mm;
    height: 90mm;
    background: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    border: 1px solid #ccc;
    overflow: hidden;
  }

  /* TOP: ~25mm */
  .top-section {
    width: 100%;
    height: 25mm;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-top: 4pt;
  }
  .brand {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 10pt;
    font-weight: bold;
    letter-spacing: 0.08em;
    text-align: center;
    color: #000;
  }
  .divider {
    width: 85%;
    height: 1.5pt;
    background: #000;
    margin-top: 5pt;
  }

  /* MIDDLE: ~46mm */
  .middle-section {
    width: 100%;
    height: 46mm;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2pt;
  }
  .qr-img {
    width: 42mm;
    height: 42mm;
    display: block;
    image-rendering: crisp-edges;
  }

  /* BOTTOM: ~19mm */
  .bottom-section {
    width: 100%;
    height: 19mm;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 4pt 4pt;
    gap: 1pt;
  }
  .stock-number {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 12pt;
    font-weight: bold;
    letter-spacing: 0.04em;
    text-align: center;
    color: #000;
    line-height: 1.1;
  }
  .unit-name {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 7.5pt;
    text-align: center;
    color: #000;
    line-height: 1.1;
  }
  .equip-class {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 6pt;
    text-align: center;
    color: #555;
    line-height: 1.1;
  }
`;

/**
 * CSS added only when printing — controls page size per label.
 * For thermal roll (default): each label is its own page.
 */
export const PRINT_THERMAL_CSS = `
  @page {
    size: 62mm 90mm;
    margin: 0;
  }
  body { margin: 0; padding: 0; }
  .label-page {
    width: 62mm;
    height: 90mm;
    page-break-after: always;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .label { border: none; }
`;

/**
 * Avery 5163 (2"x4", 10/sheet, 2 columns x 5 rows)
 */
export const PRINT_AVERY5163_CSS = `
  @page { size: letter; margin: 0.5in 0.18in; }
  body { margin: 0; padding: 0; }
  .label-page {
    display: inline-block;
    width: 4in;
    height: 2in;
    margin: 0;
    vertical-align: top;
    transform: rotate(90deg) translateX(-100%);
    transform-origin: top left;
    page-break-inside: avoid;
  }
  /* Rotate label 90deg to fit 2"x3" into 2"x4" slot */
  .label {
    border: none;
    transform: rotate(-90deg) translateY(-2in);
    transform-origin: top left;
    width: 2in;
    height: 3in;
  }
`;

/**
 * Avery 5168 (3.5"x5", 4/sheet, 2 columns x 2 rows)
 */
export const PRINT_AVERY5168_CSS = `
  @page { size: letter; margin: 0.5in; }
  body { margin: 0; padding: 0; }
  .label-page {
    display: inline-flex;
    width: 3.5in;
    height: 5in;
    align-items: center;
    justify-content: center;
    page-break-inside: avoid;
    vertical-align: top;
  }
  .label { border: 1px dashed #ccc; }
`;

/**
 * Build a complete printable HTML document for one or more labels.
 */
export function buildPrintDocument(labelsHtml, printCss) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<style>
${LABEL_CSS}
${printCss}
</style>
</head>
<body>
${labelsHtml}
</body>
</html>`;
}