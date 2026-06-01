import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Upload, X, CheckCircle, ArrowLeft, AlertTriangle } from "lucide-react";

const TRANSPORT_TYPES = ["Flatbed", "Lowboy", "Drive-In", "Tow", "Self-Delivered", "Other"];
const UNLOADING_METHODS = ["Self-Propelled", "Forklift", "Crane", "Skid", "Winch", "Other"];
const YES_NO_NA = ["Yes", "No", "N/A"];

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</label>
      {children}
    </div>
  );
}

function PhotoSlot({ label, value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    onChange(file_url);
    setUploading(false);
  };
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</label>
      {value ? (
        <div className="relative inline-block">
          <img src={value} alt={label} className="w-32 h-24 object-cover rounded border border-gray-200" />
          <button type="button" onClick={() => onChange("")} className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
            <X className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <label className={`flex flex-col items-center justify-center w-32 h-24 border-2 border-dashed rounded cursor-pointer transition-colors ${uploading ? "border-blue-300 bg-blue-50" : "border-gray-300 hover:border-gray-400"}`}>
          {uploading ? <span className="text-xs text-blue-500">Uploading...</span> : (<><Upload className="w-5 h-5 text-gray-400 mb-1" /><span className="text-xs text-gray-400">Tap to add</span></>)}
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} disabled={uploading} />
        </label>
      )}
    </div>
  );
}

function YesNoToggle({ field, value, onChange, options = ["Yes", "No"] }) {
  return (
    <div className="flex gap-2">
      {options.map(opt => (
        <button key={opt} type="button" onClick={() => onChange(opt)}
          className={`flex-1 py-2 rounded text-sm font-medium border transition-colors ${value === opt ? "bg-[#0D2137] text-white border-[#0D2137]" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}>
          {opt}
        </button>
      ))}
    </div>
  );
}

export default function ReceivingForm({ unit, onSuccess, onCancel }) {
  const inputCls = "w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500";
  const selectCls = inputCls + " bg-white";

  const [receivingId, setReceivingId] = useState(null);
  const [form, setForm] = useState({
    transport_type: "",
    carrier_name: "",
    bol_number: "",
    matches_description: "",
    mismatch_details: "",
    transport_damage: "No",
    damage_description: "",
    damage_photo_url: "",
    unloading_method: "",
    staging_location: "",
    keys_received: "",
    keys_count: "",
    remotes_received: "",
    manuals_received: "",
    loose_components_notes: "",
    arrival_photo_url: "",
    staged_photo_url: "",
  });
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [equipTypes, setEquipTypes] = useState([]);

  const set = (field) => (value) => setForm(f => ({ ...f, [field]: value }));
  const setVal = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  useEffect(() => {
    // Generate receiving ID on form open
    base44.functions.invoke("generateReceivingId", {}).then(res => {
      setReceivingId(res.data?.receiving_id || null);
    });
    Promise.all([
      base44.entities.EquipmentCategory.list(),
      base44.entities.EquipmentType.list(),
    ]).then(([cats, types]) => {
      setCategories(cats);
      setEquipTypes(types);
    });
  }, []);

  const categoryName = categories.find(c => c.id === unit?.equipment_category_id)?.name || "—";
  const typeName = equipTypes.find(t => t.id === unit?.equipment_type_id)?.name || "—";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!receivingId) return alert("Receiving ID not yet generated. Please wait.");
    setSaving(true);
    const user = await base44.auth.me().catch(() => null);

    // Save ReceivingRecord
    await base44.entities.ReceivingRecord.create({
      ...form,
      receiving_id: receivingId,
      receiving_date: new Date().toISOString(),
      received_by: user?.full_name || user?.email || "",
      status: form.matches_description === "No" || form.transport_damage === "Yes" ? "Discrepancy" : "Received",
      // Audit chain
      unit_card_id: unit.id,
      stock_number: unit.stock_number,
      po_number: unit.po_number || "",
      order_number: unit.order_number || "",
      // Unit details snapshot
      make: unit.make || "",
      model: unit.model || "",
      year: unit.year || null,
      serial_number: unit.serial_data?.primary_serial || unit.serial_data?.vin || "",
      equipment_category: categoryName,
      equipment_type: typeName,
      source_type: unit.source_type || "",
      source_name: unit.source_name || "",
      acquisition_cost: unit.purchase_trade_value || null,
      condition: unit.condition || "",
    });

    // Update UnitCard status to "Received" (it should already be, but ensure it)
    await base44.entities.UnitCard.update(unit.id, { current_status: "Received" });

    setSaving(false);
    onSuccess(receivingId);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-700 flex items-center gap-1 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h2 className="text-base font-bold text-gray-900">Receive Unit</h2>
        {receivingId && (
          <span className="ml-auto text-xs font-mono font-bold text-white bg-[#0D2137] px-3 py-1 rounded">
            {receivingId}
          </span>
        )}
      </div>

      {/* Unit Details — read only */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-xs font-bold text-blue-800 uppercase tracking-wide mb-3">Unit Details (from Unit Card)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-sm">
          <div><span className="text-xs text-blue-600 block">Stock #</span><span className="font-mono font-bold text-blue-900">{unit.stock_number || "—"}</span></div>
          <div><span className="text-xs text-blue-600 block">Make / Model</span><span className="font-medium">{[unit.make, unit.model].filter(Boolean).join(" ") || "—"}</span></div>
          <div><span className="text-xs text-blue-600 block">Year</span><span>{unit.year || "—"}</span></div>
          <div><span className="text-xs text-blue-600 block">Condition</span><span>{unit.condition || "—"}</span></div>
          <div><span className="text-xs text-blue-600 block">Category</span><span>{categoryName}</span></div>
          <div><span className="text-xs text-blue-600 block">Type</span><span>{typeName}</span></div>
          <div><span className="text-xs text-blue-600 block">Source</span><span>{unit.source_type || "—"}{unit.source_name ? ` · ${unit.source_name}` : ""}</span></div>
          <div><span className="text-xs text-blue-600 block">Acq. Cost</span><span>{unit.purchase_trade_value ? `$${Number(unit.purchase_trade_value).toLocaleString()}` : "—"}</span></div>
        </div>
      </div>

      {/* Document Links */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Document Links (Audit Chain)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-gray-50 rounded px-3 py-2">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wide">PO #</div>
            <div className="font-mono text-sm text-gray-800 mt-0.5">{unit.po_number || <span className="text-gray-400">—</span>}</div>
          </div>
          <div className="bg-gray-50 rounded px-3 py-2">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Order #</div>
            <div className="font-mono text-sm text-gray-800 mt-0.5">{unit.order_number || <span className="text-gray-400">—</span>}</div>
          </div>
          <div className="bg-gray-50 rounded px-3 py-2 border border-dashed border-gray-300">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Invoice #</div>
            <div className="text-sm text-gray-400 mt-0.5 italic">To be entered when received</div>
          </div>
        </div>
      </div>

      {/* Transport & Receiving */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Transport & Receiving Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Transport Type">
            <select className={selectCls} value={form.transport_type} onChange={setVal("transport_type")}>
              <option value="">Select...</option>
              {TRANSPORT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Carrier Name">
            <input className={inputCls} value={form.carrier_name} onChange={setVal("carrier_name")} placeholder="Carrier or driver name" />
          </Field>
          <Field label="Bill of Lading #">
            <input className={inputCls} value={form.bol_number} onChange={setVal("bol_number")} placeholder="BOL #" />
          </Field>
          <Field label="Unloading Method">
            <select className={selectCls} value={form.unloading_method} onChange={setVal("unloading_method")}>
              <option value="">Select...</option>
              {UNLOADING_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
          <Field label="Staging Location">
            <input className={inputCls} value={form.staging_location} onChange={setVal("staging_location")} placeholder="e.g. Lot A - Bay 3" />
          </Field>
        </div>
      </div>

      {/* Condition Check */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Condition Check</h3>
        <Field label="Unit matches expected description?">
          <YesNoToggle field="matches_description" value={form.matches_description} onChange={set("matches_description")} options={["Yes", "Partially", "No"]} />
        </Field>
        {(form.matches_description === "No" || form.matches_description === "Partially") && (
          <Field label="Mismatch Details">
            <textarea className={inputCls + " resize-none"} rows={2} value={form.mismatch_details} onChange={setVal("mismatch_details")} placeholder="Describe the discrepancy..." />
          </Field>
        )}
        <Field label="Transport damage found?">
          <YesNoToggle field="transport_damage" value={form.transport_damage} onChange={set("transport_damage")} options={["No", "Yes"]} />
        </Field>
        {form.transport_damage === "Yes" && (
          <div className="space-y-3 p-3 bg-red-50 border border-red-200 rounded">
            <div className="flex items-center gap-2 text-red-700 text-sm font-semibold">
              <AlertTriangle className="w-4 h-4" /> Damage Noted
            </div>
            <Field label="Damage Description">
              <textarea className={inputCls + " resize-none"} rows={2} value={form.damage_description} onChange={setVal("damage_description")} placeholder="Describe damage..." />
            </Field>
            <PhotoSlot label="Damage Photo" value={form.damage_photo_url} onChange={set("damage_photo_url")} />
          </div>
        )}
      </div>

      {/* Accessories */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Accessories & Documentation</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Field label="Keys Received">
              <YesNoToggle field="keys_received" value={form.keys_received} onChange={set("keys_received")} options={YES_NO_NA} />
            </Field>
            {form.keys_received === "Yes" && (
              <input className={inputCls + " mt-2"} type="number" min="1" value={form.keys_count} onChange={setVal("keys_count")} placeholder="How many keys?" />
            )}
          </div>
          <Field label="Remotes Received">
            <YesNoToggle field="remotes_received" value={form.remotes_received} onChange={set("remotes_received")} options={YES_NO_NA} />
          </Field>
          <Field label="Manuals Received">
            <YesNoToggle field="manuals_received" value={form.manuals_received} onChange={set("manuals_received")} options={YES_NO_NA} />
          </Field>
        </div>
        <Field label="Loose Components / Notes">
          <textarea className={inputCls + " resize-none"} rows={2} value={form.loose_components_notes} onChange={setVal("loose_components_notes")} placeholder="Any loose parts, attachments, or notes..." />
        </Field>
      </div>

      {/* Photos */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Arrival Photos</h3>
        <div className="flex gap-6 flex-wrap">
          <PhotoSlot label="Arrival Photo" value={form.arrival_photo_url} onChange={set("arrival_photo_url")} />
          <PhotoSlot label="Staged Location Photo" value={form.staged_photo_url} onChange={set("staged_photo_url")} />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving || !receivingId}
        className="w-full py-3 rounded-lg text-sm font-bold text-white transition-colors disabled:opacity-60"
        style={{ backgroundColor: "#C0392B" }}
      >
        {saving ? "Submitting..." : !receivingId ? "Generating ID..." : `Submit Receiving Record · ${receivingId}`}
      </button>
    </form>
  );
}