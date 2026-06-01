import { ClipboardList } from "lucide-react";

export default function Step3InventoryEntry({ unit, form, onChange }) {
  const set = (field) => (e) => onChange({ ...form, [field]: e.target.value });

  return (
    <div>
      <h3 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-1 flex items-center gap-2">
        <ClipboardList className="w-4 h-4" /> Enter Into Inventory
      </h3>
      <p className="text-xs text-[#64748B] mb-5">
        Verify the unit matches the card. Confirm or update key data fields.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Field label="Make">
          <input className="input" value={form.make} onChange={set("make")} placeholder={unit.make || "e.g. John Deere"} />
        </Field>
        <Field label="Model">
          <input className="input" value={form.model} onChange={set("model")} placeholder={unit.model || "e.g. 310L"} />
        </Field>
        <Field label="Year">
          <input className="input" value={form.year} onChange={set("year")} type="number" placeholder={unit.year || "e.g. 2019"} />
        </Field>
        <Field label="Serial # / VIN">
          <input className="input font-mono" value={form.serial} onChange={set("serial")} placeholder="Primary serial number" />
        </Field>
        <Field label="Engine Serial">
          <input className="input font-mono" value={form.engine_serial} onChange={set("engine_serial")} placeholder="Engine serial" />
        </Field>
        <Field label="Hour Meter">
          <input className="input" value={form.hour_meter} onChange={set("hour_meter")} placeholder="e.g. 2,340 hrs" />
        </Field>
        <Field label="Odometer (if applicable)">
          <input className="input" value={form.odometer} onChange={set("odometer")} placeholder="e.g. 45,000 mi" />
        </Field>
        <Field label="Color">
          <input className="input" value={form.color} onChange={set("color")} placeholder="e.g. Yellow / Green" />
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Configuration Details (cab, loader, attachments, etc.)">
          <textarea
            className="input resize-none"
            rows={3}
            value={form.config_notes}
            onChange={set("config_notes")}
            placeholder="e.g. Open ROPS, 84in bucket, no cab, 4WD"
          />
        </Field>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#64748B] uppercase tracking-wide mb-1">{label}</label>
      {children}
      <style>{`.input { width: 100%; border: 1px solid #E2E8F0; border-radius: 0.5rem; padding: 0.375rem 0.625rem; font-size: 0.875rem; outline: none; transition: border-color 0.15s; } .input:focus { border-color: #0D2137; box-shadow: 0 0 0 1px #0D2137; }`}</style>
    </div>
  );
}