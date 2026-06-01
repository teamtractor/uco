import { useState, useEffect, useRef } from "react";
import { CheckCircle, ChevronDown } from "lucide-react";
import { base44 } from "@/api/base44Client";

// Stable fallback list — used if Supabase returns < 20 families
const FALLBACK_FAMILIES = [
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
  "EXCAVATING | DIGGING | EARTHMOVING",
  "FORKLIFTS | TELEHANDLERS | MATERIAL HANDLING",
  "GENERATORS | POWER EQUIPMENT",
  "LANDSCAPE | GROUNDS | TREE CARE",
  "LIGHTING | SECURITY | SITE CONTROL",
  "STRUCTURES | STORAGE | SITE SERVICES",
  "SWEEPERS | CLEANING | MAINTENANCE",
  "TANKS | PUMPS | FLUID HANDLING",
  "TOOLS",
  "TREE | FORESTRY | CLEARING EQUIPMENT",
  "TRUCKS | TRAILERS | TRANSPORT",
  "UTILITY | PASSENGER VEHICLES",
  "WELDING | FABRICATION | METAL WORKING",
];

async function getFamilies() {
  const res = await base44.functions.invoke("makeModelLookup", { action: "families" });
  return res.data?.families || [];
}

async function getTypesByFamily(family) {
  if (!family) return [];
  const res = await base44.functions.invoke("makeModelLookup", { action: "types", family });
  return res.data?.types || [];
}

async function getMakesByFamilyType(family, equipment_type) {
  if (!family || !equipment_type) return [];
  const res = await base44.functions.invoke("makeModelLookup", { action: "makes", family, equipment_type });
  return res.data?.makes || [];
}

async function getModelsByFamilyTypeMake(family, equipment_type, make) {
  if (!family || !equipment_type || !make) return [];
  const res = await base44.functions.invoke("makeModelLookup", { action: "models", family, equipment_type, make });
  return res.data || [];
}

// Simple native select for Family (stable list, no autocomplete needed)
function FamilySelect({ value, onChange, options, disabled }) {
  return (
    <div className="relative">
      <select
        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white appearance-none focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] disabled:bg-gray-50 disabled:text-gray-400 pr-8"
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
      >
        <option value="">— Select Equipment Family —</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
        <option value="__other__">Other / Manual Entry…</option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
    </div>
  );
}

// Searchable dropdown for Type / Make / Model
function SearchableDropdown({ value, onChange, options, placeholder, disabled }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [rect, setRect] = useState(null);
  const ref = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => { if (!open) setQuery(""); }, [open]);

  const openDropdown = () => {
    if (disabled) return;
    if (inputRef.current) setRect(inputRef.current.getBoundingClientRect());
    setOpen(true);
    setQuery("");
  };

  const filtered = options.filter(o => o.toLowerCase().includes(query.toLowerCase()));
  const displayVal = open ? query : (value || "");

  return (
    <div ref={ref}>
      <input
        ref={inputRef}
        type="text"
        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
        placeholder={disabled ? placeholder : (placeholder.startsWith("Select") ? placeholder : placeholder)}
        value={displayVal}
        disabled={disabled}
        onChange={e => { setQuery(e.target.value); if (!open) openDropdown(); }}
        onFocus={openDropdown}
        readOnly={disabled}
      />
      {open && !disabled && (
        <div style={{
          position: "fixed",
          zIndex: 99999,
          top: rect?.bottom,
          left: rect?.left,
          width: rect?.width,
          maxHeight: "280px",
          overflowY: "auto",
          background: "white",
          border: "1px solid #cbd5e1",
          borderRadius: "6px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
        }}>
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-sm text-gray-400 italic">No results</div>
          ) : filtered.map(o => (
            <div
              key={o}
              className={`px-3 py-2 text-sm cursor-pointer hover:bg-blue-50 ${value === o ? "bg-blue-50 font-semibold text-[#0D2137]" : ""}`}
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

export default function MakeModelLookup({
  equipment_family,
  equipment_type_name,
  make,
  model,
  onFamilyChange,
  onTypeChange,
  onMakeChange,
  onModelChange,
  onAutoClassify,
  autoClassified
}) {
  const [supabaseFamilies, setSupabaseFamilies] = useState([]);
  const [loadingFamilies, setLoadingFamilies] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [types, setTypes] = useState([]);
  const [loadingTypes, setLoadingTypes] = useState(false);

  const [makes, setMakes] = useState([]);
  const [loadingMakes, setLoadingMakes] = useState(false);

  const [models, setModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(false);

  const [metadata, setMetadata] = useState(null);
  const [manualFamily, setManualFamily] = useState("");

  // Load families on mount
  useEffect(() => {
    setLoadingFamilies(true);
    getFamilies().then(data => {
      setSupabaseFamilies(data);
      setUsingFallback(data.length < 25);
      setLoadingFamilies(false);
    }).catch(() => {
      setUsingFallback(true);
      setLoadingFamilies(false);
    });
  }, []);

  // Determine displayed family list
  const displayFamilies = (usingFallback || supabaseFamilies.length < 20)
    ? FALLBACK_FAMILIES
    : supabaseFamilies;

  // Load types when family changes
  useEffect(() => {
    if (!equipment_family || equipment_family === "__other__") { setTypes([]); return; }
    setLoadingTypes(true);
    getTypesByFamily(equipment_family).then(data => {
      setTypes(data);
      setLoadingTypes(false);
    }).catch(() => setLoadingTypes(false));
  }, [equipment_family]);

  // Load makes when family + type changes
  useEffect(() => {
    if (!equipment_family || !equipment_type_name) { setMakes([]); return; }
    setLoadingMakes(true);
    getMakesByFamilyType(equipment_family, equipment_type_name).then(data => {
      setMakes(data);
      setLoadingMakes(false);
    }).catch(() => setLoadingMakes(false));
  }, [equipment_family, equipment_type_name]);

  // Load models when family + type + make changes
  useEffect(() => {
    if (!equipment_family || !equipment_type_name || !make) { setModels([]); return; }
    setLoadingModels(true);
    getModelsByFamilyTypeMake(equipment_family, equipment_type_name, make).then(data => {
      setModels(data || []);
      setLoadingModels(false);
    }).catch(() => setLoadingModels(false));
  }, [equipment_family, equipment_type_name, make]);

  const handleFamilyChange = (val) => {
    if (val === "__other__") {
      onFamilyChange("");
      onTypeChange("");
      onMakeChange("");
      onModelChange("");
      setManualFamily("");
      setMetadata(null);
      return;
    }
    onFamilyChange(val);
    onTypeChange("");
    onMakeChange("");
    onModelChange("");
    setMetadata(null);
  };

  const handleTypeChange = (val) => {
    onTypeChange(val);
    onMakeChange("");
    onModelChange("");
    setMetadata(null);
  };

  const handleMakeChange = (val) => {
    onMakeChange(val);
    onModelChange("");
    setMetadata(null);
  };

  const handleModelChange = (val) => {
    onModelChange(val);
    const row = models.find(r => r.model === val);
    if (row) {
      setMetadata(row);
      if (onAutoClassify) {
        onAutoClassify(row.equipment_family, row.equipment_type, row.make, row.model, row);
      }
    }
  };

  const modelNames = [...new Set(models.map(r => r.model).filter(Boolean))].sort();

  // Check if "Other" mode selected (family not in list)
  const isOtherMode = equipment_family === "" && manualFamily !== undefined;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="text-xs uppercase font-bold tracking-wider text-[#0D2137] border-b border-gray-100 pb-1">
        Equipment Lookup — Tractor Ranch Taxonomy
      </div>

      {/* Debug counts */}
      <div className="text-[10px] text-gray-400 bg-gray-50 rounded px-2 py-1.5 flex flex-wrap gap-x-4 gap-y-0.5">
        <span>Supabase families: {loadingFamilies ? "…" : supabaseFamilies.length}</span>
        <span>Shown in dropdown: {displayFamilies.length}</span>
        <span>Fallback active: {usingFallback ? "Yes" : "No"}</span>
        <span>Types for family: {loadingTypes ? "…" : types.length}</span>
        <span>Makes: {loadingMakes ? "…" : makes.length}</span>
        <span>Models: {loadingModels ? "…" : models.length}</span>
      </div>

      {/* 1. Equipment Family */}
      <div>
        <div className="text-xs uppercase font-semibold text-[#64748B] mb-1.5">
          Equipment Family {loadingFamilies && <span className="ml-1 text-gray-400 normal-case font-normal">loading…</span>}
        </div>
        <FamilySelect
          value={equipment_family}
          onChange={handleFamilyChange}
          options={displayFamilies}
          disabled={loadingFamilies}
        />
      </div>

      {/* 2. Equipment Type */}
      <div>
        <div className="text-xs uppercase font-semibold text-[#64748B] mb-1.5">
          Equipment Type {loadingTypes && <span className="ml-1 text-gray-400 normal-case font-normal">loading…</span>}
        </div>
        <SearchableDropdown
          value={equipment_type_name}
          onChange={handleTypeChange}
          options={types}
          placeholder={!equipment_family ? "Select family first" : (loadingTypes ? "Loading types…" : "Search equipment type…")}
          disabled={!equipment_family || loadingTypes}
        />
      </div>

      {/* 3. Make */}
      <div>
        <div className="text-xs uppercase font-semibold text-[#64748B] mb-1.5">
          Make {loadingMakes && <span className="ml-1 text-gray-400 normal-case font-normal">loading…</span>}
        </div>
        <SearchableDropdown
          value={make}
          onChange={handleMakeChange}
          options={makes}
          placeholder={!equipment_type_name ? "Select type first" : (loadingMakes ? "Loading makes…" : "Search make…")}
          disabled={!equipment_type_name || loadingMakes}
        />
      </div>

      {/* 4. Model */}
      <div>
        <div className="text-xs uppercase font-semibold text-[#64748B] mb-1.5">
          Model {loadingModels && <span className="ml-1 text-gray-400 normal-case font-normal">loading…</span>}
        </div>
        <SearchableDropdown
          value={model}
          onChange={handleModelChange}
          options={modelNames}
          placeholder={!make ? "Select make first" : (loadingModels ? "Loading models…" : "Search model…")}
          disabled={!make || loadingModels}
        />
      </div>

      {/* Auto-classify badge */}
      {autoClassified && metadata && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded-full px-2.5 py-0.5">
            <CheckCircle className="w-3 h-3" /> Classified from Taxonomy
          </span>
          <span className="text-[11px] text-gray-400 flex flex-wrap gap-3">
            {metadata.equipment_family && <span>Family: {metadata.equipment_family}</span>}
            {metadata.equipment_type && <span>Type: {metadata.equipment_type}</span>}
            {metadata.make && <span>Make: {metadata.make}</span>}
            {metadata.model && <span>Model: {metadata.model}</span>}
          </span>
        </div>
      )}
    </div>
  );
}