import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { ChevronDown, ChevronRight, AlertCircle, RefreshCw } from "lucide-react";

export default function SettingsInspection() {
  const [modules, setModules] = useState([]);
  const [checkpoints, setCheckpoints] = useState([]);
  const [typeMaps, setTypeMaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState({});

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await base44.functions.invoke("getInspectionData", {});
      const { modules: mods = [], checkpoints: cps = [], typeMaps: maps = [] } = res.data || {};
      setModules(Array.isArray(mods) ? mods : []);
      setCheckpoints(Array.isArray(cps) ? cps : []);
      setTypeMaps(Array.isArray(maps) ? maps : []);
    } catch (e) {
      setError(e.message || "Failed to load inspection data from Supabase.");
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggle = (id) => setExpanded(e => ({ ...e, [id]: !e[id] }));

  const getCheckpoints = (moduleKey) => checkpoints.filter(cp => cp.module_key === moduleKey);

  const getEquipmentTypes = (moduleKey) => {
    const maps = typeMaps.filter(m => m.module_key === moduleKey);
    return maps.map(m => m.equipment_type);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-sm text-[#94A3B8]">
        <RefreshCw className="w-4 h-4 animate-spin" /> Loading inspection modules…
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6">
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">Failed to load inspection data</p>
            <p className="text-xs text-red-700 mt-1">{error}</p>
          </div>
          <button onClick={load} className="px-3 py-1.5 text-xs font-semibold bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-[#EFF6FF] border border-blue-200 rounded-lg px-4 py-3 flex items-center justify-between gap-3">
        <p className="text-sm text-[#0D2137]">
          <strong>Inspection Modules</strong> — {modules.length} modules · {checkpoints.length} checkpoints loaded from Supabase.
          Click a module to expand its checkpoints.
        </p>
        <button onClick={load} className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-[#0D2137] hover:text-[#1B3A5C]">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {modules.length === 0 && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 text-center text-sm text-[#94A3B8]">
          No modules returned. Check your Supabase <code className="bg-gray-100 px-1 rounded">inspection_modules</code> table.
        </div>
      )}

      {modules.map(mod => {
        const isOpen = expanded[mod.id];
        const cps = getCheckpoints(mod.module_key);
        const equipTypes = getEquipmentTypes(mod.module_key);
        return (
          <div key={mod.id} className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
            <button
              onClick={() => toggle(mod.id)}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[#F8FAFC] transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                {isOpen
                  ? <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
                  : <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />}
                <span className="text-xs text-[#94A3B8] font-mono">{mod.module_key}</span>
                <span className="font-semibold text-[#1E293B] text-sm">{mod.module_name}</span>
                {mod.module_category && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full hidden sm:inline capitalize">{mod.module_category.replace("_", " ")}</span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                <span className="text-xs text-[#94A3B8]">{cps.length} checkpoints</span>
                {mod.display_order && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full hidden sm:inline">#{mod.display_order}</span>}
                {mod.is_active === false && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Inactive</span>}
              </div>
            </button>

            {isOpen && (
              <div className="border-t border-[#F1F5F9] px-5 py-4">
                {equipTypes.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5 items-center">
                    <span className="text-xs text-[#64748B] font-medium">Applies to:</span>
                    {equipTypes.map(t => (
                      <span key={t} className="text-xs bg-[#EFF6FF] text-[#0D2137] px-2 py-0.5 rounded-full border border-blue-100">{t}</span>
                    ))}
                  </div>
                )}

                {cps.length > 0 ? (
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-[#64748B] border-b border-[#F1F5F9]">
                        <th className="pb-1.5 text-left font-semibold w-6">#</th>
                        <th className="pb-1.5 text-left font-semibold">Checkpoint</th>
                        <th className="pb-1.5 text-left font-semibold hidden sm:table-cell">Type</th>
                        <th className="pb-1.5 text-left font-semibold">Required</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cps.map((cp, i) => (
                        <tr key={cp.id || i} className="border-b border-[#F8FAFC]">
                          <td className="py-1.5 text-[#94A3B8]">{i + 1}</td>
                          <td className="py-1.5 text-[#334155]">{cp.label}</td>
                          <td className="py-1.5 text-[#64748B] capitalize hidden sm:table-cell">{cp.type || "—"}</td>
                          <td className="py-1.5">
                            {cp.required
                              ? <span className="text-red-600 font-medium">Yes</span>
                              : <span className="text-[#94A3B8]">No</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-xs text-[#94A3B8] italic">No checkpoints defined for this module.</p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}