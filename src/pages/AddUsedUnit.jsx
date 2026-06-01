import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AirtableService } from "@/lib/airtableService";
import { ArrowLeft, AlertCircle, CheckCircle, Loader2, Search } from "lucide-react";

function Field({ label, required, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

const INPUT = "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200";
const SELECT = "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white";

const REQUIRED_FIELDS = ["Make", "Model", "Serial / PIN / VIN", "Product Type", "Product Category", "Acquisition Source", "Acquisition Date", "Purchase Cost", "Status", "Location / Bay / Position"];

export default function AddUsedUnit() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    "Make": "", "Model": "", "Serial / PIN / VIN": "", "Product Type": "", "Product Category": "",
    "Acquisition Source": "", "Acquisition Date": "", "Purchase Cost": "", "Status": "",
    "Location / Bay / Position": "", "Year": "", "Hours at Acquisition": "", "Current Hours": "",
    "Mileage": "", "Seller / Source Name": "", "Title Status": "", "Overall Condition": "",
    "Visual Condition": "", "Functional Condition": "", "Missing Components": "",
    "Est. Recon Budget": "", "Notes": "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [dupCheck, setDupCheck] = useState(null); // null | "checking" | { found: false } | { found: true, records: [] }
  const [dupDismissed, setDupDismissed] = useState(false);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const checkDuplicate = async () => {
    const serial = form["Serial / PIN / VIN"].trim();
    if (!serial) { setDupCheck({ found: false }); return true; }
    setDupCheck("checking");
    try {
      const result = await AirtableService.findBySerial(serial);
      const records = result.records || [];
      if (records.length > 0) {
        setDupCheck({ found: true, records });
        return false;
      }
      setDupCheck({ found: false });
      return true;
    } catch {
      setDupCheck({ found: false });
      return true;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validate required fields
    const missing = REQUIRED_FIELDS.filter(f => !form[f]?.trim());
    if (missing.length > 0) {
      setError(`Please fill in required fields: ${missing.join(", ")}`);
      return;
    }

    // Duplicate check (unless already dismissed)
    if (!dupDismissed) {
      const noDup = await checkDuplicate();
      if (!noDup) return; // show dup UI, let user decide
    }

    // Submit
    setSubmitting(true);
    try {
      const fields = {};
      Object.entries(form).forEach(([k, v]) => {
        if (v?.trim()) {
          // Convert numeric-looking fields
          if (["Purchase Cost", "Est. Recon Budget", "Year", "Current Hours", "Hours at Acquisition", "Mileage"].includes(k)) {
            const num = parseFloat(v.replace(/[^0-9.]/g, ""));
            if (!isNaN(num)) { fields[k] = num; return; }
          }
          fields[k] = v.trim();
        }
      });
      const created = await AirtableService.createUnit(fields);
      navigate(`/UsedUnitDetail?id=${created.id}`);
    } catch (e) {
      console.error("Create error:", e);
      setError(e.message || "Failed to create unit. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 pb-12">
      <button onClick={() => navigate("/UsedInventory")} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-4">
        <ArrowLeft className="w-4 h-4" /> Used Inventory
      </button>
      <h1 className="text-xl font-bold text-gray-900 mb-1">Add Used Unit</h1>
      <p className="text-sm text-gray-500 mb-6">Creates a new record in Airtable TR_Units.</p>

      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-4">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
        </div>
      )}

      {/* Duplicate Warning */}
      {dupCheck && dupCheck !== "checking" && dupCheck.found && !dupDismissed && (
        <div className="p-4 bg-yellow-50 border border-yellow-300 rounded-lg mb-4 space-y-3">
          <div className="flex items-start gap-2 text-yellow-800">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <strong className="block">Possible duplicate detected!</strong>
              <p className="text-sm mt-0.5">A unit with Serial/VIN <strong>{form["Serial / PIN / VIN"]}</strong> already exists in Airtable:</p>
            </div>
          </div>
          {dupCheck.records.map(r => (
            <div key={r.id} className="bg-white border border-yellow-200 rounded-lg p-3 flex items-center justify-between gap-3">
              <div className="text-sm">
                <div className="font-semibold text-gray-800">
                  {[r.fields?.["Year"], r.fields?.["Make"], r.fields?.["Model"]].filter(Boolean).join(" ")}
                </div>
                <div className="text-xs text-gray-500 font-mono">STK# {r.fields?.["Stock #"]} · {r.fields?.["Status"]}</div>
              </div>
              <button
                onClick={() => navigate(`/UsedUnitDetail?id=${r.id}`)}
                className="shrink-0 text-sm px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Open Unit
              </button>
            </div>
          ))}
          <div className="flex gap-3 pt-1">
            <button
              onClick={() => { setDupDismissed(true); setDupCheck(null); }}
              className="text-sm px-4 py-2 border border-yellow-400 text-yellow-800 rounded-lg hover:bg-yellow-100"
            >
              Create Anyway (Not a Duplicate)
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Required Fields */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 border-b border-gray-100 pb-2">Required Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Make" required>
              <input className={INPUT} value={form["Make"]} onChange={set("Make")} placeholder="e.g. KIOTI" />
            </Field>
            <Field label="Model" required>
              <input className={INPUT} value={form["Model"]} onChange={set("Model")} placeholder="e.g. CK3520" />
            </Field>
            <Field label="Serial / PIN / VIN" required>
              <div className="relative">
                <input className={INPUT} value={form["Serial / PIN / VIN"]} onChange={set("Serial / PIN / VIN")} placeholder="Primary identifier" />
              </div>
            </Field>
            <Field label="Year">
              <input className={INPUT} value={form["Year"]} onChange={set("Year")} placeholder="2022" type="number" />
            </Field>
            <Field label="Product Type" required>
              <input className={INPUT} value={form["Product Type"]} onChange={set("Product Type")} placeholder="e.g. Tractor" />
            </Field>
            <Field label="Product Category" required>
              <input className={INPUT} value={form["Product Category"]} onChange={set("Product Category")} placeholder="e.g. Agricultural Equipment" />
            </Field>
            <Field label="Status" required>
              <select className={SELECT} value={form["Status"]} onChange={set("Status")}>
                <option value="">Select Status</option>
                <option>Intake Needed</option>
                <option>Inspection Needed</option>
                <option>Recon Needed</option>
                <option>In Recon</option>
                <option>Ready for Photos</option>
                <option>Ready for Sale</option>
                <option>Listed</option>
              </select>
            </Field>
            <Field label="Location / Bay / Position" required>
              <input className={INPUT} value={form["Location / Bay / Position"]} onChange={set("Location / Bay / Position")} placeholder="e.g. Lot A - Bay 3" />
            </Field>
            <Field label="Acquisition Source" required>
              <select className={SELECT} value={form["Acquisition Source"]} onChange={set("Acquisition Source")}>
                <option value="">Select Source</option>
                <option>Trade-In</option>
                <option>Auction</option>
                <option>Wholesale Purchase</option>
                <option>Consignment</option>
                <option>Customer Direct</option>
                <option>Dealer Trade</option>
                <option>Repo</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Acquisition Date" required>
              <input className={INPUT} type="date" value={form["Acquisition Date"]} onChange={set("Acquisition Date")} />
            </Field>
            <Field label="Purchase Cost" required>
              <input className={INPUT} value={form["Purchase Cost"]} onChange={set("Purchase Cost")} placeholder="0.00" type="number" step="0.01" />
            </Field>
            <Field label="Seller / Source Name">
              <input className={INPUT} value={form["Seller / Source Name"]} onChange={set("Seller / Source Name")} placeholder="Name or company" />
            </Field>
          </div>
        </div>

        {/* Optional Fields */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 border-b border-gray-100 pb-2">Optional Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Hours at Acquisition">
              <input className={INPUT} value={form["Hours at Acquisition"]} onChange={set("Hours at Acquisition")} placeholder="0" type="number" />
            </Field>
            <Field label="Current Hours">
              <input className={INPUT} value={form["Current Hours"]} onChange={set("Current Hours")} placeholder="0" type="number" />
            </Field>
            <Field label="Mileage">
              <input className={INPUT} value={form["Mileage"]} onChange={set("Mileage")} placeholder="0" type="number" />
            </Field>
            <Field label="Title Status">
              <select className={SELECT} value={form["Title Status"]} onChange={set("Title Status")}>
                <option value="">Select</option>
                <option>Clean</option>
                <option>Salvage</option>
                <option>Branded</option>
                <option>Pending</option>
                <option>Bonded</option>
                <option>N/A</option>
              </select>
            </Field>
            <Field label="Overall Condition">
              <select className={SELECT} value={form["Overall Condition"]} onChange={set("Overall Condition")}>
                <option value="">Select</option>
                <option>Excellent</option>
                <option>Good</option>
                <option>Fair</option>
                <option>Poor</option>
                <option>As-Is</option>
              </select>
            </Field>
            <Field label="Visual Condition">
              <input className={INPUT} value={form["Visual Condition"]} onChange={set("Visual Condition")} placeholder="Cosmetic assessment" />
            </Field>
            <Field label="Functional Condition">
              <input className={INPUT} value={form["Functional Condition"]} onChange={set("Functional Condition")} placeholder="Operational assessment" />
            </Field>
            <Field label="Est. Recon Budget">
              <input className={INPUT} value={form["Est. Recon Budget"]} onChange={set("Est. Recon Budget")} placeholder="0.00" type="number" step="0.01" />
            </Field>
          </div>
          <Field label="Missing Components">
            <textarea className={INPUT} rows={2} value={form["Missing Components"]} onChange={set("Missing Components")} placeholder="List any missing components..." />
          </Field>
          <Field label="Notes">
            <textarea className={INPUT} rows={3} value={form["Notes"]} onChange={set("Notes")} placeholder="Additional notes, history, observations..." />
          </Field>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => navigate("/UsedInventory")}
            className="px-4 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || (dupCheck === "checking")}
            className="flex items-center gap-2 px-6 py-2 bg-[#C0392B] text-white text-sm font-semibold rounded-lg hover:bg-red-700 disabled:opacity-60"
          >
            {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : dupCheck === "checking" ? <><Loader2 className="w-4 h-4 animate-spin" /> Checking duplicates...</> : "Create Unit in Airtable"}
          </button>
        </div>
      </form>
    </div>
  );
}