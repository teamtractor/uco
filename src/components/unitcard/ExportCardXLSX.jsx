import { differenceInDays, parseISO } from "date-fns";

// Flatten serial/spec/config objects into labeled columns
function flattenObject(obj, prefix) {
  if (!obj || typeof obj !== "object") return {};
  const result = {};
  Object.entries(obj).forEach(([k, v]) => {
    result[`${prefix}: ${k.replace(/_/g, " ")}`] = v ?? "";
  });
  return result;
}

// Flatten inspection checks
function flattenInspectionChecks(checks) {
  if (!checks || typeof checks !== "object") return {};
  const result = {};
  Object.entries(checks).forEach(([k, v]) => {
    result[`Inspection: ${k.replace(/_/g, " ")}`] = v === true ? "Pass" : v === false ? "Fail" : v ?? "";
  });
  return result;
}

export async function exportCardXLSX(form, classes) {
  const { default: ExcelJS } = await import("exceljs");

  const classMap = {};
  (classes || []).forEach(c => { classMap[c.id] = c.name; });

  const days = form.acquisition_date
    ? differenceInDays(new Date(), parseISO(form.acquisition_date))
    : "";
  const totalCost =
    (parseFloat(form.purchase_trade_value) || 0) +
    (parseFloat(form.actual_recon_cost) || 0) +
    (parseFloat(form.transport_cost) || 0) +
    (parseFloat(form.other_costs) || 0);

  // Build a flat record
  const universalFields = {
    "Stock Number": form.stock_number || "",
    "Equipment Class": classMap[form.equipment_class_id] || "",
    "Make": form.make || "",
    "Model": form.model || "",
    "Variant/Trim": form.variant_trim || "",
    "Year": form.year || "",
    "Hours/Mileage": form.hours_mileage || "",
    "Condition": form.condition || "",
    "Fuel Type": form.fuel_type || "",
    "Serial/PIN/VIN": form.serial_data?.primary_serial || "",
    "Location/Lot/Bay": form.location_lot_bay || "",
    "Source Type": form.source_type || "",
    "Source Name": form.source_name || "",
    "Current Status": form.current_status || "",
    "Days in Stock": days,
    "Acquisition Date": form.acquisition_date || "",
    "Purchase/Trade Value": form.purchase_trade_value || "",
    "Est. Recon Budget": form.est_recon_budget || "",
    "Actual Recon Cost": form.actual_recon_cost || "",
    "Transport Cost": form.transport_cost || "",
    "Other Costs": form.other_costs || "",
    "Total Cost Basis": totalCost || "",
    "Floorplan Lender": form.floorplan_lender || "",
    "Target List Price": form.target_list_price || "",
    "Min Acceptable Price": form.min_acceptable_price || "",
    "Target Gross": form.target_gross || "",
    "Finance Eligible": form.finance_eligible || "",
    "Title Status": form.title_status || "",
    "Title State": form.title_state || "",
    "Warranty Status": form.warranty_status || "",
    "Warranty Exp Date": form.warranty_exp_date || "",
    "General Notes": form.general_notes || "",
    "Prepared By": form.prepared_by || "",
    "Prepared Date": form.prepared_date || "",
    "Inspection Notes": form.inspection_notes || "",
  };

  const serialFields = flattenObject(form.serial_data, "Serial");
  const specFields = flattenObject(form.spec_data, "Spec");
  const configFields = flattenObject(form.config_data, "Config");
  const inspectionFields = flattenInspectionChecks(form.inspection_checks);

  const allFields = { ...universalFields, ...serialFields, ...specFields, ...configFields, ...inspectionFields };

  const headers = Object.keys(allFields);
  const values = Object.values(allFields);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Unit Card");

  const headerRow = sheet.addRow(headers);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0D2137" } };
  headerRow.alignment = { vertical: "middle" };

  const dataRow = sheet.addRow(values);

  const currencyKeys = new Set([
    "Purchase/Trade Value", "Est. Recon Budget", "Actual Recon Cost",
    "Transport Cost", "Other Costs", "Total Cost Basis",
    "Target List Price", "Min Acceptable Price",
  ]);
  const dateKeys = new Set(["Acquisition Date", "Warranty Exp Date", "Prepared Date"]);

  headers.forEach((h, idx) => {
    const cell = dataRow.getCell(idx + 1);
    if (currencyKeys.has(h) && cell.value !== "" && cell.value != null) {
      cell.value = Number(cell.value) || 0;
      cell.numFmt = '"$"#,##0.00';
    }
    if (dateKeys.has(h) && cell.value) {
      cell.numFmt = "yyyy-mm-dd";
    }
  });

  // Auto-fit
  headers.forEach((h, idx) => {
    const col = sheet.getColumn(idx + 1);
    col.width = Math.min(Math.max(h.length + 2, 12), 40);
  });

  const today = new Date().toISOString().split("T")[0];
  const stockNum = form.stock_number ? `_${form.stock_number}` : "";
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `TractorRanch_Unit${stockNum}_${today}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}