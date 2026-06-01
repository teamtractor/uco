import { useState } from "react";
import { Printer } from "lucide-react";

const DEFAULT = {
  printerName: "Brother QL-820NWB",
  connectionType: "Wi-Fi",
  printerIP: "",
  labelType: "DK-2212 (2.4\") Equipment",
  autoCut: true,
  printQuality: "Standard 300dpi",
};

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase text-[#64748B] tracking-wide mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none">
      <div onClick={() => onChange(!checked)}
        className={`w-10 h-6 rounded-full relative transition-colors ${checked ? "bg-[#0D2137]" : "bg-gray-200"}`}>
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? "left-5" : "left-1"}`} />
      </div>
      <span className="text-sm text-[#334155]">{label}</span>
    </label>
  );
}

export default function SettingsPrinter() {
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem("tr_printer_settings");
      return saved ? { ...DEFAULT, ...JSON.parse(saved) } : DEFAULT;
    } catch { return DEFAULT; }
  });
  const [saved, setSaved] = useState(false);
  const [testPrinting, setTestPrinting] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    localStorage.setItem("tr_printer_settings", JSON.stringify(form));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTestPrint = () => {
    setTestPrinting(true);
    const win = window.open("", "", "width=300,height=400");
    win.document.write(`<!DOCTYPE html><html><body style="font-family:Arial;text-align:center;padding:20px;">
      <h2 style="font-size:14px;font-weight:bold;">TRACTOR RANCH</h2>
      <hr/>
      <p style="font-size:10px;margin:8px 0;">TEST PRINT</p>
      <p style="font-size:9px;color:#666;">${form.printerName}</p>
      <p style="font-size:9px;color:#666;">${form.labelType}</p>
      <p style="font-size:9px;color:#666;">${new Date().toLocaleString()}</p>
    </body></html>`);
    win.document.close();
    setTimeout(() => { win.print(); setTestPrinting(false); }, 300);
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-6">
      <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider">Printer Configuration</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Printer Name">
          <input value={form.printerName} onChange={e => set("printerName", e.target.value)} className="input-field" />
        </Field>
        <Field label="Connection Type">
          <select value={form.connectionType} onChange={e => set("connectionType", e.target.value)} className="input-field">
            {["Wi-Fi", "Ethernet", "USB"].map(o => <option key={o}>{o}</option>)}
          </select>
        </Field>
        <Field label="Printer IP Address">
          <input value={form.printerIP} onChange={e => set("printerIP", e.target.value)}
            placeholder="192.168.1.100" className="input-field" />
        </Field>
        <Field label="Currently Loaded Label">
          <select value={form.labelType} onChange={e => set("labelType", e.target.value)} className="input-field">
            <option>DK-2212 (2.4") Equipment</option>
            <option>DK-2211 (1.1") Parts</option>
          </select>
        </Field>
        <Field label="Print Quality">
          <select value={form.printQuality} onChange={e => set("printQuality", e.target.value)} className="input-field">
            <option>Standard 300dpi</option>
            <option>High 600dpi</option>
          </select>
        </Field>
        <div className="flex items-end pb-1">
          <Toggle checked={form.autoCut} onChange={v => set("autoCut", v)} label="Auto-Cut after each label" />
        </div>
      </div>

      <div className="flex gap-3 pt-2 flex-wrap">
        <button onClick={handleSave}
          className="px-6 py-2.5 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] transition-colors">
          {saved ? "✓ Saved" : "Save Printer Settings"}
        </button>
        <button onClick={handleTestPrint} disabled={testPrinting}
          className="flex items-center gap-2 px-5 py-2.5 border border-[#0D2137] text-[#0D2137] text-sm font-semibold rounded-lg hover:bg-[#EFF6FF] disabled:opacity-60 transition-colors">
          <Printer className="w-4 h-4" />
          {testPrinting ? "Printing…" : "Test Print"}
        </button>
      </div>
    </div>
  );
}