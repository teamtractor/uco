import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import QRCode from "qrcode";
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle, ChevronDown, Loader2, Printer, QrCode, Tag } from "lucide-react";
import { findBestEquipmentTypeMatch } from "@/lib/equipmentTypeAliases";
import { generateQrDataUrl, buildLabelHtml, buildPrintDocument, PRINT_THERMAL_CSS } from "../components/unitcard/QRLabel";
import MakeModelLookup from "../components/unitcard/MakeModelLookup";

// ─── Constants ───────────────────────────────────────────────

const EQUIPMENT_FAMILIES = [
  "AERIAL LIFTS | EQUIPMENT",
  "AGGREGATE | MATERIALS PROCESSING",
  "AGRICULTURAL EQUIPMENT",
  "AIR CONDITIONING | HEAT | VENTILATION",
  "AIR EQUIPMENT | TOOLS",
  "ASPHALT | PAVING | ROAD EQUIPMENT",
  "ATTACHMENTS | IMPLEMENTS | WORK TOOLS",
  "COMPACTION EQUIPMENT",
  "CONCRETE EQUIPMENT",
  "CRANES | LIFTING EQUIPMENT",
  "DRILLING | BORING | PILE EQUIPMENT",
  "ENGINES",
  "EXCAVATING | DIGGING| EARTHMOVING",
  "FORKLIFTS | TELEHANDERS | MATERIAL HANDLING",
  "GENERATORS | POWER EQUIPMENT",
  "LANDSCAPE | GROUNDS | TREE CARE",
  "LIGHTING | SECURITY | SITE CONTROL",
  "MARINE POWER | EQUIPMENT",
  "OIL FIELD EQUIPMENT",
  "STRUCTURES | STORAGE | SITE SERVICES",
  "SWEEPERS | CLEANING | MAINTENANCE",
  "TANKS | PUMPS | FLUID HANDLING",
  "TOOLS",
  "TREE | FORESTRY | CLEARING EQUIPMENT",
  "TRUCKS | TRAILERS | TRANSPORT",
  "UTILITY | PASSENGER VEHICLES",
  "WELDING | FABRICATION | METAL WORKING",
];

const SOURCE_TYPES = [
  "New Equipment OEM Order",
  "Customer Trade-In",
  "Auction Purchase",
  "Wholesale Dealer Purchase",
  "Demo-Internal",
  "Consignment",
];

const FLOORPLAN_LENDERS = ["AFC", "NextGear", "None"];
const CONDITIONS = ["New", "Used", "CPO", "Demo"];

// ─── Helpers ─────────────────────────────────────────────────
const today = () => new Date().toISOString().split("T")[0];

const fmt = (n) =>
  n ? "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 0 }) : "—";

function CurrencyInput({ value, onChange, placeholder = "$0" }) {
  const [display, setDisplay] = useState(value ? Number(value).toLocaleString() : "");

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    setDisplay(raw);
    onChange(raw ? parseFloat(raw) : "");
  };

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
      <input
        type="text"
        inputMode="decimal"
        className="w-full pl-7 pr-3 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] bg-white"
        placeholder={placeholder}
        value={display}
        onChange={handleChange}
      />
    </div>
  );
}

// ─── Searchable Dropdown (fixed-position portal) ──────────────
function SearchableDropdown({ value, onChange, options, placeholder, disabled }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [rect, setRect] = useState(null);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => { if (!open) setQuery(""); }, [open]);

  const openDropdown = () => {
    if (inputRef.current) setRect(inputRef.current.getBoundingClientRect());
    setOpen(true);
    setQuery("");
  };

  const filtered = options.filter((o) =>
    o.toLowerCase().includes(query.toLowerCase())
  );

  const displayVal = open ? query : value || "";

  return (
    <div ref={wrapRef}>
      <input
        ref={inputRef}
        type="text"
        className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] disabled:bg-gray-50 disabled:text-gray-400"
        placeholder={disabled ? "—" : placeholder}
        value={displayVal}
        disabled={disabled}
        onChange={(e) => { setQuery(e.target.value); if (!open) openDropdown(); }}
        onFocus={openDropdown}
      />
      {open && filtered.length > 0 && rect && (
        <div
          style={{
            position: "fixed",
            zIndex: 99999,
            top: rect.bottom + 4,
            left: rect.left,
            width: rect.width,
            maxHeight: "400px",
            overflowY: "auto",
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
          }}
        >
          {filtered.map((o) => (
            <div
              key={o}
              className="px-4 py-2.5 text-sm hover:bg-blue-50 cursor-pointer border-b border-gray-50 last:border-0"
              onMouseDown={() => { onChange(o); setOpen(false); setQuery(""); }}
            >
              {o}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Field Label ──────────────────────────────────────────────
function Label({ children }) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
      {children}
    </label>
  );
}

// ─── Step indicator ───────────────────────────────────────────
function StepIndicator({ step }) {
  const steps = ["Source & Acquisition", "Unit Identification", "Confirm & Create"];
  return (
    <div className="flex items-center gap-0 mb-8">
      {steps.map((label, i) => {
        const num = i + 1;
        const active = step === num;
        const done = step > num;
        return (
          <div key={num} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  done
                    ? "bg-green-500 text-white"
                    : active
                    ? "bg-[#0D2137] text-white"
                    : "bg-gray-200 text-gray-400"
                }`}
              >
                {done ? <CheckCircle className="w-5 h-5" /> : num}
              </div>
              <span
                className={`mt-1.5 text-xs font-medium text-center leading-tight ${
                  active ? "text-[#0D2137]" : done ? "text-green-600" : "text-gray-400"
                }`}
                style={{ maxWidth: 90 }}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-5 transition-all ${
                  step > num ? "bg-green-400" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Inline classified badge ──────────────────────────────────
function ClassifiedBadge({ type }) {
  if (!type) return null;
  return (
    <div className="mt-2 flex items-center gap-1.5 text-sm text-green-700 font-semibold">
      <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
      Classified: {type}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────
function SpecField({ field, value, onChange }) {
  const cls = "w-full text-sm border border-gray-300 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]";
  const ftype = field.field_type;
  if (ftype === "boolean") return (
    <div>
      <Label>{field.field_label}</Label>
      <select className={cls}
        value={value === true ? "true" : value === false ? "false" : ""}
        onChange={e => { const v = e.target.value; onChange(v === "true" ? true : v === "false" ? false : ""); }}>
        <option value="">Select...</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    </div>
  );
  if (ftype === "select") return (
    <div>
      <Label>{field.field_label}</Label>
      <select className={cls} value={value ?? ""} onChange={e => onChange(e.target.value)}>
        <option value="">Select...</option>
        {(field.options || []).map(o => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
  return (
    <div>
      <Label>{field.field_label}</Label>
      <input
        type={ftype === "number" ? "number" : ftype === "date" ? "date" : "text"}
        value={value ?? ""}
        onChange={e => onChange(ftype === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
        className={cls}
        placeholder={field.field_label}
      />
    </div>
  );
}

export default function CreateUnit() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [creating, setCreating] = useState(false);

  // Step 1: Source & Acquisition
  const [sourceType, setSourceType] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [sourceDoc, setSourceDoc] = useState("");
  const [acquisitionDate, setAcquisitionDate] = useState(today());
  const [acquisitionCost, setAcquisitionCost] = useState("");
  const [transportCost, setTransportCost] = useState("");
  const [floorplanLender, setFloorplanLender] = useState("");

  // Step 2: Unit Identification - NEW WATERFALL
  const [equipment_family, setEquipmentFamily] = useState("");
  const [equipment_type_name, setEquipmentTypeName] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [classifiedMeta, setClassifiedMeta] = useState(null);
  const [autoClassified, setAutoClassified] = useState(false);
  const [templateMatch, setTemplateMatch] = useState(null);
  const [templateFields, setTemplateFields] = useState([]);
  const [specData, setSpecData] = useState({});
  const [year, setYear] = useState("");
  const [condition, setCondition] = useState("Used");
  const [color, setColor] = useState("");
  // serialized: null = not chosen, true = serialized, false = non-serialized
  const [isSerialized, setIsSerialized] = useState(null);
  // hasSerial: null = not chosen, true = has serial now, false = not yet
  const [hasSerial, setHasSerial] = useState(null);
  const [serialNumber, setSerialNumber] = useState("");
  const [tempReference, setTempReference] = useState("");
  const [lotNumber, setLotNumber] = useState("");

  // Step 3: Confirm

  // Post-creation state
  const [createdUnit, setCreatedUnit] = useState(null);
  const [assignedStockNumber, setAssignedStockNumber] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [printingEquip, setPrintingEquip] = useState(false);
  const [printingParts, setPrintingParts] = useState(false);



  // Generate lot number when non-serialized is selected
  useEffect(() => {
    if (isSerialized === false && !lotNumber) {
      const year = new Date().getFullYear();
      base44.entities.UnitCard.list("-created_date", 1).then((units) => {
        // Count non-serialized units to generate sequential number
        const existing = units.filter(u => u.serial_data?.lot_number);
        // Simple approach: use total UnitCard count + timestamp suffix for uniqueness
        base44.entities.UnitCard.list("-created_date", 9999).then((all) => {
          const lotUnits = all.filter(u => u.serial_data?.lot_number);
          const seq = String(lotUnits.length + 1).padStart(4, "0");
          setLotNumber(`LOT-${year}-${seq}`);
        });
      });
    }
    if (isSerialized !== false) setLotNumber("");
  }, [isSerialized]);

  // WATERFALL: Template resolves when Equipment Type changes
  useEffect(() => {
    if (!equipment_type_name) {
      setTemplateMatch(null);
      setTemplateFields([]);
      return;
    }
    (async () => {
      const all = await base44.entities.EquipmentType.list("name", 500);
      const match = findBestEquipmentTypeMatch(equipment_type_name, all);
      setTemplateMatch(match || null);
      if (match) {
        const fields = await base44.entities.EquipmentTypeField.filter({ equipment_type_id: match.id }, "display_order", 200);
        setTemplateFields(fields.sort((a, b) => (a.display_order || 0) - (b.display_order || 0)));
      } else {
        setTemplateFields([]);
      }
    })();
  }, [equipment_type_name]);

  const handleAutoClassify = (family, type, makeVal, modelVal, metadata) => {
    setEquipmentFamily(family);
    setEquipmentTypeName(type);
    setMake(makeVal);
    setModel(modelVal);
    setClassifiedMeta(metadata);
    setAutoClassified(true);
  };

  // Resolve type_id from template match
  const resolveIds = () => {
    if (templateMatch) return { catId: null, typeId: templateMatch.id };
    return { catId: null, typeId: null };
  };

  const totalCost =
    (parseFloat(acquisitionCost) || 0) + (parseFloat(transportCost) || 0);

  const handleCreate = async () => {
    setCreating(true);
    const { catId, typeId } = resolveIds();

    const sourceTypeMap = {
      "New Equipment OEM Order": "Other",
      "Customer Trade-In": "Trade-In",
      "Auction Purchase": "Auction",
      "Wholesale Dealer Purchase": "Wholesale Purchase",
      "Demo-Internal": "Other",
      "Consignment": "Consignment",
    };

    // Build serial_data based on serialization path
    let serialEntry = undefined;
    if (isSerialized === true && hasSerial === true && serialNumber) {
      serialEntry = { primary_serial: serialNumber, vin: serialNumber };
    } else if (isSerialized === true && hasSerial === false) {
      serialEntry = {
        serial_pending: true,
        temp_reference: tempReference || undefined,
      };
    } else if (isSerialized === false && lotNumber) {
      serialEntry = { lot_number: lotNumber, is_non_serialized: true };
    }

    // 1. Generate next stock number
    const stockRes = await base44.functions.invoke("generateStockNumber", {});
    const nextStockNumber = stockRes.data?.stock_number;
    if (!nextStockNumber) {
      alert("Failed to generate stock number: " + (stockRes.data?.error || "Unknown error"));
      setCreating(false);
      return;
    }

    const data = {
      source_type: sourceTypeMap[sourceType] || sourceType,
      source_name: sourceName || undefined,
      acquisition_date: acquisitionDate || undefined,
      purchase_trade_value: acquisitionCost ? parseFloat(acquisitionCost) : undefined,
      transport_cost: transportCost ? parseFloat(transportCost) : undefined,
      floorplan_lender: floorplanLender || undefined,
      equipment_type_id: typeId || undefined,
      // Canonical fields from taxonomy
      equipment_family: equipment_family || undefined,
      equipment_type_name: equipment_type_name || undefined,
      make: make || undefined,
      model: model || undefined,
      spec_data: Object.keys(specData).length > 0 ? specData : undefined,
      config_data: {
        equipment_family: equipment_family || undefined,
        equipment_type: equipment_type_name || undefined,
        make: make || undefined,
        model: model || undefined,
        make_model_key: classifiedMeta?.make_model_key || undefined,
      },
      current_status: "Received",
      milestone_received: true,
      // Stock + QR assigned together as a paired event
      stock_number: nextStockNumber,
      qr_code_id: `TR-${nextStockNumber}`,
      qr_generated_date: new Date().toISOString(),
    };

    // 2. Create the unit
    const created = await base44.entities.UnitCard.create(data);

    // 3. Generate QR image (encodes unit DB id URL)
    const qrUrl = `${window.location.origin}/UnitCard?id=${created.id}`;
    const qrImg = await QRCode.toDataURL(qrUrl, {
      errorCorrectionLevel: "H",
      width: 300,
      margin: 2,
      color: { dark: "#0D2137", light: "#ffffff" },
    });

    setAssignedStockNumber(nextStockNumber);
    setCreatedUnit(created);
    setQrDataUrl(qrImg);
    setCreating(false);
  };

  const handlePrintLabel = async (size = "equipment") => {
    if (!createdUnit || !qrDataUrl) return;
    if (size === "equipment") setPrintingEquip(true);
    else setPrintingParts(true);

    const printPx = size === "parts" ? 60 : 120;
    const qrPrintUrl = await generateQrDataUrl(createdUnit.id, printPx);
    const labelHtml = buildLabelHtml(createdUnit, qrPrintUrl);
    const doc = buildPrintDocument(labelHtml, PRINT_THERMAL_CSS);
    const win = window.open("", "", "width=300,height=400");
    win.document.write(doc);
    win.document.close();
    setTimeout(() => {
      win.print();
      if (size === "equipment") setPrintingEquip(false);
      else setPrintingParts(false);
    }, 300);

    await base44.entities.UnitCard.update(createdUnit.id, {
      qr_sticker_printed: true,
      qr_sticker_printed_date: new Date().toISOString(),
    });
  };

  // ── Post-creation confirmation screen ─────────────────────────
  if (createdUnit && assignedStockNumber) {
    const unitLabel = [year, make, model].filter(Boolean).join(" ");
    return (
      <div className="max-w-2xl mx-auto py-6 px-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-9 h-9 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-[#1E293B] mb-1">Unit Card Created!</h2>
          <p className="text-sm text-[#64748B] mb-6">{unitLabel}</p>

          {/* Stock + QR confirmation */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 mb-6 inline-block w-full">
            <div className="flex items-center justify-center gap-6">
              {qrDataUrl && (
                <img src={qrDataUrl} alt="QR" className="w-24 h-24 border border-gray-200 rounded p-1" />
              )}
              <div className="text-left">
                <div className="text-xs text-[#64748B] uppercase font-semibold tracking-wider mb-1">Stock Number Assigned</div>
                <div className="text-3xl font-black text-[#0D2137] font-mono tracking-widest mb-2">{assignedStockNumber}</div>
                <div className="flex items-center gap-1.5 text-xs text-green-600 font-semibold">
                  <QrCode className="w-3.5 h-3.5" />
                  QR Code Generated &amp; Ready to Print
                </div>
              </div>
            </div>
          </div>

          {/* Print buttons */}
          <div className="space-y-3 mb-5">
            <button
              onClick={() => handlePrintLabel("equipment")}
              disabled={printingEquip}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-[#0D2137] text-white text-sm font-bold rounded-xl hover:bg-[#1B3A5C] disabled:opacity-60 transition-colors"
            >
              <Printer className="w-4 h-4" />
              {printingEquip ? "Opening Print…" : "Print Equipment Label (2.4\")"}
            </button>
            <button
              onClick={() => handlePrintLabel("parts")}
              disabled={printingParts}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-white border border-[#E2E8F0] text-[#334155] text-sm font-bold rounded-xl hover:bg-gray-50 disabled:opacity-60 transition-colors"
            >
              <Tag className="w-4 h-4" />
              {printingParts ? "Opening Print…" : "Print Parts Tag (1.1\")"}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <a
              href={createPageUrl("UnitCard") + `?id=${createdUnit.id}`}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#C0392B] text-white text-sm font-bold rounded-xl hover:bg-[#a93226] transition-colors"
            >
              Open Unit Card
            </a>
            <button
              onClick={() => navigate(createPageUrl("Checkin"))}
              className="flex items-center justify-center gap-2 px-5 py-2.5 border border-[#E2E8F0] text-[#64748B] text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors"
            >
              Skip — Print at Check-In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      {/* Back link */}
      <Link
        to={createPageUrl("Dashboard")}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Unit</h1>

      <StepIndicator step={step} />

      {/* ── STEP 1 ── */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
          <h2 className="text-base font-bold text-[#0D2137] uppercase tracking-wide">
            Step 1 — Source &amp; Acquisition
          </h2>

          <div>
            <Label>Source Type</Label>
            <select
              className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
            >
              <option value="">— Select source type —</option>
              {SOURCE_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <Label>Source Name</Label>
            <input
              type="text"
              className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
              placeholder='e.g. "KIOTI USA", "Customer: John Smith", "Ritchie Bros Phoenix"'
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
            />
          </div>

          <div>
            <Label>Source Document # <span className="text-gray-400 normal-case font-normal">(PO / Invoice / Trade Agreement)</span></Label>
            <input
              type="text"
              className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
              placeholder="PO-2024-0147"
              value={sourceDoc}
              onChange={(e) => setSourceDoc(e.target.value)}
            />
          </div>

          <div>
            <Label>Acquisition Date</Label>
            <input
              type="date"
              className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
              value={acquisitionDate}
              onChange={(e) => setAcquisitionDate(e.target.value)}
            />
          </div>

          <div>
            <Label>Acquisition Cost</Label>
            <CurrencyInput value={acquisitionCost} onChange={setAcquisitionCost} />
          </div>

          <div>
            <Label>Transport Cost <span className="text-gray-400 normal-case font-normal">(optional)</span></Label>
            <CurrencyInput value={transportCost} onChange={setTransportCost} />
          </div>

          <div>
            <Label>Floorplan Lender</Label>
            <select
              className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
              value={floorplanLender}
              onChange={(e) => setFloorplanLender(e.target.value)}
            >
              <option value="">— Select lender —</option>
              {FLOORPLAN_LENDERS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0D2137] text-white rounded-lg text-sm font-semibold hover:bg-[#1B3A5C] transition-colors"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 2 ── */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
          <h2 className="text-base font-bold text-[#0D2137] uppercase tracking-wide">
            Step 2 — Unit Identification
          </h2>

          {/* Equipment Lookup - NEW WATERFALL */}
          <MakeModelLookup
            equipment_family={equipment_family}
            equipment_type_name={equipment_type_name}
            make={make}
            model={model}
            onFamilyChange={setEquipmentFamily}
            onTypeChange={setEquipmentTypeName}
            onMakeChange={setMake}
            onModelChange={setModel}
            onAutoClassify={handleAutoClassify}
            autoClassified={autoClassified}
          />

          {equipment_type_name && (
            <div className={templateMatch
              ? "flex items-center gap-2 text-sm rounded-lg px-3 py-2 bg-green-50 border border-green-200 text-green-800"
              : "flex items-center gap-2 text-sm rounded-lg px-3 py-2 bg-amber-50 border border-amber-200 text-amber-800"
            }>
              {templateMatch
                ? <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-600 shrink-0" /> Template: <strong>{templateMatch.name}</strong></span>
                : <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" /> No template configured for this equipment type</span>
              }
            </div>
          )}

          {templateFields.length > 0 && (
            <div className="border border-blue-100 rounded-xl bg-blue-50/30 p-4 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-700">Technical Profile</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {templateFields.map(f => (
                  <SpecField key={f.id} field={f} value={specData[f.field_key]} onChange={v => setSpecData(prev => ({ ...prev, [f.field_key]: v }))} />
                ))}
              </div>
            </div>
          )}

          {/* Serialized toggle */}
          <div className="space-y-4">
            <div>
              <Label>Is this a serialized unit?</Label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setIsSerialized(true); setHasSerial(null); setSerialNumber(""); setTempReference(""); }}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                    isSerialized === true
                      ? "bg-[#0D2137] text-white border-[#0D2137]"
                      : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  Yes — Serialized
                </button>
                <button
                  type="button"
                  onClick={() => { setIsSerialized(false); setHasSerial(null); setSerialNumber(""); setTempReference(""); }}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                    isSerialized === false
                      ? "bg-[#0D2137] text-white border-[#0D2137]"
                      : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  No — Non-Serialized
                </button>
              </div>
            </div>

            {/* Serialized sub-flow */}
            {isSerialized === true && (
              <div className="pl-4 border-l-2 border-blue-200 space-y-4">
                <div>
                  <Label>Do you have the serial number?</Label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => { setHasSerial(true); setTempReference(""); }}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                        hasSerial === true
                          ? "bg-[#0D2137] text-white border-[#0D2137]"
                          : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      Yes — Enter Serial
                    </button>
                    <button
                      type="button"
                      onClick={() => { setHasSerial(false); setSerialNumber(""); }}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                        hasSerial === false
                          ? "bg-[#0D2137] text-white border-[#0D2137]"
                          : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      Not Yet
                    </button>
                  </div>
                </div>

                {hasSerial === true && (
                  <div>
                    <Label>Serial Number / VIN / PIN</Label>
                    <input
                      type="text"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] font-mono text-base tracking-wide"
                      placeholder="e.g. 1FT7W2BT8NEC00001"
                      value={serialNumber}
                      onChange={(e) => setSerialNumber(e.target.value)}
                    />
                  </div>
                )}

                {hasSerial === false && (
                  <div>
                    <Label>Temporary Reference</Label>
                    <input
                      type="text"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
                      placeholder="Enter PO number, order number, or invoice number — serial will be added later at check-in"
                      value={tempReference}
                      onChange={(e) => setTempReference(e.target.value)}
                    />
                    <p className="mt-2 text-xs text-gray-400">This unit will be flagged as "Serial Pending" until the serial number is captured</p>
                  </div>
                )}
              </div>
            )}

            {/* Non-serialized: show auto-generated lot number */}
            {isSerialized === false && (
              <div className="pl-4 border-l-2 border-green-200 space-y-3">
                <div>
                  <Label>Lot Number</Label>
                  <div className="w-full px-3 py-3 border border-green-300 bg-green-50 rounded-lg text-sm font-mono font-bold text-green-700 tracking-wide">
                    {lotNumber || <span className="text-gray-400 font-normal animate-pulse">Generating…</span>}
                  </div>
                  <p className="mt-2 text-xs text-gray-400">Non-serialized units are tracked by system-assigned lot number</p>
                </div>
              </div>
            )}
          </div>

          {/* Year / Condition / Color */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Year</Label>
              <input
                type="number"
                className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
                placeholder="2022"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                min="1960"
                max="2030"
              />
            </div>
            <div>
              <Label>Condition</Label>
              <select
                className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              >
                {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <Label>Color</Label>
              <input
                type="text"
                className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137]"
                placeholder="Green"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-2 flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0D2137] text-white rounded-lg text-sm font-semibold hover:bg-[#1B3A5C] transition-colors"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 3 ── */}
      {step === 3 && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
          <h2 className="text-base font-bold text-[#0D2137] uppercase tracking-wide">
            Step 3 — Confirm &amp; Create
          </h2>

          {/* Summary */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm">
            <SummaryRow label="Source" value={[sourceType, sourceName, sourceDoc].filter(Boolean).join(" — ")} />
            <SummaryRow
              label="Cost"
              value={
                transportCost
                  ? `${fmt(acquisitionCost)} + ${fmt(transportCost)} transport = ${fmt(totalCost)} total`
                  : fmt(acquisitionCost)
              }
            />
            <SummaryRow
              label="Unit"
              value={[year, make, model, condition && `(${condition})`].filter(Boolean).join(" ")}
            />
            {isSerialized === true && hasSerial === true && serialNumber && (
              <SummaryRow label="Serial / VIN" value={serialNumber} />
            )}
            {isSerialized === true && hasSerial === false && (
              <SummaryRow label="Serial Status" value={tempReference ? `Serial Pending — Ref: ${tempReference}` : "Serial Pending"} />
            )}
            {isSerialized === false && lotNumber && (
              <SummaryRow label="Lot Number" value={lotNumber} />
            )}
            {equipment_family && <SummaryRow label="Equip. Family" value={equipment_family} />}
            {equipment_type_name && <SummaryRow label="Equip. Type" value={equipment_type_name} />}
            {make && <SummaryRow label="Make" value={make} />}
            {model && <SummaryRow label="Model" value={model} />}
            {templateMatch && <SummaryRow label="Template" value={templateMatch.name} />}
            {floorplanLender && floorplanLender !== "None" && (
              <SummaryRow label="Floorplan" value={floorplanLender} />
            )}
          </div>

          {/* Stock Number — auto-assigned */}
          <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <QrCode className="w-8 h-8 text-blue-600 shrink-0" />
            <div>
              <div className="text-sm font-bold text-blue-800">Stock # + QR Code auto-assigned on create</div>
              <div className="text-xs text-blue-600 mt-0.5">
                Next available number in sequence (0040001–0099999). QR code is generated at the same time.
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-between">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={handleCreate}
              disabled={creating}
              className="inline-flex items-center gap-2 px-8 py-3 bg-[#C0392B] text-white rounded-lg text-sm font-bold hover:bg-[#a93226] disabled:opacity-60 transition-colors"
            >
              {creating ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Creating…</>
              ) : (
                <><CheckCircle className="w-4 h-4" /> Create Unit Card</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex gap-3">
      <span className="text-gray-500 font-medium w-32 shrink-0">{label}:</span>
      <span className="text-gray-900">{value}</span>
    </div>
  );
}