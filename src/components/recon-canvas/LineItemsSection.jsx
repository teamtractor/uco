import { useState } from "react";
import { Plus, Trash2, AlertTriangle } from "lucide-react";

export const MACHINE_SECTIONS = [
  "Engine Compartment", "Electrical", "Hydraulic",
  "Operator Station", "Powertrain", "Body/Frame", "Attachments", "Other",
];

const APPROVAL_COLORS = {
  approved: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-800",
  rejected: "bg-red-100 text-red-700",
  draft: "bg-gray-100 text-gray-500",
};
const EXEC_COLORS = {
  not_started: "bg-blue-50 text-blue-600",
  in_progress: "bg-yellow-100 text-yellow-800",
  complete: "bg-green-100 text-green-700",
  blocked: "bg-red-100 text-red-700",
};

function blankItem(sec) {
  return {
    id: Date.now(),
    section: sec || "Engine Compartment",
    component_group: "",
    service_group: "",
    title: "",
    description: "",
    priority: "Medium",
    service_domain: "Internal",
    safety_flag: false,
    labor_est: "", labor_actual: "",
    parts_est: "", parts_actual: "",
    outsource_est: "", outsource_actual: "",
    approval_status: "draft",
    execution_status: "not_started",
    acceptance_criterion: "",
  };
}

function AddRowForm({ section, onAdd, onCancel }) {
  const [item, setItem] = useState(blankItem(section));
  const s = (k, v) => setItem(p => ({ ...p, [k]: v }));
  return (
    <div className="p-3 bg-blue-50 border-t border-blue-100 space-y-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <select value={item.section} onChange={e => s("section", e.target.value)}
          className="text-xs border border-gray-200 rounded px-2 py-1.5 col-span-2 sm:col-span-1 bg-white">
          {MACHINE_SECTIONS.map(sec => <option key={sec}>{sec}</option>)}
        </select>
        <input value={item.title} onChange={e => s("title", e.target.value)}
          placeholder="Job title *" className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white col-span-2" />
        <select value={item.priority} onChange={e => s("priority", e.target.value)}
          className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white">
          {["High","Medium","Low"].map(p => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <input value={item.component_group} onChange={e => s("component_group", e.target.value)}
          placeholder="Component group" className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white" />
        <input value={item.labor_est} onChange={e => s("labor_est", e.target.value)}
          placeholder="Labor Est $" type="number" className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white" />
        <input value={item.parts_est} onChange={e => s("parts_est", e.target.value)}
          placeholder="Parts Est $" type="number" className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white" />
        <input value={item.outsource_est} onChange={e => s("outsource_est", e.target.value)}
          placeholder="Outsource Est $" type="number" className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white" />
        <select value={item.service_domain} onChange={e => s("service_domain", e.target.value)}
          className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white">
          {["Internal","Vendor","Mixed"].map(d => <option key={d}>{d}</option>)}
        </select>
      </div>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
          <input type="checkbox" checked={item.safety_flag} onChange={e => s("safety_flag", e.target.checked)} className="rounded" />
          <AlertTriangle className="w-3 h-3 text-red-500" /> Safety flag
        </label>
        <div className="flex gap-2 ml-auto">
          <button onClick={() => { if (item.title.trim()) onAdd(item); }}
            className="px-3 py-1.5 bg-[#0D2137] text-white text-xs rounded font-medium">
            Add Line
          </button>
          <button onClick={onCancel}
            className="px-3 py-1.5 border border-gray-200 text-gray-600 text-xs rounded bg-white">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LineItemsSection({ lineItems, onChange, viewMode }) {
  const [addingSection, setAddingSection] = useState(null);

  const canEdit = viewMode === "manager";

  const grouped = MACHINE_SECTIONS.reduce((acc, sec) => {
    acc[sec] = lineItems.filter(i => (i.section || "Other") === sec);
    return acc;
  }, {});

  const handleAdd = (item) => {
    onChange([...lineItems, { ...item, id: Date.now() }]);
    setAddingSection(null);
  };

  const handleDelete = (id) => onChange(lineItems.filter(i => i.id !== id));

  const updateExecStatus = (id, status) => {
    onChange(lineItems.map(i => i.id === id ? { ...i, execution_status: status } : i));
  };

  return (
    <div className="space-y-3">
      {MACHINE_SECTIONS.map(sec => {
        const items = grouped[sec];
        if (items.length === 0 && !canEdit) return null;
        return (
          <div key={sec} className="border border-gray-100 rounded-lg overflow-hidden">
            <div className="bg-blue-50 px-3 py-2 flex items-center gap-2 border-b border-blue-100">
              <span className="text-xs font-bold text-[#0D2137] uppercase tracking-wider">{sec}</span>
              <span className="text-xs text-gray-400 ml-1">({items.length} items)</span>
            </div>

            {items.length > 0 && (
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-2 py-2 text-left text-gray-500 font-semibold w-4" />
                      <th className="px-2 py-2 text-left text-gray-500 font-semibold min-w-[140px]">Job</th>
                      <th className="px-2 py-2 text-left text-gray-500 font-semibold">Component</th>
                      <th className="px-2 py-2 text-left text-gray-500 font-semibold">Pri</th>
                      <th className="px-2 py-2 text-left text-gray-500 font-semibold">Domain</th>
                      <th className="px-2 py-2 text-right text-gray-500 font-semibold">Labor Est</th>
                      <th className="px-2 py-2 text-right text-gray-500 font-semibold">Labor Act</th>
                      <th className="px-2 py-2 text-right text-gray-500 font-semibold">Parts Est</th>
                      <th className="px-2 py-2 text-right text-gray-500 font-semibold">Parts Act</th>
                      <th className="px-2 py-2 text-right text-gray-500 font-semibold">Out Est</th>
                      <th className="px-2 py-2 text-right text-gray-500 font-semibold">Out Act</th>
                      <th className="px-2 py-2 text-left text-gray-500 font-semibold">Approval</th>
                      <th className="px-2 py-2 text-left text-gray-500 font-semibold">Status</th>
                      {canEdit && <th className="w-8" />}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {items.map(item => (
                      <tr
                        key={item.id}
                        className={`hover:bg-gray-50 transition-colors ${item.safety_flag ? "border-l-[3px] border-red-500" : ""}`}
                      >
                        <td className="px-2 py-2 text-center">
                          {item.safety_flag && <AlertTriangle className="w-3 h-3 text-red-500 inline" />}
                        </td>
                        <td className="px-2 py-2">
                          <div className="font-medium text-gray-800 whitespace-nowrap">{item.title}</div>
                          {item.description && <div className="text-gray-400 text-[11px]">{item.description}</div>}
                        </td>
                        <td className="px-2 py-2 text-gray-500 whitespace-nowrap">{item.component_group || "—"}</td>
                        <td className="px-2 py-2">
                          <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${
                            item.priority === "High" ? "bg-red-50 text-red-700" :
                            item.priority === "Low" ? "bg-gray-50 text-gray-600" :
                            "bg-yellow-50 text-yellow-700"
                          }`}>{item.priority || "Med"}</span>
                        </td>
                        <td className="px-2 py-2 text-gray-500 whitespace-nowrap">{item.service_domain || "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-gray-500">{item.labor_est ? `$${item.labor_est}` : "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-gray-800 font-medium">{item.labor_actual ? `$${item.labor_actual}` : "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-gray-500">{item.parts_est ? `$${item.parts_est}` : "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-gray-800 font-medium">{item.parts_actual ? `$${item.parts_actual}` : "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-gray-500">{item.outsource_est ? `$${item.outsource_est}` : "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-gray-800 font-medium">{item.outsource_actual ? `$${item.outsource_actual}` : "—"}</td>
                        <td className="px-2 py-2">
                          <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${APPROVAL_COLORS[item.approval_status] || APPROVAL_COLORS.draft}`}>
                            {item.approval_status || "draft"}
                          </span>
                        </td>
                        <td className="px-2 py-2">
                          {viewMode === "technician" ? (
                            <select
                              value={item.execution_status || "not_started"}
                              onChange={e => updateExecStatus(item.id, e.target.value)}
                              className="text-xs border border-gray-200 rounded px-1 py-0.5 bg-white"
                            >
                              {["not_started","in_progress","complete","blocked"].map(s => (
                                <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                              ))}
                            </select>
                          ) : (
                            <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${EXEC_COLORS[item.execution_status] || EXEC_COLORS.not_started}`}>
                              {(item.execution_status || "not started").replace(/_/g, " ")}
                            </span>
                          )}
                        </td>
                        {canEdit && (
                          <td className="px-2 py-2 text-right">
                            <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-600 p-1">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {canEdit && (
              addingSection === sec ? (
                <AddRowForm section={sec} onAdd={handleAdd} onCancel={() => setAddingSection(null)} />
              ) : (
                <div className="px-3 py-2">
                  <button
                    onClick={() => setAddingSection(sec)}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 py-1 min-h-[36px]"
                  >
                    <Plus className="w-3 h-3" /> Add line to {sec}
                  </button>
                </div>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}