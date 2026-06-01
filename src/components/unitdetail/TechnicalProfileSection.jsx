import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Wrench, AlertCircle } from "lucide-react";
import { buildFallbackCatalog } from "@/lib/equipmentTypeCatalog";

function FieldDisplay({ field, value }) {
  const isEmpty = value === undefined || value === null || value === "";
  const display = isEmpty ? "—" : field.field_type === "boolean" ? (value ? "Yes" : "No") : String(value);
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-0.5 sm:gap-4 py-2 border-b border-gray-100 last:border-0">
      <div className="text-xs text-gray-500 uppercase tracking-wide sm:w-48 shrink-0">{field.field_label}</div>
      <div className="text-sm text-gray-800 font-medium">{display}</div>
    </div>
  );
}

function FieldInput({ field, value, onChange }) {
  const base = "w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-200";

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500 uppercase tracking-wide">
        {field.field_label}
        {field.is_required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {field.field_type === "boolean" ? (
        <select value={value ?? ""} onChange={e => onChange(e.target.value === "true")} className={base}>
          <option value="">— Select —</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      ) : field.field_type === "select" ? (
        <select value={value ?? ""} onChange={e => onChange(e.target.value)} className={base}>
          <option value="">— Select —</option>
          {(field.options || []).map(o => <option key={o}>{o}</option>)}
        </select>
      ) : field.field_type === "textarea" ? (
        <textarea value={value ?? ""} onChange={e => onChange(e.target.value)} rows={3} className={base} />
      ) : (
        <input
          type={field.field_type === "number" ? "number" : field.field_type === "date" ? "date" : "text"}
          value={value ?? ""}
          onChange={e => onChange(field.field_type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
          className={base}
        />
      )}
    </div>
  );
}

// Returns a 0-1 score for how many significant words overlap between two strings
function wordOverlapScore(a, b) {
  const tokenize = s => s.toLowerCase().split(/[\s\/\-,]+/).filter(w => w.length > 2);
  const wa = tokenize(a);
  const wb = tokenize(b);
  if (!wa.length || !wb.length) return 0;
  const overlap = wa.filter(w => wb.some(x => x.includes(w) || w.includes(x)));
  return overlap.length / Math.max(wa.length, wb.length);
}

export default function TechnicalProfileSection({ unit, editing, specData, onSpecDataChange }) {
  const [matchedType, setMatchedType] = useState(null);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchMethod, setMatchMethod] = useState(null);

  useEffect(() => {
    if (!unit?.equipment_type_name && !unit?.equipment_type_id) { setLoading(false); return; }

    async function load() {
      setLoading(true);
      setMatchMethod(null);
      try {
        const all = await base44.entities.EquipmentType.list("name", 500);
        const unitTypeName = unit.equipment_type_name;
        const unitTypeId = unit.equipment_type_id;

        let match = null;

        // 1. Exact by equipment_type_id if available
        if (unitTypeId && !match) {
          match = all.find(t => t.id === unitTypeId);
          if (match) setMatchMethod("equipment_type_id");
        }

        // 2. Exact case-insensitive match by equipment_type_name
        if (!match && unitTypeName) {
          match = all.find(t => t.name?.toLowerCase() === unitTypeName.toLowerCase());
          if (match) setMatchMethod("exact_name");
        }

        // 3. Fuzzy word-overlap match
        if (!match && unitTypeName) {
          let bestScore = 0;
          let bestMatch = null;
          for (const t of all) {
            const score = wordOverlapScore(t.name || "", unitTypeName || "");
            if (score > bestScore) { bestScore = score; bestMatch = t; }
          }
          if (bestScore >= 0.4) {
            match = bestMatch;
            setMatchMethod(`fuzzy_${Math.round(bestScore * 100)}%`);
          }
        }

        // 4. Fallback catalog
        if (!match && unitTypeName) {
          const fb = buildFallbackCatalog();
          const fbMatch = fb.types.find(t => t.name?.toLowerCase() === unitTypeName?.toLowerCase())
            || (() => { let best = 0, bm = null; for (const t of fb.types) { const s = wordOverlapScore(t.name || "", unitTypeName || ""); if (s > best) { best = s; bm = t; } } return best >= 0.4 ? bm : null; })();
          if (fbMatch) {
            match = fbMatch;
            setMatchMethod("fallback_catalog");
          }
        }

        // 5. Last resort: match by equipment_family
        if (!match && unit.equipment_family) {
          const fb = buildFallbackCatalog();
          const familyMatch = fb.types.find(t => (t.category_id || "").toLowerCase().includes(unit.equipment_family.toLowerCase()));
          if (familyMatch) {
            match = familyMatch;
            setMatchMethod("family_fallback");
          }
        }

        if (!match) { setLoading(false); return; }

        setMatchedType(match);
        const f = await base44.entities.EquipmentTypeField.filter(
          { equipment_type_id: match.id },
          "display_order",
          200
        );
        setFields(f.sort((a, b) => (a.display_order || 0) - (b.display_order || 0)));
      } catch (e) {
        console.warn("[TechnicalProfile] load error:", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [unit?.equipment_type_name, unit?.equipment_type_id, unit?.equipment_family]);

  const user = base44.auth?.me?.();
  const isAdmin = user?.role === "admin";

  if (loading) return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 flex items-center justify-center gap-2 text-gray-400">
      <Loader2 className="w-4 h-4 animate-spin" />
      <span className="text-xs">Loading technical profile...</span>
    </div>
  );

  if (!matchedType) {
    if (isAdmin && editing) {
      return (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
          <AlertCircle className="w-4 h-4 inline mr-2" />
          No technical template matched for this equipment type. Configure in <a href="/EquipmentTypeTemplates" className="underline font-semibold">Unit Type Templates</a>.
        </div>
      );
    }
    return null;
  }

  if (fields.length === 0) return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center gap-2">
        <Wrench className="w-4 h-4 text-gray-400" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">Technical Profile — {matchedType.name}</h3>
      </div>
      <div className="px-4 py-4 text-sm text-gray-400">No template fields configured. <a href="/EquipmentTypeTemplates" className="text-blue-600 hover:underline">Configure in Unit Type Templates →</a></div>
    </div>
  );

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wrench className="w-4 h-4 text-gray-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">Technical Profile — {matchedType.name}</h3>
        </div>
        {isAdmin && matchMethod && (
          <span className="text-xs text-gray-400 bg-gray-100 rounded px-2 py-0.5">Matched: {matchMethod}</span>
        )}
      </div>
      <div className="px-4 py-2">
        {editing ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2">
            {fields.filter(f => f.visible_on_detail !== false).map(f => (
              <FieldInput
                key={f.id}
                field={f}
                value={specData?.[f.field_key]}
                onChange={v => onSpecDataChange(f.field_key, v)}
              />
            ))}
          </div>
        ) : (
          fields.filter(f => f.visible_on_detail !== false).map(f => (
            <FieldDisplay key={f.id} field={f} value={specData?.[f.field_key]} />
          ))
        )}
      </div>
      {isAdmin && (
        <div className="bg-gray-50 border-t border-gray-200 px-4 py-2 text-xs text-gray-500">
          <details>
            <summary className="cursor-pointer hover:text-gray-700">
              Diagnostics: {fields.length} fields loaded, {Object.keys(specData || {}).length} values saved
            </summary>
            <div className="mt-2 space-y-1 font-mono text-xs">
              <div>Equipment Type: {unit.equipment_type_name || "—"}</div>
              <div>Matched Template: {matchedType.name}</div>
              <div>Match Method: {matchMethod}</div>
              <div>Template Fields: {fields.length}</div>
              <div>Visible on Detail: {fields.filter(f => f.visible_on_detail !== false).length}</div>
              <div>Visible on List: {fields.filter(f => f.visible_on_list).length}</div>
              <div>Required Fields: {fields.filter(f => f.is_required).length}</div>
              {Object.keys(specData || {}).length > 0 && (
                <div className="pt-1">
                  <div>Saved Values:</div>
                  <pre className="mt-1 bg-white p-2 rounded border border-gray-200 overflow-x-auto">
                    {JSON.stringify(specData, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </details>
        </div>
      )}
    </div>
  );
}