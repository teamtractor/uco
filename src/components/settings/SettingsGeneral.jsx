import { useState } from "react";

const DEFAULT = {
  businessName: "Tractor Ranch",
  dba: "Team Tractor & Equipment Corp",
  location: "Phoenix, AZ",
  laborRate: 184,
  stalledDays: 7,
  criticalStalledDays: 14,
  dateFormat: "MM/DD/YYYY",
  timezone: "America/Phoenix",
};

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase text-[#64748B] tracking-wide mb-1.5">{label}</label>
      {children}
    </div>
  );
}

export default function SettingsGeneral() {
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem("tr_general_settings");
      return saved ? { ...DEFAULT, ...JSON.parse(saved) } : DEFAULT;
    } catch { return DEFAULT; }
  });
  const [saved, setSaved] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    localStorage.setItem("tr_general_settings", JSON.stringify(form));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-6">
      <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider">Business Information</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Business Name">
          <input value={form.businessName} onChange={e => set("businessName", e.target.value)}
            className="input-field" readOnly />
        </Field>
        <Field label="DBA">
          <input value={form.dba} onChange={e => set("dba", e.target.value)}
            className="input-field" readOnly />
        </Field>
        <Field label="Location">
          <input value={form.location} onChange={e => set("location", e.target.value)}
            className="input-field" readOnly />
        </Field>
        <Field label="Labor Rate ($/hr)">
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-[#64748B] text-sm">$</span>
            <input type="number" value={form.laborRate} onChange={e => set("laborRate", Number(e.target.value))}
              className="input-field pl-7" />
          </div>
        </Field>
      </div>

      <div className="border-t border-[#F1F5F9] pt-5">
        <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-4">Alert Thresholds</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Stalled Unit Alert (days)">
            <div className="relative">
              <input type="number" value={form.stalledDays} onChange={e => set("stalledDays", Number(e.target.value))}
                className="input-field pr-14" />
              <span className="absolute right-3 top-2.5 text-xs text-[#94A3B8]">days</span>
            </div>
          </Field>
          <Field label="Critical Stall Alert (days)">
            <div className="relative">
              <input type="number" value={form.criticalStalledDays} onChange={e => set("criticalStalledDays", Number(e.target.value))}
                className="input-field pr-14" />
              <span className="absolute right-3 top-2.5 text-xs text-[#94A3B8]">days</span>
            </div>
          </Field>
        </div>
      </div>

      <div className="border-t border-[#F1F5F9] pt-5">
        <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-4">Regional</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Date Format">
            <select value={form.dateFormat} onChange={e => set("dateFormat", e.target.value)} className="input-field">
              <option>MM/DD/YYYY</option>
              <option>DD/MM/YYYY</option>
              <option>YYYY-MM-DD</option>
            </select>
          </Field>
          <Field label="Timezone">
            <select value={form.timezone} onChange={e => set("timezone", e.target.value)} className="input-field">
              <option value="America/Phoenix">America/Phoenix (MST)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
              <option value="America/Denver">America/Denver (MST)</option>
              <option value="America/Chicago">America/Chicago (CST)</option>
              <option value="America/New_York">America/New_York (EST)</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="pt-2">
        <button onClick={handleSave}
          className="px-6 py-2.5 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] transition-colors">
          {saved ? "✓ Settings Saved" : "Save Settings"}
        </button>
      </div>
    </div>
  );
}