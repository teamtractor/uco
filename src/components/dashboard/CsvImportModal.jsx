import { useState, useRef, useCallback, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { X, Upload, AlertTriangle, CheckCircle, ChevronRight, ToggleLeft, ToggleRight } from "lucide-react";

const UNIT_FIELDS = [
  { key: "stock_number", label: "Stock Number" },
  { key: "equipment_class", label: "Equipment Class" },
  { key: "make", label: "Make" },
  { key: "model", label: "Model" },
  { key: "variant_trim", label: "Variant/Trim" },
  { key: "year", label: "Year" },
  { key: "hours_mileage", label: "Hours/Mileage" },
  { key: "serial_pin_vin", label: "Serial/PIN/VIN" },
  { key: "condition", label: "Condition" },
  { key: "fuel_type", label: "Fuel Type" },
  { key: "location_lot_bay", label: "Location/Lot/Bay" },
  { key: "source_type", label: "Source Type" },
  { key: "source_name", label: "Source Name" },
  { key: "current_status", label: "Current Status" },
  { key: "acquisition_date", label: "Acquisition Date" },
  { key: "purchase_trade_value", label: "Purchase/Trade Value" },
  { key: "target_list_price", label: "Target List Price" },
  { key: "general_notes", label: "General Notes" },
  { key: "photo_folder", label: "Photo Folder Link" },
  { key: "__skip__", label: "— Skip this column —" },
];

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  const parseRow = (line) => {
    const result = [];
    let cur = "", inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') { inQuotes = !inQuotes; }
      else if (ch === "," && !inQuotes) { result.push(cur.trim()); cur = ""; }
      else { cur += ch; }
    }
    result.push(cur.trim());
    return result;
  };
  const headers = parseRow(lines[0]);
  const rows = lines.slice(1).map(l => {
    const vals = parseRow(l);
    const obj = {};
    headers.forEach((h, i) => { obj[h] = vals[i] ?? ""; });
    return obj;
  });
  return { headers, rows };
}

function autoMap(headers) {
  const mapping = {};
  headers.forEach(h => {
    const hLow = h.toLowerCase().replace(/[^a-z0-9]/g, "_");
    const match = UNIT_FIELDS.find(f => f.key !== "__skip__" && (f.key === hLow || f.key === h.toLowerCase()));
    mapping[h] = match ? match.key : "__skip__";
  });
  return mapping;
}

function findClassId(value, classes) {
  if (!value) return { id: null, warning: true };
  const v = value.toLowerCase().trim();
  const exact = classes.find(c => c.name.toLowerCase() === v);
  if (exact) return { id: exact.id, warning: false };
  const partial = classes.find(c => c.name.toLowerCase().includes(v) || v.includes(c.name.toLowerCase()));
  if (partial) return { id: partial.id, warning: true };
  return { id: null, warning: true };
}

const CONDITIONS = ["New", "Used", "CPO", "Demo", "As-Is"];
const FUEL_TYPES = ["Diesel", "Gas", "Electric", "Propane", "N/A"];
const SOURCE_TYPES = ["Trade-In", "Auction", "Wholesale Purchase", "Consignment", "Customer Direct", "Dealer Trade", "Repo", "Other"];
const STATUSES = ["Received", "In Inspection", "In Recon", "Retail Ready", "Listed-Active", "Under Contract", "Sold", "Wholesale"];

function normalizeEnum(value, options) {
  if (!value) return "";
  const v = value.toLowerCase().trim();
  return options.find(o => o.toLowerCase() === v) || value;
}

// Build the DB record from a mapped CSV row
function buildRecord(r, classes, today, currentUser) {
  const { id: classId } = findClassId(r.equipment_class, classes);
  const serialData = {};
  if (r.serial_pin_vin) serialData.primary_serial = r.serial_pin_vin;
  const stockNum = r.stock_number?.trim() || "";
  const qrCodeId = stockNum ? `TR-${stockNum}` : null;
  return {
    stock_number: stockNum,
    equipment_class_id: classId || "",
    make: r.make || "",
    model: r.model || "",
    variant_trim: r.variant_trim || "",
    year: r.year ? parseFloat(r.year) || undefined : undefined,
    hours_mileage: r.hours_mileage || "",
    condition: normalizeEnum(r.condition, CONDITIONS) || "",
    fuel_type: normalizeEnum(r.fuel_type, FUEL_TYPES) || "",
    location_lot_bay: r.location_lot_bay || "",
    source_type: normalizeEnum(r.source_type, SOURCE_TYPES) || "",
    source_name: r.source_name || "",
    current_status: normalizeEnum(r.current_status, STATUSES) || "Received",
    acquisition_date: r.acquisition_date || "",
    purchase_trade_value: r.purchase_trade_value ? parseFloat(r.purchase_trade_value.replace(/[$,]/g, "")) || undefined : undefined,
    target_list_price: r.target_list_price ? parseFloat(r.target_list_price.replace(/[$,]/g, "")) || undefined : undefined,
    general_notes: r.general_notes || "",
    photo_folder: r.photo_folder || "",
    serial_data: Object.keys(serialData).length ? serialData : {},
    prepared_date: today,
    prepared_by: currentUser?.full_name || currentUser?.email || "",
    milestone_received: true,
    ...(qrCodeId ? { qr_code_id: qrCodeId, qr_generated_date: new Date().toISOString() } : {}),
  };
}

// Merge CSV record into existing DB record based on mode
function mergeRecord(csvRecord, existing, overwriteAll) {
  const merged = { ...existing };
  let changedFields = 0;
  Object.entries(csvRecord).forEach(([k, v]) => {
    const csvHasValue = v !== "" && v !== null && v !== undefined;
    const existingHasValue = existing[k] !== "" && existing[k] !== null && existing[k] !== undefined;
    if (overwriteAll) {
      if (csvHasValue && JSON.stringify(existing[k]) !== JSON.stringify(v)) {
        merged[k] = v;
        changedFields++;
      }
    } else {
      // Only fill empty fields
      if (csvHasValue && !existingHasValue) {
        merged[k] = v;
        changedFields++;
      }
    }
  });
  return { merged, changedFields };
}

export default function CsvImportModal({ classes, onClose, onImportComplete }) {
  const [step, setStep] = useState(1);
  const [csvData, setCsvData] = useState(null);
  const [mapping, setMapping] = useState({});
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [importResult, setImportResult] = useState(null);
  const [overwriteAll, setOverwriteAll] = useState(false);
  const [existingUnits, setExistingUnits] = useState([]);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const fileInputRef = useRef();
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    base44.auth.me().then(u => setCurrentUser(u)).catch(() => {});
  }, []);

  // Load existing units when moving to step 3
  const loadExistingUnits = async () => {
    setLoadingExisting(true);
    const units = await base44.entities.UnitCard.list();
    setExistingUnits(units);
    setLoadingExisting(false);
  };

  const handleFile = (file) => {
    if (!file || !file.name.endsWith(".csv")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const parsed = parseCsv(e.target.result);
      if (parsed.headers.length === 0) return;
      setCsvData(parsed);
      setMapping(autoMap(parsed.headers));
      setStep(2);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const goToStep3 = async () => {
    await loadExistingUnits();
    setStep(3);
  };

  // Build processed rows
  const processedRows = csvData ? csvData.rows.map(row => {
    const mapped = {};
    csvData.headers.forEach(h => {
      const field = mapping[h];
      if (field && field !== "__skip__") mapped[field] = row[h];
    });
    return mapped;
  }) : [];

  const validRows = processedRows.filter(r => r.stock_number && r.stock_number.trim());
  const skippedRows = processedRows.length - validRows.length;

  // Build existing stock number map
  const existingStockMap = {};
  existingUnits.forEach(u => {
    if (u.stock_number) existingStockMap[u.stock_number.trim()] = u;
  });

  // Classify rows
  const newRows = validRows.filter(r => !existingStockMap[r.stock_number?.trim()]);
  const updateRows = validRows.filter(r => existingStockMap[r.stock_number?.trim()]);

  // Class warnings
  const classWarnings = [];
  const classSummary = {};
  validRows.forEach(r => {
    const { id, warning } = findClassId(r.equipment_class, classes);
    const className = id ? classes.find(c => c.id === id)?.name : (r.equipment_class || "Unknown");
    if (warning && r.equipment_class) classWarnings.push(`"${r.equipment_class}" did not match any known equipment class`);
    const key = className || "No Class Assigned";
    classSummary[key] = (classSummary[key] || 0) + 1;
  });
  const uniqueWarnings = [...new Set(classWarnings)];

  // Dupe check
  const stockNums = validRows.map(r => r.stock_number?.trim());
  const dupeStocks = [...new Set(stockNums.filter((s, i) => stockNums.indexOf(s) !== i))];

  const handleImport = async () => {
    setStep(4);
    setProgress(5);

    let created = 0, updated = 0, unchanged = 0, totalFieldsChanged = 0;
    const total = validRows.length;

    for (let i = 0; i < validRows.length; i++) {
      const r = validRows[i];
      const csvRecord = buildRecord(r, classes, today, currentUser);
      const existing = existingStockMap[r.stock_number?.trim()];

      if (!existing) {
        await base44.entities.UnitCard.create(csvRecord);
        created++;
      } else {
        const { merged, changedFields } = mergeRecord(csvRecord, existing, overwriteAll);
        if (changedFields > 0) {
          await base44.entities.UnitCard.update(existing.id, merged);
          updated++;
          totalFieldsChanged += changedFields;
        } else {
          unchanged++;
        }
      }

      setProgress(Math.round(5 + ((i + 1) / total) * 90));
    }

    setProgress(100);
    setImportResult({ created, updated, unchanged, totalFieldsChanged, skipped: skippedRows });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200" style={{ backgroundColor: "#0D2137" }}>
          <div>
            <h2 className="text-base font-bold text-white">Import / Update Units from CSV</h2>
            <div className="flex items-center gap-2 mt-1">
              {[1, 2, 3, 4].map(s => (
                <span key={s} className={`text-xs px-2 py-0.5 rounded-full ${step === s ? "bg-red-600 text-white font-semibold" : step > s ? "bg-green-600 text-white" : "bg-white/20 text-white/60"}`}>
                  {s === 1 ? "Upload" : s === 2 ? "Map" : s === 3 ? "Preview" : "Import"}
                </span>
              ))}
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">

          {/* STEP 1: Upload */}
          {step === 1 && (
            <div>
              <p className="text-sm text-gray-600 mb-4">Upload a CSV. Existing units matched by <strong>stock_number</strong> will be updated; new stock numbers will be created.</p>
              <div
                className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${dragOver ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
              >
                <Upload className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                <p className="text-sm font-medium text-gray-700">Drag & drop a CSV file here</p>
                <p className="text-xs text-gray-400 mt-1">or click to browse</p>
                <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={e => handleFile(e.target.files[0])} />
              </div>
              <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
                <p className="text-xs font-semibold text-gray-600 mb-1">Expected columns (order doesn't matter):</p>
                <p className="text-xs text-gray-500 font-mono leading-relaxed">
                  stock_number, equipment_class, make, model, variant_trim, year, hours_mileage, serial_pin_vin, condition, fuel_type, location_lot_bay, source_type, source_name, current_status, acquisition_date, purchase_trade_value, target_list_price, general_notes, photo_folder
                </p>
              </div>
            </div>
          )}

          {/* STEP 2: Column Mapping */}
          {step === 2 && csvData && (
            <div>
              <p className="text-sm text-gray-600 mb-3">Review auto-mapped columns and adjust if needed. <strong>{csvData.rows.length}</strong> data rows detected.</p>
              <div className="mb-4 overflow-x-auto border border-gray-200 rounded">
                <table className="min-w-full text-xs divide-y divide-gray-100">
                  <thead className="bg-gray-50">
                    <tr>{csvData.headers.map(h => <th key={h} className="px-3 py-2 text-left text-gray-500 font-medium whitespace-nowrap">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {csvData.rows.slice(0, 5).map((row, i) => (
                      <tr key={i}>{csvData.headers.map(h => <td key={h} className="px-3 py-1.5 text-gray-700 whitespace-nowrap max-w-[160px] truncate">{row[h]}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
                {csvData.rows.length > 5 && <div className="px-3 py-1.5 text-xs text-gray-400 bg-gray-50 border-t border-gray-100">...and {csvData.rows.length - 5} more rows</div>}
              </div>
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Column Mapping</p>
              <div className="border border-gray-200 rounded divide-y divide-gray-100">
                {csvData.headers.map(h => (
                  <div key={h} className="flex items-center gap-4 px-4 py-2">
                    <div className="w-48 shrink-0"><span className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-700">{h}</span></div>
                    <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
                    <select
                      className="flex-1 text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={mapping[h] || "__skip__"}
                      onChange={e => setMapping(m => ({ ...m, [h]: e.target.value }))}
                    >
                      {UNIT_FIELDS.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Preview & Confirm */}
          {step === 3 && (
            <div className="space-y-4">
              {loadingExisting ? (
                <div className="text-center py-10 text-gray-400 text-sm">Checking existing inventory...</div>
              ) : (
                <>
                  {/* New / Update / Skip summary */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-green-700">{newRows.length}</div>
                      <div className="text-xs text-green-600 mt-0.5">New Units</div>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-blue-700">{updateRows.length}</div>
                      <div className="text-xs text-blue-600 mt-0.5">Updates (stock # matched)</div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-gray-500">{skippedRows}</div>
                      <div className="text-xs text-gray-500 mt-0.5">Skipped (no stock #)</div>
                    </div>
                  </div>

                  {/* Overwrite toggle */}
                  <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">Update mode</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {overwriteAll
                          ? "Overwrite all fields — CSV values replace existing data (blank CSV cells are ignored)"
                          : "Only fill empty fields — existing data is never overwritten"}
                      </p>
                    </div>
                    <button
                      onClick={() => setOverwriteAll(o => !o)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${overwriteAll ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300"}`}
                    >
                      {overwriteAll ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      {overwriteAll ? "Overwrite All" : "Fill Empty Only"}
                    </button>
                  </div>

                  {/* By Class */}
                  {Object.keys(classSummary).length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">By Equipment Class</p>
                      <div className="border border-gray-200 rounded divide-y divide-gray-100">
                        {Object.entries(classSummary).map(([cls, count]) => (
                          <div key={cls} className="flex items-center justify-between px-4 py-2 text-sm">
                            <span className="text-gray-700">{cls}</span>
                            <span className="font-semibold text-gray-900">{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Warnings */}
                  {(uniqueWarnings.length > 0 || dupeStocks.length > 0) && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-yellow-800 mb-1">Warnings (import will still proceed)</p>
                          <ul className="text-xs text-yellow-700 space-y-0.5 list-disc ml-3">
                            {uniqueWarnings.map((w, i) => <li key={i}>{w} — class will be left blank</li>)}
                            {dupeStocks.map((s, i) => <li key={`dup-${i}`}>Duplicate in file: "{s}" — last row wins</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* STEP 4: Progress & Results */}
          {step === 4 && (
            <div className="py-6">
              {!importResult ? (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-3 text-center">Processing {validRows.length} rows...</p>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
                    <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="text-xs text-gray-500 text-center">{progress}% complete</p>
                </div>
              ) : (
                <div className="text-center">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <p className="text-lg font-bold text-gray-900 mb-4">Import Complete!</p>
                  <div className="grid grid-cols-3 gap-3 mb-4 text-left max-w-md mx-auto">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                      <div className="text-xl font-bold text-green-700">{importResult.created}</div>
                      <div className="text-xs text-green-600 mt-0.5">Created</div>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                      <div className="text-xl font-bold text-blue-700">{importResult.updated}</div>
                      <div className="text-xs text-blue-600 mt-0.5">
                        Updated
                        {importResult.updated > 0 && <span className="block text-blue-500">({importResult.totalFieldsChanged} fields)</span>}
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-center">
                      <div className="text-xl font-bold text-gray-600">{importResult.unchanged}</div>
                      <div className="text-xs text-gray-500 mt-0.5">Unchanged</div>
                    </div>
                  </div>
                  {importResult.skipped > 0 && (
                    <p className="text-xs text-gray-400 mb-4">{importResult.skipped} row(s) skipped (no stock number)</p>
                  )}
                  <button
                    onClick={() => { onImportComplete(); onClose(); }}
                    className="px-6 py-2 text-sm font-semibold text-white rounded transition-colors"
                    style={{ backgroundColor: "#C0392B" }}
                  >
                    View Inventory →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {step < 4 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
            <button
              onClick={() => step > 1 ? setStep(s => s - 1) : onClose()}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded hover:bg-gray-100 transition-colors"
            >
              {step === 1 ? "Cancel" : "← Back"}
            </button>
            {step === 2 && (
              <button
                onClick={goToStep3}
                className="px-5 py-2 text-sm font-semibold text-white rounded transition-colors"
                style={{ backgroundColor: "#C0392B" }}
              >
                Preview Import →
              </button>
            )}
            {step === 3 && !loadingExisting && (
              <button
                onClick={handleImport}
                disabled={validRows.length === 0}
                className="px-5 py-2 text-sm font-semibold text-white rounded transition-colors disabled:opacity-50"
                style={{ backgroundColor: "#C0392B" }}
              >
                {newRows.length > 0 && updateRows.length > 0
                  ? `Create ${newRows.length} + Update ${updateRows.length} →`
                  : newRows.length > 0
                  ? `Create ${newRows.length} Units →`
                  : `Update ${updateRows.length} Units →`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}