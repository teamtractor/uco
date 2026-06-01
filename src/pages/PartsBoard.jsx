import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Package, Plus, Loader2, ChevronDown, ChevronRight, X, Check } from "lucide-react";

const STATUSES = ["Needed", "Ordered", "Received", "Installed"];
const STATUS_COLORS = {
  Needed: "bg-red-50 text-red-700 border-red-200",
  Ordered: "bg-yellow-50 text-yellow-700 border-yellow-200",
  Received: "bg-blue-50 text-blue-700 border-blue-200",
  Installed: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-gray-50 text-gray-400 border-gray-100",
};

function AddPartForm({ unitCardId, onSave, onCancel }) {
  const [form, setForm] = useState({ part_name: "", part_number: "", quantity: 1, unit_cost: "", supplier: "", notes: "" });
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: () => base44.entities.ReconPart.create({ ...form, unit_card_id: unitCardId, status: "Needed", quantity: Number(form.quantity), unit_cost: form.unit_cost ? Number(form.unit_cost) : undefined }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["recon-parts"] }); onSave(); }
  });
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3 mb-3">
      <input className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" placeholder="Part name *" value={form.part_name} onChange={e => setForm(f => ({ ...f, part_name: e.target.value }))} />
      <div className="grid grid-cols-2 gap-2">
        <input className="text-sm border border-gray-200 rounded-lg px-3 py-2" placeholder="Part number" value={form.part_number} onChange={e => setForm(f => ({ ...f, part_number: e.target.value }))} />
        <input type="number" className="text-sm border border-gray-200 rounded-lg px-3 py-2" placeholder="Qty" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input className="text-sm border border-gray-200 rounded-lg px-3 py-2" placeholder="Supplier" value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} />
        <input type="number" className="text-sm border border-gray-200 rounded-lg px-3 py-2" placeholder="Unit cost $" value={form.unit_cost} onChange={e => setForm(f => ({ ...f, unit_cost: e.target.value }))} />
      </div>
      <div className="flex gap-2 justify-end">
        <button onClick={onCancel} className="px-3 py-1.5 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
        <button onClick={() => save.mutate()} disabled={!form.part_name || save.isPending} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-[#0D2137] text-white rounded-lg hover:bg-blue-900 disabled:opacity-50">
          {save.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Add
        </button>
      </div>
    </div>
  );
}

export default function PartsBoard() {
  const [expandedStatus, setExpandedStatus] = useState(["Needed", "Ordered"]);
  const [showAddFor, setShowAddFor] = useState(null);
  const [unitFilter, setUnitFilter] = useState("");
  const qc = useQueryClient();

  const { data: parts = [], isLoading } = useQuery({
    queryKey: ["recon-parts"],
    queryFn: () => base44.entities.ReconPart.list("-updated_date", 500),
  });

  const { data: units = [] } = useQuery({
    queryKey: ["unit-cards-pb"],
    queryFn: () => base44.entities.UnitCard.list("-created_date", 500),
  });

  const updatePart = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ReconPart.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["recon-parts"] }),
  });

  const unitMap = Object.fromEntries(units.map(u => [u.id, u]));
  const unitsWithParts = [...new Set(parts.map(p => p.unit_card_id))].map(id => unitMap[id]).filter(Boolean);

  const filtered = unitFilter ? parts.filter(p => p.unit_card_id === unitFilter) : parts;

  const toggle = (s) => setExpandedStatus(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const totalNeeded = parts.filter(p => p.status === "Needed").length;
  const totalOrdered = parts.filter(p => p.status === "Ordered").length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Package className="w-5 h-5 text-gray-500" /> Parts Board
        </h1>
        <div className="flex gap-2 items-center flex-wrap">
          {unitsWithParts.length > 0 && (
            <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5" value={unitFilter} onChange={e => setUnitFilter(e.target.value)}>
              <option value="">All units</option>
              {unitsWithParts.map(u => <option key={u.id} value={u.id}>{[u.year, u.make, u.model].filter(Boolean).join(" ")} {u.stock_number ? `(${u.stock_number})` : ""}</option>)}
            </select>
          )}
          <button onClick={() => setShowAddFor("new")} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-blue-900">
            <Plus className="w-4 h-4" /> Add Part
          </button>
        </div>
      </div>

      <div className="flex gap-4 text-sm text-gray-500">
        <span className="text-red-600 font-semibold">{totalNeeded} needed</span>
        <span className="text-yellow-600 font-semibold">{totalOrdered} ordered</span>
      </div>

      {showAddFor === "new" && (
        <div>
          <div className="mb-2">
            <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 w-full" onChange={e => setShowAddFor(e.target.value)}>
              <option value="new">— Select unit for this part —</option>
              {units.map(u => <option key={u.id} value={u.id}>{[u.year, u.make, u.model].filter(Boolean).join(" ")} — {u.stock_number || u.id.slice(-6)}</option>)}
            </select>
          </div>
        </div>
      )}
      {showAddFor && showAddFor !== "new" && (
        <AddPartForm unitCardId={showAddFor} onSave={() => setShowAddFor(null)} onCancel={() => setShowAddFor(null)} />
      )}

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
      ) : (
        <div className="space-y-3">
          {STATUSES.map(status => {
            const statusParts = filtered.filter(p => p.status === status);
            const expanded = expandedStatus.includes(status);
            return (
              <div key={status} className={`border rounded-lg overflow-hidden ${STATUS_COLORS[status]}`}>
                <button onClick={() => toggle(status)} className="w-full flex items-center justify-between px-4 py-3 font-semibold text-sm">
                  <span>{status} <span className="font-normal opacity-70">({statusParts.length})</span></span>
                  {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                {expanded && (
                  <div className="bg-white border-t divide-y divide-gray-100">
                    {statusParts.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-gray-400">No parts in this status.</div>
                    ) : statusParts.map(part => {
                      const unit = unitMap[part.unit_card_id];
                      const unitLabel = unit ? [unit.year, unit.make, unit.model].filter(Boolean).join(" ") : "";
                      return (
                        <div key={part.id} className="px-4 py-3">
                          <div className="flex items-start gap-2 flex-wrap">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-medium text-gray-800">{part.part_name}</span>
                                {part.quantity > 1 && <span className="text-xs text-gray-500">×{part.quantity}</span>}
                                {part.unit_cost && <span className="text-xs text-gray-500">${(part.unit_cost * (part.quantity || 1)).toLocaleString()}</span>}
                              </div>
                              <div className="text-xs text-gray-400 flex gap-3 mt-0.5 flex-wrap">
                                {unitLabel && <Link to={`/ReconPlanPage?unit_id=${part.unit_card_id}`} className="text-blue-500 hover:underline">{unitLabel}</Link>}
                                {part.part_number && <span className="font-mono">{part.part_number}</span>}
                                {part.supplier && <span>{part.supplier}</span>}
                                {part.order_number && <span>PO: {part.order_number}</span>}
                              </div>
                            </div>
                            <select value={part.status} onChange={e => updatePart.mutate({ id: part.id, data: { status: e.target.value } })}
                              className="text-xs border border-gray-200 rounded px-2 py-1 text-gray-600 bg-white shrink-0">
                              {["Needed","Ordered","Received","Installed","Cancelled"].map(s => <option key={s}>{s}</option>)}
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}