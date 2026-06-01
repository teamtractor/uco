import { base44 } from "@/api/base44Client";

const BASE_ID = "appKKT1k6D0ztTkc3";
const TABLE_ID = "tbl07FBYSwZQ13JJE";

async function proxy(payload) {
  const res = await base44.functions.invoke("airtableProxy", {
    ...payload,
    baseId: BASE_ID,
    tableId: TABLE_ID,
  });
  if (res.data?.error) throw new Error(res.data.error);
  return res.data;
}

export const AirtableService = {
  // List records with optional filter/sort/pagination
  async listUnits({ filterByFormula, sort, pageSize = 100, offset } = {}) {
    return proxy({ action: "listRecords", filterByFormula, sort, pageSize, offset });
  },

  // Get ALL records (paginated automatically)
  async getAllUnits({ filterByFormula, sort } = {}) {
    return proxy({ action: "getAllRecords", filterByFormula, sort });
  },

  // Get a single record
  async getUnit(recordId) {
    return proxy({ action: "getRecord", recordId });
  },

  // Create a new unit record
  async createUnit(fields) {
    return proxy({ action: "createRecord", fields });
  },

  // Update an existing unit record
  async updateUnit(recordId, fields) {
    return proxy({ action: "updateRecord", recordId, fields });
  },

  // Search for potential duplicates by Serial
  async findBySerial(serial) {
    const formula = `{Serial / PIN / VIN}="${serial.trim()}"`;
    return proxy({ action: "listRecords", filterByFormula: formula, pageSize: 10 });
  },

  // Search by multiple fields
  async search(query) {
    const q = query.trim().replace(/"/g, '\\"');
    const formula = `OR(
      FIND(LOWER("${q}"), LOWER({Stock #})),
      FIND(LOWER("${q}"), LOWER({Make})),
      FIND(LOWER("${q}"), LOWER({Model})),
      FIND(LOWER("${q}"), LOWER({Serial / PIN / VIN}))
    )`;
    return proxy({ action: "listRecords", filterByFormula: formula, pageSize: 50 });
  },
};

// Formula-based fields (read-only — never allow editing)
export const READONLY_FIELDS = new Set([
  "Stock #",
  "Days in Stock",
  "Stock Seq",
  "Unit Age (Days)",
  "Created",
  "Last Modified",
]);

// Status options for filters/tabs
export const STATUS_OPTIONS = [
  "All Active",
  "Intake Needed",
  "Inspection Needed",
  "Recon Needed",
  "In Recon",
  "Ready for Photos",
  "Ready for Sale",
  "Listed",
  "Sold",
  "Archived",
];

// Map tab labels to Airtable filter formulas
export const STATUS_FILTERS = {
  "All Active": `NOT(OR({Status}="Sold", {Status}="Archived"))`,
  "Intake Needed": `{Status}="Intake Needed"`,
  "Inspection Needed": `{Status}="Inspection Needed"`,
  "Recon Needed": `{Sub-Status}="Recon Needed"`,
  "In Recon": `{Status}="In Recon"`,
  "Ready for Photos": `{Sub-Status}="Ready for Photos"`,
  "Ready for Sale": `{Status}="Ready for Sale"`,
  "Listed": `{Status}="Listed"`,
  "Sold": `{Status}="Sold"`,
  "Archived": `{Status}="Archived"`,
  "Missing Required Data": `OR({Make}="", {Model}="", {Serial / PIN / VIN}="")`,
};

// Fields that U Command users can edit
export const EDITABLE_FIELDS = [
  "Status",
  "Sub-Status",
  "Location / Bay / Position",
  "Current Hours",
  "Mileage",
  "Overall Condition",
  "Visual Condition",
  "Functional Condition",
  "Missing Components",
  "Fluids Checked / Changed",
  "Recon Rating",
  "Recon Level Description",
  "Est. Recon Budget",
  "Notes",
];