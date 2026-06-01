import { differenceInDays, parseISO } from "date-fns";

export const EXPORT_COLUMNS = [
  { key: "stock_number", label: "Stock Number" },
  { key: "equipment_category", label: "Category" },
  { key: "equipment_type", label: "Equipment Type" },
  { key: "make", label: "Make" },
  { key: "model", label: "Model" },
  { key: "variant_trim", label: "Variant/Trim" },
  { key: "year", label: "Year" },
  { key: "hours_mileage", label: "Hours/Mileage" },
  { key: "condition", label: "Condition" },
  { key: "fuel_type", label: "Fuel Type" },
  { key: "serial_pin_vin", label: "Serial/PIN/VIN" },
  { key: "location_lot_bay", label: "Location/Lot/Bay" },
  { key: "source_type", label: "Source Type" },
  { key: "source_name", label: "Source Name" },
  { key: "current_status", label: "Current Status" },
  { key: "days_in_stock", label: "Days in Stock" },
  { key: "acquisition_date", label: "Acquisition Date" },
  { key: "purchase_trade_value", label: "Purchase/Trade Value", currency: true },
  { key: "est_recon_budget", label: "Est. Recon Budget", currency: true },
  { key: "actual_recon_cost", label: "Actual Recon Cost", currency: true },
  { key: "transport_cost", label: "Transport Cost", currency: true },
  { key: "other_costs", label: "Other Costs", currency: true },
  { key: "total_cost_basis", label: "Total Cost Basis", currency: true },
  { key: "floorplan_lender", label: "Floorplan Lender" },
  { key: "target_list_price", label: "Target List Price", currency: true },
  { key: "min_acceptable_price", label: "Min Acceptable Price", currency: true },
  { key: "target_gross", label: "Target Gross" },
  { key: "finance_eligible", label: "Finance Eligible" },
  { key: "title_status", label: "Title Status" },
  { key: "title_state", label: "Title State" },
  { key: "warranty_status", label: "Warranty Status" },
  { key: "warranty_exp_date", label: "Warranty Exp Date" },
  { key: "general_notes", label: "General Notes" },
  { key: "prepared_by", label: "Prepared By" },
  { key: "prepared_date", label: "Prepared Date" },
];

export function buildRows(units, categoryMap, typeMap) {
  return units.map(unit => {
    const days = unit.acquisition_date
      ? differenceInDays(new Date(), parseISO(unit.acquisition_date))
      : "";
    const totalCost =
      (parseFloat(unit.purchase_trade_value) || 0) +
      (parseFloat(unit.actual_recon_cost) || 0) +
      (parseFloat(unit.transport_cost) || 0) +
      (parseFloat(unit.other_costs) || 0);

    const row = {};
    EXPORT_COLUMNS.forEach(col => {
      if (col.key === "equipment_category") {
        row[col.key] = categoryMap?.[unit.equipment_category_id] || "";
      } else if (col.key === "equipment_type") {
        row[col.key] = typeMap?.[unit.equipment_type_id] || "";
      } else if (col.key === "days_in_stock") {
        row[col.key] = days;
      } else if (col.key === "total_cost_basis") {
        row[col.key] = totalCost || "";
      } else if (col.key === "serial_pin_vin") {
        row[col.key] = unit.serial_data?.primary_serial || "";
      } else {
        row[col.key] = unit[col.key] ?? "";
      }
    });
    return row;
  });
}

export function exportCSV(units, categoryMap, typeMap, filtersActive) {
  const rows = buildRows(units, categoryMap, typeMap);
  const headers = EXPORT_COLUMNS.map(c => c.label);
  const csvLines = [headers.join(",")];
  rows.forEach(row => {
    const line = EXPORT_COLUMNS.map(col => {
      const val = row[col.key];
      const str = val == null ? "" : String(val);
      return str.includes(",") || str.includes('"') || str.includes("\n")
        ? `"${str.replace(/"/g, '""')}"`
        : str;
    });
    csvLines.push(line.join(","));
  });

  const today = new Date().toISOString().split("T")[0];
  const blob = new Blob([csvLines.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `TractorRanch_Inventory_${today}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportXLSX(units, categoryMap, typeMap, filtersActive, filterDesc) {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Inventory");

  const today = new Date().toISOString().split("T")[0];
  let startRow = 1;

  if (filtersActive && filterDesc) {
    const noteRow = sheet.addRow([`Filters Applied: ${filterDesc}`]);
    noteRow.font = { italic: true, color: { argb: "FF888888" } };
    sheet.mergeCells(1, 1, 1, EXPORT_COLUMNS.length);
    startRow = 2;
  }

  // Header row
  const headerRow = sheet.addRow(EXPORT_COLUMNS.map(c => c.label));
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0D2137" } };
  headerRow.alignment = { vertical: "middle" };

  const rows = buildRows(units, categoryMap, typeMap);
  rows.forEach(rowData => {
    const values = EXPORT_COLUMNS.map(col => {
      const v = rowData[col.key];
      if (col.currency && v !== "" && v != null) return Number(v);
      if ((col.key === "acquisition_date" || col.key === "warranty_exp_date" || col.key === "prepared_date") && v) return v;
      if (col.key === "year" && v !== "") return Number(v);
      if (col.key === "days_in_stock" && v !== "") return Number(v);
      return v;
    });
    const row = sheet.addRow(values);

    EXPORT_COLUMNS.forEach((col, idx) => {
      const cell = row.getCell(idx + 1);
      if (col.currency && cell.value !== "" && cell.value != null) {
        cell.numFmt = '"$"#,##0.00';
      }
      if ((col.key === "acquisition_date" || col.key === "warranty_exp_date" || col.key === "prepared_date") && cell.value) {
        cell.numFmt = "yyyy-mm-dd";
      }
    });
  });

  // Auto-fit columns
  EXPORT_COLUMNS.forEach((col, idx) => {
    const column = sheet.getColumn(idx + 1);
    let maxLen = col.label.length;
    column.eachCell({ includeEmpty: false }, cell => {
      const len = cell.value ? String(cell.value).length : 0;
      if (len > maxLen) maxLen = len;
    });
    column.width = Math.min(maxLen + 2, 40);
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `TractorRanch_Inventory_${today}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}