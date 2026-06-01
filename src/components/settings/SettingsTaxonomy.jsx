import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { ChevronDown, ChevronRight, RefreshCw } from "lucide-react";

export default function SettingsTaxonomy() {
  const [families, setFamilies] = useState([]);
  const [typesByFamily, setTypesByFamily] = useState({});
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [totalTypes, setTotalTypes] = useState(0);

  const loadTaxonomy = async () => {
    setLoading(true);
    try {
      const res = await base44.functions.invoke("makeModelLookup", { action: "template_coverage" });
      const rows = res.data?.rows || [];

      // Group by family
      const grouped = {};
      rows.forEach(row => {
        if (!grouped[row.equipment_family]) grouped[row.equipment_family] = new Set();
        grouped[row.equipment_family].add(row.equipment_type);
      });

      const familyList = Object.keys(grouped).sort();
      const typesMap = {};
      let count = 0;
      familyList.forEach(f => {
        typesMap[f] = [...grouped[f]].sort();
        count += typesMap[f].length;
      });

      setFamilies(familyList);
      setTypesByFamily(typesMap);
      setTotalTypes(count);
      // Collapse all by default
      const exp = {};
      familyList.forEach(f => { exp[f] = false; });
      setExpanded(exp);
    } catch (e) {
      console.error("Failed to load taxonomy", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTaxonomy(); }, []);

  const toggle = (family) => setExpanded(e => ({ ...e, [family]: !e[family] }));

  if (loading) return <div className="py-12 text-center text-sm text-[#94A3B8]">Loading taxonomy…</div>;

  return (
    <div className="space-y-4">
      <div className="bg-[#EFF6FF] border border-blue-200 rounded-lg px-4 py-3 text-sm text-[#0D2137] flex items-start justify-between gap-3">
        <div>
          <strong>Single source of truth: Supabase make_model_lookup.</strong> Equipment Families and Types are defined here. All dropdowns and filters in the app pull from this table.
          {" "}{families.length} equipment families · {totalTypes} equipment types.
        </div>
        <button onClick={loadTaxonomy} className="shrink-0 text-blue-600 hover:text-blue-800 flex items-center gap-1 text-xs font-semibold">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {families.map(family => {
        const types = typesByFamily[family] || [];
        const isOpen = expanded[family];
        return (
          <div key={family} className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
            <button
              onClick={() => toggle(family)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#F8FAFC] transition-colors"
            >
              <div className="flex items-center gap-3">
                {isOpen ? <ChevronDown className="w-4 h-4 text-[#64748B]" /> : <ChevronRight className="w-4 h-4 text-[#64748B]" />}
                <span className="font-bold text-[#0D2137] text-sm">{family}</span>
                <span className="text-xs text-[#94A3B8] bg-[#F1F5F9] px-2 py-0.5 rounded-full">{types.length} types</span>
              </div>
            </button>

            {isOpen && types.length > 0 && (
              <div className="border-t border-[#F1F5F9]">
                <div className="flex flex-wrap gap-2 px-5 py-3">
                  {types.map(t => (
                    <span key={t} className="px-2.5 py-1 bg-[#F1F5F9] text-[#334155] text-xs rounded-md border border-[#E2E8F0]">{t}</span>
                  ))}
                </div>
              </div>
            )}

            {isOpen && types.length === 0 && (
              <div className="border-t border-[#F1F5F9] px-5 py-4 text-sm text-[#94A3B8] italic">No types found for this family.</div>
            )}
          </div>
        );
      })}

      {families.length === 0 && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 text-center text-sm text-[#94A3B8]">
          No equipment families found. Check Supabase make_model_lookup table.
        </div>
      )}
    </div>
  );
}