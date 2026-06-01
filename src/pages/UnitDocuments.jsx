import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { FolderOpen, Plus, Loader2, Trash2, ExternalLink, X, Check, Upload } from "lucide-react";

const DOC_TYPES = ["Title / MSO","Bill of Sale","Inspection Report","Workplan / WO","Photo Package","Warranty Docs","Transport / BOL","Vendor Invoice","Other"];
const TYPE_COLORS = {
  "Title / MSO": "bg-purple-100 text-purple-700",
  "Inspection Report": "bg-blue-100 text-blue-700",
  "Workplan / WO": "bg-yellow-100 text-yellow-700",
  "Vendor Invoice": "bg-orange-100 text-orange-700",
};

function AddDocForm({ unitCardId, onSave, onCancel }) {
  const [form, setForm] = useState({ document_name: "", document_type: "Other", file_url: "", notes: "" });
  const [uploading, setUploading] = useState(false);
  const qc = useQueryClient();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(f => ({ ...f, file_url, document_name: f.document_name || file.name }));
    setUploading(false);
  };

  const save = useMutation({
    mutationFn: () => base44.entities.UnitDocument.create({ ...form, unit_card_id: unitCardId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["unit-docs"] }); onSave(); }
  });

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
      <input className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" placeholder="Document name *" value={form.document_name} onChange={e => setForm(f => ({ ...f, document_name: e.target.value }))} />
      <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" value={form.document_type} onChange={e => setForm(f => ({ ...f, document_type: e.target.value }))}>
        {DOC_TYPES.map(t => <option key={t}>{t}</option>)}
      </select>
      <div>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer border border-dashed border-gray-300 rounded-lg px-3 py-2 hover:bg-gray-100">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {form.file_url ? "File uploaded ✓" : uploading ? "Uploading..." : "Upload file (optional)"}
          <input type="file" className="hidden" onChange={handleFile} />
        </label>
        <input className="w-full mt-2 text-sm border border-gray-200 rounded-lg px-3 py-2" placeholder="Or paste file URL" value={form.file_url} onChange={e => setForm(f => ({ ...f, file_url: e.target.value }))} />
      </div>
      <textarea className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" rows={2} placeholder="Notes (optional)" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
      <div className="flex gap-2 justify-end">
        <button onClick={onCancel} className="px-3 py-1.5 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
        <button onClick={() => save.mutate()} disabled={!form.document_name || save.isPending} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-[#0D2137] text-white rounded-lg hover:bg-blue-900 disabled:opacity-50">
          {save.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save
        </button>
      </div>
    </div>
  );
}

export default function UnitDocuments() {
  const [unitFilter, setUnitFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [showAddFor, setShowAddFor] = useState(null);
  const [addUnitId, setAddUnitId] = useState("");
  const qc = useQueryClient();

  const { data: docs = [], isLoading } = useQuery({
    queryKey: ["unit-docs"],
    queryFn: () => base44.entities.UnitDocument.list("-created_date", 500),
  });

  const { data: units = [] } = useQuery({
    queryKey: ["unit-cards-docs"],
    queryFn: () => base44.entities.UnitCard.list("-created_date", 500),
  });

  const deleteDoc = useMutation({
    mutationFn: (id) => base44.entities.UnitDocument.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["unit-docs"] }),
  });

  const unitMap = Object.fromEntries(units.map(u => [u.id, u]));
  const unitsWithDocs = [...new Set(docs.map(d => d.unit_card_id))].map(id => unitMap[id]).filter(Boolean);

  const filtered = docs.filter(d => {
    if (unitFilter && d.unit_card_id !== unitFilter) return false;
    if (typeFilter && d.document_type !== typeFilter) return false;
    return true;
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <FolderOpen className="w-5 h-5 text-gray-500" /> Unit Documents
        </h1>
        <button onClick={() => setShowAddFor("select")} className="flex items-center gap-1.5 px-3 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-blue-900">
          <Plus className="w-4 h-4" /> Add Document
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5" value={unitFilter} onChange={e => setUnitFilter(e.target.value)}>
          <option value="">All units</option>
          {unitsWithDocs.map(u => <option key={u.id} value={u.id}>{[u.year, u.make, u.model].filter(Boolean).join(" ")} {u.stock_number ? `(${u.stock_number})` : ""}</option>)}
        </select>
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="">All types</option>
          {DOC_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      {showAddFor === "select" && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
          <label className="text-xs font-semibold text-gray-500 uppercase block">Select Unit</label>
          <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" value={addUnitId} onChange={e => setAddUnitId(e.target.value)}>
            <option value="">— Choose a unit —</option>
            {units.map(u => <option key={u.id} value={u.id}>{[u.year, u.make, u.model].filter(Boolean).join(" ")} — {u.stock_number || u.id.slice(-6)}</option>)}
          </select>
          <div className="flex gap-2 justify-end">
            <button onClick={() => { setShowAddFor(null); setAddUnitId(""); }} className="px-3 py-1.5 text-sm text-gray-500 border border-gray-200 rounded-lg"><X className="w-4 h-4" /></button>
            <button onClick={() => setShowAddFor("form")} disabled={!addUnitId} className="px-3 py-1.5 text-sm bg-[#0D2137] text-white rounded-lg disabled:opacity-50">Continue</button>
          </div>
        </div>
      )}
      {showAddFor === "form" && addUnitId && (
        <AddDocForm unitCardId={addUnitId} onSave={() => { setShowAddFor(null); setAddUnitId(""); }} onCancel={() => { setShowAddFor(null); setAddUnitId(""); }} />
      )}

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm">No documents found.</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(doc => {
            const unit = unitMap[doc.unit_card_id];
            const unitLabel = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "";
            return (
              <div key={doc.id} className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-gray-800">{doc.document_name}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${TYPE_COLORS[doc.document_type] || "bg-gray-100 text-gray-600"}`}>{doc.document_type}</span>
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5 flex gap-3 flex-wrap">
                    {unitLabel && <span>{unitLabel}</span>}
                    {unit?.stock_number && <span className="font-mono">{unit.stock_number}</span>}
                    {doc.notes && <span>{doc.notes}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {doc.file_url && (
                    <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 p-1">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  <button onClick={() => deleteDoc.mutate(doc.id)} className="text-gray-300 hover:text-red-500 p-1"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}