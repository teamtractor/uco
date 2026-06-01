import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { Tag, Settings, ChevronDown, ChevronUp, Printer, Search, X, CheckSquare, Square, Clock, AlertCircle } from "lucide-react";
import { generateQrDataUrl, buildLabelHtml, buildPrintDocument, PRINT_THERMAL_CSS, LABEL_CSS } from "../components/unitcard/QRLabel";

// QR size configs
const EQUIP_SIZES = [
  { label: "Small",  px: 60 },
  { label: "Medium", px: 90 },
  { label: "Large",  px: 120 },
  { label: "XL",     px: 150 },
];
const PARTS_SIZES = [
  { label: "Small",  px: 40 },
  { label: "Medium", px: 60 },
  { label: "Large",  px: 80 },
];

// ─── Small preview of the 62mm×90mm thermal label ───────────────────────────
function LabelPreview({ unit, size = "equipment", qrPx }) {
  const [qrDataUrl, setQrDataUrl] = useState(null);

  useEffect(() => {
    if (!unit?.id && !unit?.qr_code_id) return;
    // Use unit.id if available (real DB record), fall back for preview-only dummy objects
    const idForQr = unit.id || unit.qr_code_id;
    generateQrDataUrl(idForQr, qrPx).then(setQrDataUrl);
  }, [unit?.id, unit?.qr_code_id, qrPx]);

  if (size === "parts") {
    const labelH = Math.max(87, qrPx + 14);
    const labelW = Math.max(153, qrPx + 80);
    return (
      <div>
        <div style={{ width: labelW, height: labelH, border: "1px solid #ccc", background: "#fff", display: "flex", alignItems: "center", padding: "4px 6px", gap: 6, borderRadius: 4, flexShrink: 0 }}>
          {qrDataUrl
            ? <img src={qrDataUrl} style={{ width: qrPx, height: qrPx, flexShrink: 0, imageRendering: "crisp-edges" }} alt="QR" />
            : <div style={{ width: qrPx, height: qrPx, background: "#f0f0f0", flexShrink: 0, borderRadius: 2 }} />
          }
          <div style={{ flex: 1, overflow: "hidden" }}>
            <div style={{ fontFamily: "Arial", fontSize: 8, fontWeight: "bold", lineHeight: 1.2 }}>
              {unit?.stock_number ? `STK# ${unit.stock_number}` : unit?.qr_code_id || "—"}
            </div>
            <div style={{ fontFamily: "Arial", fontSize: 6.5, color: "#333", lineHeight: 1.2, marginTop: 2 }}>
              {[unit?.year, unit?.make, unit?.model].filter(Boolean).join(" ") || "—"}
            </div>
          </div>
        </div>
        <div className="mt-2 text-xs text-gray-400 italic">QR should be scannable from 12 inches with a phone camera</div>
      </div>
    );
  }

  // Equipment label — preview of 62mm×90mm
  const previewW = 228;
  const previewH = Math.max(186, qrPx + 80);
  return (
    <div>
      <div style={{ width: previewW, height: previewH, border: "1px solid #ccc", background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", borderRadius: 4, overflow: "hidden", flexShrink: 0 }}>
        <div style={{ width: "100%", background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 10 }}>
          <div style={{ fontFamily: "Arial", fontWeight: "bold", fontSize: 11, letterSpacing: "0.08em" }}>TRACTOR RANCH</div>
          <div style={{ width: "85%", height: 1.5, background: "#000", marginTop: 5 }} />
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {qrDataUrl
            ? <img src={qrDataUrl} style={{ width: qrPx, height: qrPx, imageRendering: "crisp-edges" }} alt="QR" />
            : <div style={{ width: qrPx, height: qrPx, background: "#f0f0f0", borderRadius: 2 }} />
          }
        </div>
        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: 10, gap: 2 }}>
          <div style={{ fontFamily: "Arial", fontWeight: "bold", fontSize: 12, letterSpacing: "0.04em" }}>
            {unit?.stock_number ? `STK# ${unit.stock_number}` : unit?.qr_code_id || "—"}
          </div>
          <div style={{ fontFamily: "Arial", fontSize: 8, color: "#333" }}>
            {[unit?.year, unit?.make, unit?.model].filter(Boolean).join(" ").toUpperCase() || "—"}
          </div>
        </div>
      </div>
      <div className="mt-2 text-xs text-gray-400 italic">QR should be scannable from 12 inches with a phone camera</div>
    </div>
  );
}

// ─── QR Size Slider ────────────────────────────────────────────────────────────
function QrSizeSlider({ sizes, value, onChange }) {
  const idx = sizes.findIndex(s => s.px === value);
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">QR Code Size</span>
        <span className="text-xs font-bold text-[#0D2137]">{sizes[idx]?.label || ""} ({value}px)</span>
      </div>
      <input
        type="range"
        min={0}
        max={sizes.length - 1}
        step={1}
        value={idx < 0 ? 0 : idx}
        onChange={e => onChange(sizes[parseInt(e.target.value)].px)}
        className="w-full accent-[#0D2137]"
      />
      <div className="flex justify-between mt-0.5">
        {sizes.map(s => (
          <span key={s.px} className="text-[10px] text-gray-400">{s.label}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Toggle switch ────────────────────────────────────────────────────────────
function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <div
        onClick={() => onChange(!checked)}
        className={`w-9 h-5 rounded-full relative transition-colors ${checked ? "bg-[#0D2137]" : "bg-gray-200"}`}
      >
        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? "left-4" : "left-0.5"}`} />
      </div>
      <span className="text-xs text-[#334155]">{label}</span>
    </label>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
function Section({ title, children, collapsible = false, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm mb-5">
      <div
        className={`flex items-center justify-between px-5 py-4 ${collapsible ? "cursor-pointer hover:bg-gray-50" : ""}`}
        onClick={collapsible ? () => setOpen(o => !o) : undefined}
      >
        <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider">{title}</h2>
        {collapsible && (open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />)}
      </div>
      {(!collapsible || open) && (
        <div className="px-5 pb-5">{children}</div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function QRLabels() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Printer config
  const [printerName, setPrinterName] = useState("Brother QL-820NWB");
  const [connectionType, setConnectionType] = useState("Wi-Fi");
  const [printerIP, setPrinterIP] = useState("");
  const [labelType, setLabelType] = useState("DK-2212 2.4\" Equipment");
  const [autoCut, setAutoCut] = useState(true);
  const [printerSaved, setPrinterSaved] = useState(false);

  // QR code sizes (persisted)
  const [equipQrPx, setEquipQrPx] = useState(() => {
    const saved = localStorage.getItem("qr_equip_px");
    return saved ? parseInt(saved) : 120;
  });
  const [partsQrPx, setPartsQrPx] = useState(() => {
    const saved = localStorage.getItem("qr_parts_px");
    return saved ? parseInt(saved) : 60;
  });

  const handleEquipQrPx = (px) => { setEquipQrPx(px); localStorage.setItem("qr_equip_px", px); };
  const handlePartsQrPx = (px) => { setPartsQrPx(px); localStorage.setItem("qr_parts_px", px); };

  // Label template options
  const [equipOpts, setEquipOpts] = useState({ header: true, makeModel: true, type: true, serial: true });
  const [partsOpts, setPartsOpts] = useState({ header: false, makeModel: true, type: false, serial: false });

  // Quick print
  const [quickSearch, setQuickSearch] = useState("");
  const [quickSelected, setQuickSelected] = useState(null);
  const [printing, setPrinting] = useState(false);

  // Batch print
  const [batchSearch, setBatchSearch] = useState("");
  const [batchFilterStatus, setBatchFilterStatus] = useState("All");
  const [batchSelectedIds, setBatchSelectedIds] = useState([]);

  // History tab
  const [historyTab, setHistoryTab] = useState("missing"); // 'history' | 'missing'

  useEffect(() => {
    base44.entities.UnitCard.list().then(u => {
      setUnits(u);
      setLoading(false);
    });
  }, []);

  const quickResults = useMemo(() => {
    if (!quickSearch.trim()) return [];
    const q = quickSearch.toLowerCase();
    return units.filter(u =>
      u.stock_number?.toLowerCase().includes(q) ||
      u.make?.toLowerCase().includes(q) ||
      u.model?.toLowerCase().includes(q) ||
      u.qr_code_id?.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [units, quickSearch]);

  const batchFiltered = useMemo(() => {
    let data = [...units].filter(u => u.qr_code_id);
    if (batchFilterStatus !== "All") data = data.filter(u => u.current_status === batchFilterStatus);
    if (batchSearch.trim()) {
      const q = batchSearch.toLowerCase();
      data = data.filter(u =>
        u.stock_number?.toLowerCase().includes(q) ||
        u.make?.toLowerCase().includes(q) ||
        u.model?.toLowerCase().includes(q)
      );
    }
    return data;
  }, [units, batchFilterStatus, batchSearch]);

  const missingLabels = useMemo(() => units.filter(u => !u.qr_sticker_printed && u.qr_code_id), [units]);
  const printHistory = useMemo(() => units.filter(u => u.qr_sticker_printed), [units]);

  const handlePrintUnit = async (unit, size = "equipment") => {
    if (!unit?.qr_code_id) return;
    setPrinting(true);
    const printPx = size === "parts" ? partsQrPx : equipQrPx;
    const qrUrl = await generateQrDataUrl(unit.id, printPx);
    const labelHtml = buildLabelHtml(unit, qrUrl);
    const doc = buildPrintDocument(labelHtml, PRINT_THERMAL_CSS);
    const win = window.open("", "", "width=300,height=400");
    win.document.write(doc);
    win.document.close();
    setTimeout(() => { win.print(); setPrinting(false); }, 300);
    // Mark as printed
    await base44.entities.UnitCard.update(unit.id, {
      qr_sticker_printed: true,
      qr_sticker_printed_date: new Date().toISOString(),
    });
    setUnits(prev => prev.map(u => u.id === unit.id ? { ...u, qr_sticker_printed: true } : u));
  };

  const handleBatchPrint = async () => {
    const toPrint = batchFiltered.filter(u => batchSelectedIds.includes(u.id));
    if (!toPrint.length) return;
    setPrinting(true);
    let labelsHtml = "";
    for (const unit of toPrint) {
      const qrUrl = await generateQrDataUrl(unit.id, equipQrPx);
      labelsHtml += buildLabelHtml(unit, qrUrl);
    }
    const doc = buildPrintDocument(labelsHtml, PRINT_THERMAL_CSS);
    const win = window.open("", "", "width=400,height=600");
    win.document.write(doc);
    win.document.close();
    setTimeout(() => { win.print(); setPrinting(false); }, 300);
    await Promise.all(toPrint.map(u => base44.entities.UnitCard.update(u.id, {
      qr_sticker_printed: true,
      qr_sticker_printed_date: new Date().toISOString(),
    })));
    setUnits(prev => prev.map(u => batchSelectedIds.includes(u.id) ? { ...u, qr_sticker_printed: true } : u));
    setBatchSelectedIds([]);
  };

  const statuses = ["Received", "In Inspection", "In Recon", "Retail Ready", "Listed-Active", "Under Contract", "Sold", "Wholesale"];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1E293B] mb-1">QR Label Control Center</h1>
        <p className="text-sm text-[#64748B]">Configure printer, preview label templates, print individual or batch labels.</p>
      </div>

      {/* ── Section 1: Printer Configuration ── */}
      <Section title="Printer Configuration" collapsible defaultOpen={false}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="input-label">Printer Name</label>
            <input value={printerName} onChange={e => setPrinterName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="input-label">Connection Type</label>
            <select value={connectionType} onChange={e => setConnectionType(e.target.value)} className="input-field">
              {["Wi-Fi", "Ethernet", "USB"].map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Printer IP Address</label>
            <input value={printerIP} onChange={e => setPrinterIP(e.target.value)} placeholder="192.168.1.100" className="input-field" />
          </div>
          <div>
            <label className="input-label">Currently Loaded Label</label>
            <select value={labelType} onChange={e => setLabelType(e.target.value)} className="input-field">
              <option>DK-2212 2.4" Equipment</option>
              <option>DK-2211 1.1" Parts</option>
            </select>
          </div>
          <div className="flex items-center gap-3 pt-5">
            <Toggle checked={autoCut} onChange={setAutoCut} label="Auto-Cut" />
          </div>
        </div>
        <div className="mt-4">
          <button
            onClick={() => { setPrinterSaved(true); setTimeout(() => setPrinterSaved(false), 2000); }}
            className="px-5 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] transition-colors"
          >
            {printerSaved ? "✓ Saved" : "Save Printer Settings"}
          </button>
        </div>
      </Section>

      {/* ── Section 2: Label Templates ── */}
      <Section title="Label Templates">
        <div className="flex flex-col sm:flex-row gap-8">
          {/* Equipment Label */}
          <div className="flex-1">
            <div className="text-sm font-semibold text-[#1E293B] mb-3">Equipment Label (DK-2212 2.4")</div>
            <LabelPreview unit={{ stock_number: "STK-001", make: "JOHN DEERE", model: "5075E", year: 2022, qr_code_id: "TR-STK-001" }} size="equipment" qrPx={equipQrPx} />
            <QrSizeSlider sizes={EQUIP_SIZES} value={equipQrPx} onChange={handleEquipQrPx} />
            <div className="mt-3 space-y-2">
              <Toggle checked={equipOpts.header} onChange={v => setEquipOpts(o => ({ ...o, header: v }))} label="Show header" />
              <Toggle checked={equipOpts.makeModel} onChange={v => setEquipOpts(o => ({ ...o, makeModel: v }))} label="Show Make / Model" />
              <Toggle checked={equipOpts.type} onChange={v => setEquipOpts(o => ({ ...o, type: v }))} label="Show Type" />
              <Toggle checked={equipOpts.serial} onChange={v => setEquipOpts(o => ({ ...o, serial: v }))} label="Show Serial" />
            </div>
          </div>
          {/* Parts Tag */}
          <div className="flex-1">
            <div className="text-sm font-semibold text-[#1E293B] mb-3">Parts Tag (DK-2211 1.1")</div>
            <LabelPreview unit={{ stock_number: "PRT-042", make: "CAT", model: "Filter Kit", year: null, qr_code_id: "TR-PRT-042" }} size="parts" qrPx={partsQrPx} />
            <QrSizeSlider sizes={PARTS_SIZES} value={partsQrPx} onChange={handlePartsQrPx} />
            <div className="mt-3 space-y-2">
              <Toggle checked={partsOpts.header} onChange={v => setPartsOpts(o => ({ ...o, header: v }))} label="Show header" />
              <Toggle checked={partsOpts.makeModel} onChange={v => setPartsOpts(o => ({ ...o, makeModel: v }))} label="Show Make / Model" />
              <Toggle checked={partsOpts.type} onChange={v => setPartsOpts(o => ({ ...o, type: v }))} label="Show Type" />
              <Toggle checked={partsOpts.serial} onChange={v => setPartsOpts(o => ({ ...o, serial: v }))} label="Show Serial" />
            </div>
          </div>
        </div>
      </Section>

      {/* ── Section 3: Quick Print ── */}
      <Section title="Quick Print — Single Unit">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#94A3B8]" />
          <input
            value={quickSearch}
            onChange={e => { setQuickSearch(e.target.value); setQuickSelected(null); }}
            placeholder="Search by stock #, make, model…"
            className="w-full pl-9 pr-4 py-2.5 border border-[#E2E8F0] rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
          />
          {quickSearch && <button onClick={() => { setQuickSearch(""); setQuickSelected(null); }} className="absolute right-3 top-2.5 text-gray-400"><X className="w-4 h-4" /></button>}
        </div>

        {/* Search results */}
        {quickSearch && !quickSelected && quickResults.length > 0 && (
          <div className="border border-[#E2E8F0] rounded-lg overflow-hidden mb-4">
            {quickResults.map(u => (
              <button key={u.id} onClick={() => { setQuickSelected(u); setQuickSearch(""); }}
                className="w-full text-left px-4 py-2.5 hover:bg-[#F8FAFC] border-b border-[#F1F5F9] last:border-0 transition-colors">
                <span className="font-mono font-bold text-[#0D2137] text-sm mr-3">{u.stock_number || u.qr_code_id}</span>
                <span className="text-xs text-[#64748B]">{[u.year, u.make, u.model].filter(Boolean).join(" ")}</span>
                {!u.qr_code_id && <span className="ml-2 text-xs text-red-500">No QR assigned</span>}
              </button>
            ))}
          </div>
        )}
        {quickSearch && !quickSelected && quickResults.length === 0 && (
          <p className="text-sm text-[#94A3B8] mb-4">No units found.</p>
        )}

        {quickSelected && (
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <LabelPreview unit={quickSelected} size="equipment" />
            <div className="flex-1">
              <div className="mb-1 font-semibold text-[#1E293B]">{quickSelected.stock_number || quickSelected.qr_code_id}</div>
              <div className="text-sm text-[#64748B] mb-4">{[quickSelected.year, quickSelected.make, quickSelected.model].filter(Boolean).join(" ")}</div>
              {quickSelected.qr_code_id ? (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handlePrintUnit(quickSelected, "equipment")}
                    disabled={printing}
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] disabled:opacity-60 transition-colors"
                  >
                    <Printer className="w-4 h-4" /> Print Equipment Label (2.4")
                  </button>
                  <button
                    onClick={() => handlePrintUnit(quickSelected, "parts")}
                    disabled={printing}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white border border-[#E2E8F0] text-[#334155] text-sm font-semibold rounded-lg hover:bg-gray-50 disabled:opacity-60 transition-colors"
                  >
                    <Printer className="w-4 h-4" /> Print Parts Tag (1.1")
                  </button>
                </div>
              ) : (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  No QR code assigned to this unit. Assign a stock number first.
                </div>
              )}
              <button onClick={() => setQuickSelected(null)} className="mt-3 text-xs text-[#94A3B8] hover:text-gray-600">
                ← Search again
              </button>
            </div>
          </div>
        )}
      </Section>

      {/* ── Section 4: Batch Print ── */}
      <Section title="Batch Print">
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#94A3B8]" />
            <input value={batchSearch} onChange={e => setBatchSearch(e.target.value)} placeholder="Filter units…"
              className="w-full pl-9 pr-4 py-2.5 border border-[#E2E8F0] rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137]" />
          </div>
          <select value={batchFilterStatus} onChange={e => setBatchFilterStatus(e.target.value)}
            className="text-sm border border-[#E2E8F0] rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-1 focus:ring-[#0D2137]">
            <option value="All">All Statuses</option>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
          <button
            onClick={() => setBatchSelectedIds(batchFiltered.map(u => u.id))}
            className="px-4 py-2 text-sm text-[#0D2137] border border-[#0D2137] rounded-lg hover:bg-blue-50 transition-colors"
          >
            Select All ({batchFiltered.length})
          </button>
          {batchSelectedIds.length > 0 && (
            <button
              onClick={handleBatchPrint}
              disabled={printing}
              className="flex items-center gap-2 px-5 py-2 bg-[#C0392B] text-white text-sm font-semibold rounded-lg hover:bg-[#a93226] disabled:opacity-60 transition-colors"
            >
              <Printer className="w-4 h-4" /> Print {batchSelectedIds.length} Label{batchSelectedIds.length !== 1 ? "s" : ""}
            </button>
          )}
        </div>

        {loading ? (
          <p className="text-sm text-[#94A3B8]">Loading units…</p>
        ) : (
          <div className="border border-[#E2E8F0] rounded-lg overflow-hidden max-h-72 overflow-y-auto">
            {batchFiltered.length === 0 ? (
              <p className="text-center py-8 text-sm text-[#94A3B8]">No units with QR codes found.</p>
            ) : batchFiltered.map(u => {
              const sel = batchSelectedIds.includes(u.id);
              return (
                <div key={u.id}
                  onClick={() => setBatchSelectedIds(ids => sel ? ids.filter(i => i !== u.id) : [...ids, u.id])}
                  className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer border-b border-[#F1F5F9] last:border-0 transition-colors ${sel ? "bg-blue-50" : "hover:bg-[#F8FAFC]"}`}
                >
                  {sel ? <CheckSquare className="w-4 h-4 text-[#0D2137] shrink-0" /> : <Square className="w-4 h-4 text-gray-300 shrink-0" />}
                  <span className="font-mono font-bold text-[#0D2137] text-sm w-28 shrink-0">{u.stock_number || u.qr_code_id}</span>
                  <span className="text-xs text-[#64748B] flex-1">{[u.year, u.make, u.model].filter(Boolean).join(" ")}</span>
                  {u.qr_sticker_printed
                    ? <span className="text-xs text-green-600 font-medium shrink-0">✓ Printed</span>
                    : <span className="text-xs text-orange-500 font-medium shrink-0">Not printed</span>
                  }
                </div>
              );
            })}
          </div>
        )}
      </Section>

      {/* ── Section 5: Print History + Missing Labels ── */}
      <Section title="Print History &amp; Missing Labels">
        <div className="flex border-b border-[#E2E8F0] mb-4 -mx-5 px-5">
          {[
            { key: "missing", label: "Missing Labels", icon: AlertCircle, count: missingLabels.length },
            { key: "history", label: "Print History", icon: Clock, count: printHistory.length },
          ].map(tab => (
            <button key={tab.key} onClick={() => setHistoryTab(tab.key)}
              className={`flex items-center gap-2 pb-3 px-3 mr-2 text-sm font-medium border-b-2 transition-colors ${historyTab === tab.key ? "border-[#0D2137] text-[#0D2137]" : "border-transparent text-[#64748B] hover:text-gray-800"}`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
              <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${historyTab === tab.key ? "bg-[#0D2137] text-white" : "bg-gray-100 text-gray-600"}`}>{tab.count}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-sm text-[#94A3B8]">Loading…</p>
        ) : historyTab === "missing" ? (
          missingLabels.length === 0 ? (
            <p className="text-sm text-green-600 font-medium">✓ All QR-enabled units have been printed.</p>
          ) : (
            <div className="border border-[#E2E8F0] rounded-lg overflow-hidden max-h-64 overflow-y-auto">
              {missingLabels.map(u => (
                <div key={u.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-[#F1F5F9] last:border-0 hover:bg-[#F8FAFC]">
                  <AlertCircle className="w-4 h-4 text-orange-500 shrink-0" />
                  <span className="font-mono font-bold text-[#0D2137] text-sm w-28 shrink-0">{u.stock_number || u.qr_code_id}</span>
                  <span className="text-xs text-[#64748B] flex-1">{[u.year, u.make, u.model].filter(Boolean).join(" ")}</span>
                  <button onClick={() => handlePrintUnit(u, "equipment")} disabled={printing}
                    className="px-3 py-1 text-xs bg-[#0D2137] text-white rounded-md hover:bg-[#1B3A5C] disabled:opacity-60 transition-colors">
                    <Printer className="w-3 h-3 inline mr-1" />Print
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          printHistory.length === 0 ? (
            <p className="text-sm text-[#94A3B8]">No labels printed yet.</p>
          ) : (
            <div className="border border-[#E2E8F0] rounded-lg overflow-hidden max-h-64 overflow-y-auto">
              {printHistory.map(u => (
                <div key={u.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-[#F1F5F9] last:border-0 hover:bg-[#F8FAFC]">
                  <span className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                    <span className="text-white text-xs font-bold">✓</span>
                  </span>
                  <span className="font-mono font-bold text-[#0D2137] text-sm w-28 shrink-0">{u.stock_number || u.qr_code_id}</span>
                  <span className="text-xs text-[#64748B] flex-1">{[u.year, u.make, u.model].filter(Boolean).join(" ")}</span>
                  <span className="text-xs text-[#94A3B8] shrink-0">
                    {u.qr_sticker_printed_date ? new Date(u.qr_sticker_printed_date).toLocaleDateString() : "—"}
                  </span>
                  <button onClick={() => handlePrintUnit(u, "equipment")} disabled={printing}
                    className="px-3 py-1 text-xs border border-[#E2E8F0] text-[#64748B] rounded-md hover:bg-gray-50 disabled:opacity-60 transition-colors">
                    Reprint
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </Section>
    </div>
  );
}