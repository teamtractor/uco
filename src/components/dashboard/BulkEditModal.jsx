import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

const STATUS_OPTIONS = [
  "Intake Needed", "Awaiting Inspection", "Inspection Needed",
  "In Recon", "Recon Needed", "Ready for Photos", "Ready for Sale",
  "Listed", "Under Contract", "Sold", "Archived", "Wholesale",
];
const CONDITION_OPTIONS = ["New", "Used", "CPO", "Demo", "As-Is", "Excellent", "Good", "Fair", "Poor"];
const PHOTO_STATUS_OPTIONS = ["Needed", "In Progress", "Complete"];
const SOURCE_OPTIONS = ["Trade-In", "Auction", "Wholesale Purchase", "Consignment", "Customer Direct", "Dealer Trade", "Repo", "Other"];
const SYNC_STATUS_OPTIONS = ["Not Synced", "Synced", "Pending Sync", "Sync Error"];

const FIELDS = [
  { key: "current_status",      label: "Current Status",    type: "select",   options: STATUS_OPTIONS },
  { key: "sub_status",          label: "Sub-Status",        type: "text" },
  { key: "location_lot_bay",    label: "Location / Lot Bay", type: "text" },
  { key: "condition",           label: "Condition",         type: "select",   options: CONDITION_OPTIONS },
  { key: "photo_status",        label: "Photo Status",      type: "select",   options: PHOTO_STATUS_OPTIONS },
  { key: "equipment_family",    label: "Equipment Family",  type: "text" },
  { key: "equipment_type_name", label: "Equipment Type",    type: "text" },
  { key: "source_type",         label: "Source Type",       type: "select",   options: SOURCE_OPTIONS },
  { key: "airtable_sync_status", label: "Airtable Sync Status", type: "select", options: SYNC_STATUS_OPTIONS, adminOnly: true },
  { key: "general_notes",       label: "Notes",             type: "notes" },
];

export default function BulkEditModal({ selectedIds, units, userRole, onClose, onSaved }) {
  const [enabled, setEnabled] = useState({});           // { fieldKey: bool }
  const [values, setValues]   = useState({});           // { fieldKey: string }
  const [notesMode, setNotesMode] = useState("append"); // "append" | "replace"
  const [saving, setSaving]   = useState(false);
  const [result, setResult]   = useState(null);         // { updated, failed, skipped, errors }
  const [confirmed, setConfirmed] = useState(false);

  const isAdmin   = userRole === "admin";
  const isManager = userRole === "manager";
  const canEdit   = isAdmin || isManager;

  const visibleFields = FIELDS.filter(f => !f.adminOnly || isAdmin);
  const enabledFields = visibleFields.filter(f => enabled[f.key]);

  const toggleField = (key) => {
    setEnabled(e => ({ ...e, [key]: !e[key] }));
  };

  const handleSave = async () => {
    if (selectedIds.length > 10 && !confirmed) {
      setConfirmed(true);
      return; // show confirmation step
    }

    const updates = {};
    for (const f of enabledFields) updates[f.key] = values[f.key] ?? "";

    setSaving(true);
    try {
      const res = await base44.functions.invoke("supabaseInventory", {
        action: "bulkUpdateUnits",
        ids: selectedIds,
        updates,
        notes_mode: notesMode,
      });
      setResult(res.data || {});
      if ((res.data?.updated || 0) > 0) onSaved();
    } catch (e) {
      setResult({ updated: 0, failed: selectedIds.length, skipped: 0, errors: [{ error: e.message }] });
    } finally {
      setSaving(false);
    }
  };

  // Find stock numbers for error display
  const stockMap = Object.fromEntries(units.map(u => [u.id, u.stock_number || u.id]));

  if (!canEdit) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full">
          <p className="text-sm text-red-600 font-medium">Bulk editing requires Admin or Manager role.</p>
          <button onClick={onClose} className="mt-4 w-full px-4 py-2 bg-gray-100 rounded-md text-sm">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <div>
            <h2 className="text-base font-bold text-gray-900">Bulk Edit Units</h2>
            <p className="text-xs text-gray-500 mt-0.5">{selectedIds.length} unit{selectedIds.length !== 1 ? "s" : ""} selected — only checked fields will be updated</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 p-1 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Result view */}
        {result ? (
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <div className={`flex items-start gap-3 p-4 rounded-lg ${result.failed === 0 ? "bg-green-50 border border-green-200" : "bg-yellow-50 border border-yellow-200"}`}>
              {result.failed === 0
                ? <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                : <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />}
              <div className="text-sm">
                <p className="font-semibold text-gray-900">Update complete</p>
                <p className="text-gray-600 mt-1">
                  <span className="text-green-700 font-medium">{result.updated} updated</span>
                  {result.skipped > 0 && <span className="ml-2 text-gray-500">{result.skipped} skipped</span>}
                  {result.failed  > 0 && <span className="ml-2 text-red-600 font-medium">{result.failed} failed</span>}
                </p>
              </div>
            </div>
            {result.errors?.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Errors</p>
                {result.errors.map((e, i) => (
                  <div key={i} className="px-3 py-2 bg-red-50 border border-red-100 rounded text-xs text-red-700">
                    <span className="font-mono font-semibold">{stockMap[e.id] || e.id}</span>: {e.error}
                  </div>
                ))}
              </div>
            )}
            <button onClick={onClose} className="w-full px-4 py-2 bg-[#0D2137] text-white rounded-md text-sm font-medium hover:bg-[#1B3A5C]">
              Close
            </button>
          </div>
        ) : (
          <>
            {/* Confirmation gate */}
            {confirmed && selectedIds.length > 10 && (
              <div className="mx-6 mt-4 flex items-start gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <p className="text-xs text-orange-800">
                  You are about to update <strong>{selectedIds.length} units</strong>. Click Save again to confirm.
                </p>
              </div>
            )}

            {/* Fields */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {enabledFields.length === 0 && (
                <p className="text-xs text-gray-400 italic">Enable at least one field below to edit.</p>
              )}
              {visibleFields.map(field => (
                <div key={field.key} className={`border rounded-lg px-4 py-3 transition-colors ${enabled[field.key] ? "border-blue-300 bg-blue-50" : "border-gray-200 bg-white"}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id={`en-${field.key}`}
                      checked={!!enabled[field.key]}
                      onChange={() => toggleField(field.key)}
                      className="w-4 h-4 accent-blue-600 cursor-pointer shrink-0"
                    />
                    <label htmlFor={`en-${field.key}`} className="text-sm font-medium text-gray-700 cursor-pointer select-none flex-1">
                      Update <span className="text-blue-700">{field.label}</span>
                      {field.adminOnly && <span className="ml-1 text-xs text-orange-500">(Admin only)</span>}
                    </label>
                  </div>

                  {enabled[field.key] && (
                    <div className="mt-2 ml-7">
                      {field.type === "select" && (
                        <select
                          value={values[field.key] ?? ""}
                          onChange={e => setValues(v => ({ ...v, [field.key]: e.target.value }))}
                          className="w-full text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                        >
                          <option value="">— select —</option>
                          {field.options.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      )}
                      {field.type === "text" && (
                        <input
                          type="text"
                          value={values[field.key] ?? ""}
                          onChange={e => setValues(v => ({ ...v, [field.key]: e.target.value }))}
                          placeholder={`Enter ${field.label.toLowerCase()}...`}
                          className="w-full text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      )}
                      {field.type === "notes" && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-4 text-xs">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input type="radio" name="notesMode" value="append" checked={notesMode === "append"} onChange={() => setNotesMode("append")} className="accent-blue-600" />
                              <span className="font-medium">Append</span> <span className="text-gray-500">(adds with timestamp prefix)</span>
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input type="radio" name="notesMode" value="replace" checked={notesMode === "replace"} onChange={() => setNotesMode("replace")} className="accent-blue-600" />
                              <span className="font-medium">Replace</span>
                            </label>
                          </div>
                          <textarea
                            rows={3}
                            value={values[field.key] ?? ""}
                            onChange={e => setValues(v => ({ ...v, [field.key]: e.target.value }))}
                            placeholder={notesMode === "append" ? "Text to append to existing notes..." : "Replace all notes with this text..."}
                            className="w-full text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-3 shrink-0">
              <button onClick={onClose} disabled={saving}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50">
                Cancel
              </button>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                {enabledFields.length > 0
                  ? <span className="text-blue-600 font-medium">{enabledFields.length} field{enabledFields.length !== 1 ? "s" : ""} will be updated</span>
                  : <span>No fields selected</span>}
              </div>
              <button
                onClick={handleSave}
                disabled={saving || enabledFields.length === 0}
                className="px-5 py-2 text-sm font-medium bg-[#0D2137] text-white rounded-md hover:bg-[#1B3A5C] disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {saving ? "Saving…" : confirmed && selectedIds.length > 10 ? "Confirm Save" : `Save ${selectedIds.length} Unit${selectedIds.length !== 1 ? "s" : ""}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}