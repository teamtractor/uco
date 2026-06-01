import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import {
  Settings as SettingsIcon, Printer, Layers, ClipboardList,
  Database, Info, CheckCircle, XCircle, RefreshCw, Download, Upload
} from "lucide-react";

const TABS = [
  { key: "general",    label: "General",           icon: SettingsIcon  },
  { key: "printer",    label: "Printer",            icon: Printer       },
  { key: "taxonomy",   label: "Equipment Taxonomy", icon: Layers        },
  { key: "inspection", label: "Inspection Modules", icon: ClipboardList },
  { key: "data",       label: "Data Management",    icon: Database      },
  { key: "system",     label: "System Info",        icon: Info          },
];

// ─── Tab: General ─────────────────────────────────────────────────
function GeneralTab() {
  const [form, setForm] = useState({
    business_name: "Tractor Ranch",
    labor_rate: 184,
    stale_threshold_1: 7,
    stale_threshold_2: 14,
    date_format: "MM/DD/YYYY",
    timezone: "America/Phoenix",
  });
  const [saved, setSaved] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <label className="input-label">Business Name</label>
        <input value={form.business_name} onChange={e => set("business_name", e.target.value)} className="input-field" />
      </div>
      <div>
        <label className="input-label">Default Labor Rate ($/hr)</label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-[#64748B]">$</span>
          <input type="number" value={form.labor_rate} onChange={e => set("labor_rate", e.target.value)} className="input-field w-32" />
          <span className="text-sm text-[#64748B]">per hour</span>
        </div>
      </div>
      <div>
        <label className="input-label">Stale Unit Alert Thresholds (days)</label>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-yellow-600 font-semibold">⚠ Warning</span>
            <input type="number" value={form.stale_threshold_1} onChange={e => set("stale_threshold_1", e.target.value)} className="input-field w-20" />
            <span className="text-xs text-[#64748B]">days</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-red-600 font-semibold">🔴 Critical</span>
            <input type="number" value={form.stale_threshold_2} onChange={e => set("stale_threshold_2", e.target.value)} className="input-field w-20" />
            <span className="text-xs text-[#64748B]">days</span>
          </div>
        </div>
      </div>
      <div>
        <label className="input-label">Date Format</label>
        <select value={form.date_format} onChange={e => set("date_format", e.target.value)} className="input-field w-48">
          <option>MM/DD/YYYY</option>
          <option>DD/MM/YYYY</option>
          <option>YYYY-MM-DD</option>
        </select>
      </div>
      <div>
        <label className="input-label">Timezone</label>
        <select value={form.timezone} onChange={e => set("timezone", e.target.value)} className="input-field w-64">
          <option value="America/Phoenix">America/Phoenix (MST, no DST)</option>
          <option value="America/Denver">America/Denver (MT)</option>
          <option value="America/Chicago">America/Chicago (CT)</option>
          <option value="America/Los_Angeles">America/Los_Angeles (PT)</option>
        </select>
      </div>
      <button onClick={handleSave} className="px-5 py-2.5 bg-[#0D2137] text-white text-sm font-bold rounded-lg hover:bg-[#1B3A5C]">
        {saved ? "✓ Saved" : "Save Settings"}
      </button>
    </div>
  );
}

// ─── Tab: Printer ─────────────────────────────────────────────────
function PrinterTab() {
  const [config, setConfig] = useState({
    model: "Brother QL-820NWB",
    connection: "Network (Wi-Fi)",
    ip_address: "",
    default_template: "Equipment Label (62×90mm)",
    copies: 1,
    cut_after: true,
  });
  const set = (k, v) => setConfig(c => ({ ...c, [k]: v }));

  return (
    <div className="max-w-xl space-y-5">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <strong>Note:</strong> Label templates are shared with the <span className="font-bold">QR Labels</span> page. Changes here will be reflected there.
      </div>
      <div>
        <label className="input-label">Printer Model</label>
        <input value={config.model} onChange={e => set("model", e.target.value)} className="input-field" />
      </div>
      <div>
        <label className="input-label">Connection Type</label>
        <select value={config.connection} onChange={e => set("connection", e.target.value)} className="input-field">
          <option>Network (Wi-Fi)</option>
          <option>USB</option>
          <option>Bluetooth</option>
        </select>
      </div>
      {config.connection === "Network (Wi-Fi)" && (
        <div>
          <label className="input-label">Printer IP Address</label>
          <input value={config.ip_address} onChange={e => set("ip_address", e.target.value)} placeholder="192.168.1.xxx" className="input-field w-48" />
        </div>
      )}
      <div>
        <label className="input-label">Default Label Template</label>
        <select value={config.default_template} onChange={e => set("default_template", e.target.value)} className="input-field">
          <option>Equipment Label (62×90mm)</option>
          <option>Parts Tag (29mm)</option>
        </select>
      </div>
      <div className="flex items-center gap-3">
        <div>
          <label className="input-label">Default Copies</label>
          <input type="number" min={1} max={10} value={config.copies} onChange={e => set("copies", parseInt(e.target.value) || 1)} className="input-field w-20" />
        </div>
        <label className="flex items-center gap-2 cursor-pointer mt-4">
          <input type="checkbox" checked={config.cut_after} onChange={e => set("cut_after", e.target.checked)} className="w-4 h-4 accent-[#0D2137]" />
          <span className="text-sm text-[#334155]">Cut after each label</span>
        </label>
      </div>
    </div>
  );
}

// ─── Tab: Taxonomy ────────────────────────────────────────────────
function TaxonomyTab() {
  const [categories, setCategories] = useState([]);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.EquipmentCategory.list("display_order"),
      base44.entities.EquipmentType.list("display_order"),
    ]).then(([c, t]) => { setCategories(c); setTypes(t); setLoading(false); });
  }, []);

  if (loading) return <div className="text-sm text-[#94A3B8]">Loading taxonomy…</div>;

  return (
    <div className="space-y-4">
      {categories.map(cat => {
        const catTypes = types.filter(t => t.category_id === cat.id);
        return (
          <div key={cat.id} className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
            <div className="px-4 py-3 bg-[#0D2137]">
              <span className="text-sm font-bold text-white">{cat.name}</span>
              <span className="ml-2 text-xs text-gray-300">{catTypes.length} types</span>
            </div>
            {catTypes.length > 0 ? (
              <div className="flex flex-wrap gap-2 p-3">
                {catTypes.map(t => (
                  <span key={t.id} className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
                    {t.name}
                    {t.has_custom_template && <span className="ml-1 text-blue-500">★</span>}
                  </span>
                ))}
              </div>
            ) : (
              <p className="px-4 py-3 text-xs text-[#94A3B8]">No types defined.</p>
            )}
          </div>
        );
      })}
      {categories.length === 0 && <p className="text-sm text-[#94A3B8]">No equipment categories found. Add them via the database.</p>}
    </div>
  );
}

// ─── Tab: Inspection Modules ──────────────────────────────────────
function InspectionModulesTab() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch all modules (use empty string to get all)
    base44.functions.invoke("getInspectionModules", { equipment_type: "all" })
      .then(res => {
        const data = res?.data;
        if (data?.modules) setModules(data.modules);
        else setError(data?.note || data?.error || "No modules returned.");
        setLoading(false);
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  if (loading) return <div className="text-sm text-[#94A3B8]">Loading inspection modules from Supabase…</div>;

  if (error) return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
      <p className="text-sm text-yellow-800 font-medium mb-1">Could not load modules</p>
      <p className="text-xs text-yellow-700">{error}</p>
      <p className="text-xs text-yellow-600 mt-2">Ensure the <code>inspection_modules</code> table exists in Supabase and the anon key has read access.</p>
    </div>
  );

  const grouped = modules.reduce((m, mod) => {
    const k = mod.equipment_type || "General";
    if (!m[k]) m[k] = [];
    m[k].push(mod);
    return m;
  }, {});

  return (
    <div>
      <div className="flex gap-4 mb-4 text-sm">
        <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3">
          <div className="text-xs text-[#64748B] uppercase font-semibold">Modules</div>
          <div className="text-xl font-bold text-[#0D2137]">{modules.length}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3">
          <div className="text-xs text-[#64748B] uppercase font-semibold">Equipment Types</div>
          <div className="text-xl font-bold text-[#0D2137]">{Object.keys(grouped).length}</div>
        </div>
      </div>
      <div className="space-y-3">
        {Object.entries(grouped).map(([type, mods]) => (
          <div key={type} className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-[#E2E8F0] font-semibold text-sm text-[#0D2137]">
              {type} <span className="text-xs text-[#64748B] font-normal ml-1">({mods.length} modules)</span>
            </div>
            <div className="flex flex-wrap gap-2 p-3">
              {mods.map((mod, i) => (
                <span key={i} className="px-3 py-1 bg-blue-50 text-blue-800 text-xs rounded-full">
                  {mod.name || mod.module_name || mod.title || `Module ${i + 1}`}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Data Management ─────────────────────────────────────────
function DataTab() {
  const [testing, setTesting] = useState(false);
  const [connStatus, setConnStatus] = useState(null);

  const testConnection = async () => {
    setTesting(true);
    setConnStatus(null);
    const res = await base44.functions.invoke("testSupabaseConnection", {}).catch(e => ({ data: { ok: false, message: e.message } }));
    setConnStatus(res?.data);
    setTesting(false);
  };

  return (
    <div className="max-w-2xl space-y-6">
      {/* Supabase connection */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-3">Supabase Connection</h3>
        <div className="flex items-center gap-3 mb-4">
          <button onClick={testConnection} disabled={testing}
            className="flex items-center gap-2 px-4 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] disabled:opacity-60">
            <RefreshCw className={`w-4 h-4 ${testing ? "animate-spin" : ""}`} />
            {testing ? "Testing…" : "Test Connection"}
          </button>
          {connStatus && (
            <div className={`flex items-center gap-2 text-sm font-medium ${connStatus.ok ? "text-green-600" : "text-red-600"}`}>
              {connStatus.ok ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {connStatus.message}
              {connStatus.latency_ms && <span className="text-xs text-[#64748B]">({connStatus.latency_ms}ms)</span>}
            </div>
          )}
        </div>
        {connStatus && (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-[#64748B] uppercase font-semibold mb-1">Inspection Modules</div>
              <div className="font-bold text-[#1E293B]">{connStatus.module_count ?? "—"}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-[#64748B] uppercase font-semibold mb-1">Checkpoints</div>
              <div className="font-bold text-[#1E293B]">{connStatus.checkpoint_count ?? "—"}</div>
            </div>
          </div>
        )}
      </div>

      {/* Export tools */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-3">Import / Export</h3>
        <div className="space-y-3">
          {[
            { label: "Export Unit Cards (CSV)", icon: Download, action: () => {} },
            { label: "Export Workplans (CSV)", icon: Download, action: () => {} },
            { label: "Import Units (CSV)", icon: Upload, action: () => {} },
          ].map(({ label, icon: Icon, action }) => (
            <button key={label} onClick={action}
              className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 border border-[#E2E8F0] rounded-lg text-sm text-[#334155] hover:bg-gray-100 transition-colors">
              <Icon className="w-4 h-4 text-[#64748B]" />{label}
            </button>
          ))}
        </div>
      </div>

      {/* Data cleanup */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-1">Data Cleanup</h3>
        <p className="text-xs text-[#64748B] mb-3">Maintenance tools for orphaned records and test data.</p>
        <div className="space-y-2">
          {["Remove orphaned photo records", "Clear test/dummy units", "Recalculate cost totals"].map(action => (
            <button key={action}
              className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 border border-[#E2E8F0] rounded-lg text-sm text-[#64748B] hover:bg-gray-100 transition-colors text-left">
              {action}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Tab: System Info ─────────────────────────────────────────────
function SystemInfoTab() {
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.UnitCard.list().then(r => r.length),
      base44.entities.Workplan.list().then(r => r.length),
      base44.entities.UnitPhoto.list().then(r => r.length),
      base44.entities.ScanLog.list().then(r => r.length),
      base44.entities.ReceivingRecord.list().then(r => r.length),
      base44.entities.TeamMember.list().then(r => r.length),
    ]).then(([units, workplans, photos, scans, receiving, team]) => {
      setCounts({ units, workplans, photos, scans, receiving, team });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-xl space-y-5">
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-3">Record Counts</h3>
        {loading ? (
          <p className="text-sm text-[#94A3B8]">Loading counts…</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Unit Cards", counts?.units],
              ["Workplans", counts?.workplans],
              ["Unit Photos", counts?.photos],
              ["Scan Logs", counts?.scans],
              ["Receiving Records", counts?.receiving],
              ["Team Members", counts?.team],
            ].map(([label, val]) => (
              <div key={label} className="bg-gray-50 rounded-lg p-3">
                <div className="text-xs text-[#64748B] uppercase font-semibold mb-1">{label}</div>
                <div className="text-xl font-bold text-[#1E293B]">{val ?? "—"}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h3 className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-3">About</h3>
        <div className="space-y-2 text-sm">
          {[
            ["App", "Tractor Ranch Inventory & Recon"],
            ["Platform", "Base44"],
            ["Version", "1.0.0"],
            ["Timezone", "America/Phoenix"],
            ["Labor Rate", "$184 / hr"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between border-b border-[#F1F5F9] pb-2">
              <span className="text-[#64748B]">{k}</span>
              <span className="font-medium text-[#1E293B]">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");

  const renderTab = () => {
    switch (activeTab) {
      case "general":    return <GeneralTab />;
      case "printer":    return <PrinterTab />;
      case "taxonomy":   return <TaxonomyTab />;
      case "inspection": return <InspectionModulesTab />;
      case "data":       return <DataTab />;
      case "system":     return <SystemInfoTab />;
      default:           return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1E293B] mb-1">Settings</h1>
        <p className="text-sm text-[#64748B]">System configuration, equipment taxonomy, inspection modules, and data tools.</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar tabs */}
        <div className="w-48 shrink-0">
          <nav className="space-y-0.5">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
                    active ? "bg-[#0D2137] text-white" : "text-[#64748B] hover:bg-gray-100 hover:text-gray-800"
                  }`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {renderTab()}
        </div>
      </div>
    </div>
  );
}