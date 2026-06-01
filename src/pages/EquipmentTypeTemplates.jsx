import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ChevronRight, ChevronDown, Plus, Trash2, Save, GripVertical,
  ToggleLeft, ToggleRight, Settings2, ArrowLeft, AlertCircle,
  Loader2, Check, RefreshCw, AlertTriangle, BarChart3
} from "lucide-react";
import { buildFallbackCatalog } from "@/lib/equipmentTypeCatalog";
import { seedStarterTemplateFields } from "@/lib/seedEquipmentTypeFields";

const FIELD_TYPES = ["text", "number", "select", "boolean", "date", "textarea"];
const BLANK_FIELD = {
  field_key: "", field_label: "", field_type: "text", options: [],
  display_order: 0, visible_on_detail: true, visible_on_list: false,
  visible_on_search: false, visible_on_reports: false, is_required: false
};

function Toggle({ value, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!value)}>
      {value
        ? <ToggleRight className="w-5 h-5 text-blue-600" />
        : <ToggleLeft className="w-5 h-5 text-gray-300" />}
    </button>
  );
}

function FieldRow({ field, onUpdate, onDelete, onMoveUp, onMoveDown, isFirst, isLast }) {
  const [open, setOpen] = useState(false);
  const u = (k, v) => onUpdate({ ...field, [k]: v });

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden mb-3">
      <div className="flex items-center gap-2 px-3 py-2.5 bg-white">
        <GripVertical className="w-4 h-4 text-gray-300 shrink-0" />
        <button type="button" onClick={() => setOpen(o => !o)} className="flex items-center gap-2 flex-1 min-w-0 text-left">
          {open ? <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />}
          <span className="text-sm font-medium text-gray-800 truncate">
            {field.field_label || <span className="text-gray-400 italic">Untitled Field</span>}
          </span>
          <span className="text-xs text-gray-400 bg-gray-100 rounded px-1.5 py-0.5 shrink-0">{field.field_type}</span>
          {field.is_required && <span className="text-xs text-red-600 bg-red-50 rounded px-1.5 py-0.5 shrink-0">Required</span>}
        </button>
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => !isFirst && onMoveUp()} disabled={isFirst} className="p-1 text-gray-300 hover:text-gray-600 disabled:opacity-30 text-xs font-bold">↑</button>
          <button onClick={() => !isLast && onMoveDown()} disabled={isLast} className="p-1 text-gray-300 hover:text-gray-600 disabled:opacity-30 text-xs font-bold">↓</button>
          <button onClick={onDelete} className="p-1 text-gray-300 hover:text-red-500 ml-1"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>
      {open && (
        <div className="border-t border-gray-100 bg-gray-50 px-4 py-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">Field Label</label>
              <input value={field.field_label} onChange={e => u("field_label", e.target.value)}
                placeholder="e.g. Engine Hours"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-200 min-h-[44px]" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">Field Key (snake_case)</label>
              <input value={field.field_key}
                onChange={e => u("field_key", e.target.value.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, ""))}
                placeholder="e.g. engine_hours"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 font-mono focus:outline-none focus:ring-2 focus:ring-blue-200 min-h-[44px]" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">Field Type</label>
              <select value={field.field_type} onChange={e => u("field_type", e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none min-h-[44px]">
                {FIELD_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            {field.field_type === "select" && (
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">Options (one per line)</label>
                <textarea
                  value={(field.options || []).join("\n")}
                  onChange={e => u("options", e.target.value.split("\n").map(s => s.trim()).filter(Boolean))}
                  rows={3}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            )}
          </div>
          <div className="border-t border-gray-200 pt-4">
            <label className="text-xs text-gray-500 mb-3 block font-semibold">Visibility & Requirements</label>
            <div className="grid grid-cols-1 gap-3">
              {[
                ["visible_on_detail", "Detail Page", "Show on unit detail page"],
                ["visible_on_list", "Inventory List", "Show in inventory list view"],
                ["visible_on_search", "Search", "Include in search index"],
                ["visible_on_reports", "Reports", "Include in reports and exports"],
                ["is_required", "Required", "Mark field as required"],
              ].map(([k, lbl, desc]) => (
                <label key={k} className="flex items-center justify-between gap-4 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 min-h-[52px]">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{lbl}</div>
                    <div className="text-xs text-gray-500">{desc}</div>
                  </div>
                  <div className="shrink-0">
                    <Toggle value={!!field[k]} onChange={v => u(k, v)} />
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TypePanel({ type, onBack }) {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasTemplate, setHasTemplate] = useState(!!type.has_custom_template);
  const [saveError, setSaveError] = useState(null);

  const isFallback = !!type._isFallback;

  useEffect(() => {
    const loadFields = async () => {
      try {
        const rows = await base44.entities.EquipmentTypeField.filter(
          { equipment_type_id: type.id }, "display_order", 200
        );
        setFields([...rows].sort((a, b) => (a.display_order || 0) - (b.display_order || 0)));
      } catch (e) {
        console.warn("[TypePanel] field load failed:", e);
        setFields([]);
      } finally {
        setLoading(false);
      }
    };
    loadFields();
  }, [type.id]);

  const addField = () => setFields(prev => [...prev, {
    ...BLANK_FIELD,
    equipment_type_id: type.id,
    display_order: prev.length,
    field_key: `field_${prev.length + 1}`,
    field_label: `New Field ${prev.length + 1}`
  }]);

  const updateField = (i, updated) => setFields(prev => prev.map((f, idx) => idx === i ? updated : f));
  const deleteField = (i) => setFields(prev => prev.filter((_, idx) => idx !== i));
  const moveField = (i, dir) => {
    const arr = [...fields];
    const t = i + dir;
    if (t < 0 || t >= arr.length) return;
    [arr[i], arr[t]] = [arr[t], arr[i]];
    setFields(arr.map((f, idx) => ({ ...f, display_order: idx })));
  };

  const handleSave = async () => {
    setSaving(true); setSaveError(null);
    try {
      if (!isFallback) {
        await base44.entities.EquipmentType.update(type.id, { has_custom_template: hasTemplate });
      }
      const existing = await base44.entities.EquipmentTypeField.filter(
        { equipment_type_id: type.id }, "display_order", 500
      );
      const existingIds = new Set(existing.map(f => f.id));

      for (let i = 0; i < fields.length; i++) {
        const f = { ...fields[i], display_order: i, equipment_type_id: type.id };
        if (f.id && existingIds.has(f.id)) {
          const { id, ...rest } = f;
          await base44.entities.EquipmentTypeField.update(id, rest);
        } else {
          const { id, ...rest } = f;
          await base44.entities.EquipmentTypeField.create(rest);
        }
      }
      const currentIds = new Set(fields.filter(f => f.id).map(f => f.id));
      for (const ex of existing) {
        if (!currentIds.has(ex.id)) await base44.entities.EquipmentTypeField.delete(ex.id);
      }
      setSaved(true); setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setSaveError(e.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
          <ArrowLeft className="w-4 h-4" /> All Types
        </button>
        <span className="text-gray-300">/</span>
        <div>
          <span className="text-lg font-bold text-gray-900">{type.name}</span>
          {type.equipment_family && (
            <span className="ml-2 text-xs text-gray-400 bg-gray-100 rounded px-2 py-0.5">{type.equipment_family}</span>
          )}
          {isFallback && (
            <span className="ml-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-0.5">Fallback Record</span>
          )}
        </div>
      </div>

      {!isFallback && (
        <div className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-gray-800">Custom Technical Profile</div>
            <div className="text-xs text-gray-500 mt-0.5">Enable to show a custom template section on unit detail pages</div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <Toggle value={hasTemplate} onChange={setHasTemplate} />
            <span className="text-sm font-medium text-gray-700">{hasTemplate ? "Enabled" : "Disabled"}</span>
          </label>
        </div>
      )}

      {saveError && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" /> {saveError}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">
            Template Fields {!loading && <span className="text-gray-400 font-normal">({fields.length})</span>}
          </h3>
          <button onClick={addField} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0D2137] text-white text-xs font-semibold rounded-lg hover:bg-blue-900">
            <Plus className="w-3.5 h-3.5" /> Add Field
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8 text-gray-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading fields...
          </div>
        ) : fields.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm border border-dashed border-gray-200 rounded-lg">
            No fields defined yet. Click "Add Field" to create your first template field.
          </div>
        ) : (
          <div className="space-y-2">
            {fields.map((field, i) => (
              <FieldRow key={i} field={field}
                onUpdate={u => updateField(i, u)}
                onDelete={() => deleteField(i)}
                onMoveUp={() => moveField(i, -1)}
                onMoveDown={() => moveField(i, 1)}
                isFirst={i === 0} isLast={i === fields.length - 1}
              />
            ))}
          </div>
        )}
      </div>

      <div className="sticky bottom-0 bg-white border-t border-gray-200 -mx-4 px-4 py-3 sm:static sm:bg-transparent sm:border-0 sm:-mx-0 sm:px-0">
        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="flex items-center gap-1 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              <Check className="w-4 h-4" /> Saved
            </span>
          )}
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-1.5 px-6 py-3 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 disabled:opacity-60 min-h-[48px] w-full sm:w-auto">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Saving..." : "Save Template"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EquipmentTypeTemplates() {
  const [types, setTypes] = useState([]);
  const [fieldCounts, setFieldCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [runtimeTypesCount, setRuntimeTypesCount] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState(null);
  const [isFixing, setIsFixing] = useState(false);
  const [fixResult, setFixResult] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setLoadError(null);

    let t = [], allFields = [];

    try {
      t = await base44.entities.EquipmentType.list("name", 500);
      setRuntimeTypesCount(t?.length || 0);
    } catch (e) {
      setLoadError("EquipmentType: " + e.message);
      setRuntimeTypesCount(0);
    }

    if (!t || t.length === 0) {
      const fb = buildFallbackCatalog();
      t = fb.types;
      setUsingFallback(true);
    } else {
      setUsingFallback(false);
    }

    try {
      allFields = await base44.entities.EquipmentTypeField.list("display_order", 1000);
    } catch (e) {
      allFields = [];
    }

    setTypes(t || []);

    const counts = {};
    (allFields || []).forEach(f => {
      const key = f.equipment_type_id;
      if (key) counts[key] = (counts[key] || 0) + 1;
    });
    setFieldCounts(counts);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSeed = async () => {
    setIsSeeding(true);
    setSeedResult(null);
    try {
      const result = await seedStarterTemplateFields(types);
      setSeedResult(result);
      await loadData();
    } catch (e) {
      setSeedResult({ error: e.message });
    } finally {
      setIsSeeding(false);
    }
  };

  const handleFix = async () => {
    setIsFixing(true);
    setFixResult(null);
    try {
      const res = await base44.functions.invoke("supabaseInventory", { action: "fixEquipmentTypes" });
      setFixResult(res.data);
    } catch (e) {
      setFixResult({ error: e.message });
    } finally {
      setIsFixing(false);
    }
  };

  const handleBack = async () => {
    setSelected(null);
    await loadData();
  };

  const getFieldCount = (t) => fieldCounts[t.id] || 0;

  const filtered = types.filter(t => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (t.name || "").toLowerCase().includes(q) ||
      (t.equipment_family || "").toLowerCase().includes(q) ||
      (t.unit_kind || "").toLowerCase().includes(q)
    );
  });

  // Group by unit_kind then equipment_family
  const grouped = {};
  filtered.forEach(t => {
    const kind = t.unit_kind || "Equipment";
    if (kind === "Parts") {
      if (!grouped["__PARTS__"]) grouped["__PARTS__"] = { sortKey: "~PARTS", label: "PARTS", types: [] };
      grouped["__PARTS__"].types.push(t);
    } else if (kind === "Other") {
      if (!grouped["__OTHER__"]) grouped["__OTHER__"] = { sortKey: "~~OTHER", label: "OTHER", types: [] };
      grouped["__OTHER__"].types.push(t);
    } else {
      const family = t.equipment_family || "UNCATEGORIZED";
      if (!grouped[family]) grouped[family] = { sortKey: family, label: `EQUIPMENT FAMILY: ${family}`, types: [] };
      grouped[family].types.push(t);
    }
  });
  Object.values(grouped).forEach(g => g.types.sort((a, b) => (a.name || "").localeCompare(b.name || "")));
  const sortedGroups = Object.entries(grouped).sort(([, ga], [, gb]) => ga.sortKey.localeCompare(gb.sortKey));

  const totalFields = Object.values(fieldCounts).reduce((s, v) => s + v, 0);
  const activeTemplates = types.filter(t => t.has_custom_template).length;
  const uniqueFamilies = new Set(types.filter(t => (t.unit_kind || "Equipment") === "Equipment" && t.equipment_family).map(t => t.equipment_family)).size;

  return (
    <div className="max-w-4xl mx-auto px-4 pb-32 sm:pb-8 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-gray-500" /> Unit Type Templates
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Configure technical profile fields for each Equipment Type.
          </p>
        </div>
        <Link
          to={createPageUrl("TemplateCoverageReport")}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50"
        >
          <BarChart3 className="w-4 h-4" />
          Coverage Report
        </Link>
      </div>

      {selected ? (
        <TypePanel type={selected} onBack={handleBack} />
      ) : (
        <>
          {/* Auto-seed callout */}
          {!loading && totalFields === 0 && (
            <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-300 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
              <div className="flex-1">
                <div className="text-sm font-semibold text-yellow-800">No template fields configured yet</div>
                <div className="text-sm text-yellow-700 mt-0.5">Seed starter templates to create recommended fields for common unit types like Compact Tractor, Skid Steer, Excavator, Trailer, and more.</div>
              </div>
              <button onClick={handleSeed} disabled={isSeeding}
                className="shrink-0 flex items-center gap-1.5 px-3 py-2 bg-yellow-600 text-white text-sm font-semibold rounded-lg hover:bg-yellow-700 disabled:opacity-60">
                {isSeeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {isSeeding ? "Seeding..." : "Seed Starter Templates"}
              </button>
            </div>
          )}

          {/* Seed result */}
          {seedResult && (
            seedResult.error ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                <AlertCircle className="w-4 h-4 inline mr-1" /> Seed failed: {seedResult.error}
              </div>
            ) : (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
                <Check className="w-4 h-4 inline mr-1" />
                <strong>Seed complete.</strong> Types processed: {seedResult.processed} &middot; Fields created: {seedResult.created} &middot; Skipped: {seedResult.skipped} &middot; Failed: {seedResult.failed}
                {seedResult.errors?.length > 0 && (
                  <div className="mt-1 text-xs text-red-700">{seedResult.errors.join(" | ")}</div>
                )}
              </div>
            )
          )}

          {/* Status bar */}
          {!loading && (
            <div className={`border rounded-lg px-4 py-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs ${usingFallback ? "bg-amber-50 border-amber-200 text-amber-800" : "bg-blue-50 border-blue-200 text-blue-700"}`}>
              <span>EquipmentType records: <strong>{runtimeTypesCount ?? "—"}</strong></span>
              <span>Active Templates: <strong>{activeTemplates}</strong></span>
              <span>Template Fields: <strong>{totalFields}</strong></span>
              <span>Families: <strong>{uniqueFamilies}</strong></span>
              {totalFields === 0 && !isSeeding && (
                <button onClick={handleSeed} className="flex items-center gap-1 font-semibold underline hover:no-underline">
                  <Plus className="w-3 h-3" /> Seed Starter Templates
                </button>
              )}
              <button onClick={handleFix} disabled={isFixing} className="flex items-center gap-1 font-semibold underline hover:no-underline ml-auto">
                {isFixing ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                {isFixing ? "Syncing..." : "Sync Names from Supabase"}
              </button>
              {usingFallback && (
                <button onClick={loadData} className="flex items-center gap-1 font-semibold underline hover:no-underline">
                  <RefreshCw className="w-3 h-3" /> Retry Live Load
                </button>
              )}
            </div>
          )}

          {/* Fix result */}
          {fixResult && (
            fixResult.error ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                <AlertCircle className="w-4 h-4 inline mr-1" /> Sync failed: {fixResult.error}
              </div>
            ) : (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
                <Check className="w-4 h-4 inline mr-1" />
                <strong>Sync complete.</strong> Total: {fixResult.total} &middot; Updated: {fixResult.updated} &middot; Already correct: {fixResult.skipped} &middot; No match: {fixResult.noMatch}
                {fixResult.changes?.filter(c => !c.unmatched).length > 0 && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs text-green-700 font-semibold">Show changes ({fixResult.changes.filter(c => !c.unmatched).length})</summary>
                    <div className="mt-1 space-y-0.5 text-xs font-mono">
                      {fixResult.changes.filter(c => !c.unmatched).map((c, i) => (
                        <div key={i}>"{c.from}" → "{c.to}" {c.score && <span className="text-gray-400">({c.score})</span>}</div>
                      ))}
                    </div>
                  </details>
                )}
                {fixResult.changes?.filter(c => c.unmatched).length > 0 && (
                  <details className="mt-1">
                    <summary className="cursor-pointer text-xs text-amber-700 font-semibold">Unmatched ({fixResult.changes.filter(c => c.unmatched).length})</summary>
                    <div className="mt-1 space-y-0.5 text-xs font-mono">
                      {fixResult.changes.filter(c => c.unmatched).map((c, i) => (
                        <div key={i} className="text-amber-700">"{c.from}"</div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            )
          )}

          {/* Fallback warning */}
          {usingFallback && !loading && (
            <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-300 rounded-lg text-sm text-amber-800">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold">Showing built-in fallback catalog</span> — the live EquipmentType entity returned 0 records.
                Field definitions you save here will still be stored in the EquipmentTypeField entity.
                {loadError && <div className="mt-1 text-xs text-amber-700">SDK error: {loadError}</div>}
              </div>
            </div>
          )}

          {/* Load error (non-fallback) */}
          {loadError && !usingFallback && (
            <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" /> {loadError}
              <button onClick={loadData} className="ml-auto text-xs font-semibold underline">
                <RefreshCw className="w-3 h-3 inline mr-0.5" />Retry
              </button>
            </div>
          )}

          {/* Search */}
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by type name, family, or kind..."
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />

          {loading ? (
            <div className="flex items-center justify-center py-12 text-gray-400 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading equipment types...
            </div>
          ) : filtered.length === 0 && search ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              No types match "{search}". <button onClick={() => setSearch("")} className="text-blue-600 hover:underline">Clear search</button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-500 text-sm border border-dashed border-gray-200 rounded-lg">
              No equipment types found in the database.
              <br />
              <button onClick={loadData} className="mt-2 text-blue-600 hover:underline text-xs flex items-center gap-1 mx-auto">
                <RefreshCw className="w-3 h-3" /> Retry
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {sortedGroups.map(([key, group]) => (
                <div key={key}>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                    {group.label} <span className="text-gray-300 font-normal normal-case tracking-normal">({group.types.length})</span>
                  </div>
                  <div className="space-y-1">
                    {group.types.map(t => {
                      const fc = getFieldCount(t);
                      return (
                        <button
                          key={t.id}
                          onClick={() => setSelected(t)}
                          className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all text-left group"
                        >
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-sm font-medium text-gray-800">{t.name}</span>
                            {t.has_custom_template && (
                              <span className="text-xs text-blue-700 bg-blue-100 rounded px-2 py-0.5 font-semibold">Template Active</span>
                            )}
                            {fc > 0 && (
                              <span className="text-xs text-gray-500 bg-gray-100 rounded px-2 py-0.5">
                                {fc} field{fc !== 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}