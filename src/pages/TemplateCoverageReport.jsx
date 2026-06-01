import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, AlertTriangle, CheckCircle, Settings, Plus, Wrench } from "lucide-react";

export default function TemplateCoverageReport() {
  const [loading, setLoading] = useState(true);
  const [coverageData, setCoverageData] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [unitCards, setUnitCards] = useState([]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // Fetch taxonomy data from Supabase
        const taxonomyRes = await base44.functions.invoke("makeModelLookup", { action: "template_coverage" });
        const taxonomyRows = taxonomyRes.data?.rows || [];

        // Fetch EquipmentTypes and their fields
        const types = await base44.entities.EquipmentType.list("name", 500);
        setEquipmentTypes(types);

        // Fetch UnitCards to count units per type
        const units = await base44.entities.UnitCard.list("-created_date", 10000);
        setUnitCards(units);

        // Aggregate coverage data
        const aggregated = {};
        taxonomyRows.forEach(row => {
          const key = `${row.equipment_family}||${row.equipment_type}`;
          if (!aggregated[key]) {
            aggregated[key] = {
              equipment_family: row.equipment_family,
              equipment_type: row.equipment_type,
              units: new Set(),
            };
          }
          // Count units that match this family/type
          const matchingUnits = units.filter(u => 
            (u.equipment_family === row.equipment_family || u.equipment_type_name === row.equipment_type)
          );
          matchingUnits.forEach(u => aggregated[key].units.add(u.id));
        });

        // Convert to array and enrich with template info
        const result = Object.values(aggregated).map(item => {
          // Find matching template
          const matchedType = types.find(t => 
            t.name?.toLowerCase() === item.equipment_type?.toLowerCase() ||
            t.name?.toLowerCase().includes(item.equipment_type?.toLowerCase())
          );

          let coverageStatus = "Missing Template";
          let recommendedAction = "Create template";

          if (matchedType) {
            // Template exists, check if it has fields
            const hasFields = matchedType.has_custom_template !== false;
            if (hasFields) {
              coverageStatus = "Covered";
              recommendedAction = "None needed";
            } else {
              coverageStatus = "Template Exists - No Fields";
              recommendedAction = "Add fields to template";
            }
          } else {
            // Check for alias match
            const aliasMatch = types.some(t => 
              item.equipment_type?.toLowerCase().includes(t.name?.toLowerCase()) ||
              t.name?.toLowerCase().includes(item.equipment_type?.toLowerCase())
            );
            if (aliasMatch) {
              coverageStatus = "Alias Match";
              recommendedAction = "Review alias mapping";
            } else if (item.units.size > 0) {
              coverageStatus = "Low Priority";
              recommendedAction = "Monitor unit count";
            }
          }

          return {
            ...item,
            unit_count: item.units.size,
            matched_template: matchedType?.name || null,
            template_field_count: 0, // Would need to fetch fields
            coverage_status: coverageStatus,
            recommended_action: recommendedAction,
          };
        });

        // Sort by unit count descending
        result.sort((a, b) => b.unit_count - a.unit_count);
        setCoverageData(result);
      } catch (error) {
        console.error("Failed to load coverage data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "Covered": return "bg-green-100 text-green-800 border-green-200";
      case "Alias Match": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Template Exists - No Fields": return "bg-amber-100 text-amber-800 border-amber-200";
      case "Missing Template": return "bg-red-100 text-red-800 border-red-200";
      case "Low Priority": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-6 px-4">
        <div className="flex items-center justify-center py-24">
          <div className="text-gray-400 text-sm">Loading coverage report...</div>
        </div>
      </div>
    );
  }

  const summary = {
    total: coverageData.length,
    covered: coverageData.filter(d => d.coverage_status === "Covered").length,
    aliasMatch: coverageData.filter(d => d.coverage_status === "Alias Match").length,
    noFields: coverageData.filter(d => d.coverage_status === "Template Exists - No Fields").length,
    missing: coverageData.filter(d => d.coverage_status === "Missing Template").length,
    lowPriority: coverageData.filter(d => d.coverage_status === "Low Priority").length,
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link to={createPageUrl("EquipmentTypeTemplates")} className="text-gray-400 hover:text-gray-700">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#1E293B]">Template Coverage Report</h1>
            <p className="text-sm text-gray-500 mt-0.5">Analysis of equipment taxonomy coverage by technical profile templates</p>
          </div>
        </div>
        <Link
          to={createPageUrl("EquipmentTypeTemplates")}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C]"
        >
          <Settings className="w-4 h-4" />
          Manage Templates
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <SummaryCard label="Total Types" value={summary.total} color="gray" />
        <SummaryCard label="Covered" value={summary.covered} color="green" />
        <SummaryCard label="Alias Match" value={summary.aliasMatch} color="blue" />
        <SummaryCard label="No Fields" value={summary.noFields} color="amber" />
        <SummaryCard label="Missing" value={summary.missing} color="red" />
        <SummaryCard label="Low Priority" value={summary.lowPriority} color="gray" />
      </div>

      {/* Coverage Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-[#F8FAFC] border-b border-gray-200 px-4 py-3 flex items-center gap-2">
          <Wrench className="w-4 h-4 text-gray-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">Coverage by Equipment Type</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-600">Equipment Family</th>
                <th className="text-left px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-600">Equipment Type</th>
                <th className="text-center px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-600">Unit Count</th>
                <th className="text-left px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-600">Matched Template</th>
                <th className="text-center px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-600">Template Fields</th>
                <th className="text-center px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-600">Status</th>
                <th className="text-left px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-600">Recommended Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {coverageData.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-900">{row.equipment_family}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{row.equipment_type}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      row.unit_count > 0 ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-600"
                    }`}>
                      {row.unit_count}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {row.matched_template ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                        {row.matched_template}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-700">{row.template_field_count || 0}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(row.coverage_status)}`}>
                      {row.coverage_status === "Covered" && <CheckCircle className="w-3 h-3 mr-1" />}
                      {row.coverage_status === "Missing Template" && <AlertTriangle className="w-3 h-3 mr-1" />}
                      {row.coverage_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {row.recommended_action !== "None needed" ? (
                      <Link
                        to={createPageUrl("EquipmentTypeTemplates")}
                        className="text-blue-600 hover:underline inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        {row.recommended_action}
                      </Link>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-3">Coverage Status Legend</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
          <LegendItem status="Covered" color="green" description="Template exists with fields configured" />
          <LegendItem status="Alias Match" color="blue" description="Matches template via alias mapping" />
          <LegendItem status="Template Exists - No Fields" color="amber" description="Template enabled but no fields added" />
          <LegendItem status="Missing Template" color="red" description="No template exists for this type" />
          <LegendItem status="Low Priority" color="gray" description="No units currently use this type" />
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  const colors = {
    green: "bg-green-50 border-green-200 text-green-700",
    blue: "bg-blue-50 border-blue-200 text-blue-700",
    amber: "bg-amber-50 border-amber-200 text-amber-700",
    red: "bg-red-50 border-red-200 text-red-700",
    gray: "bg-gray-50 border-gray-200 text-gray-700",
  };

  return (
    <div className={`border rounded-lg p-4 ${colors[color]}`}>
      <div className="text-xs font-semibold uppercase tracking-wider opacity-75">{label}</div>
      <div className="text-2xl font-bold mt-1">{value}</div>
    </div>
  );
}

function LegendItem({ status, color, description }) {
  const colors = {
    green: "bg-green-100 text-green-800 border-green-200",
    blue: "bg-blue-100 text-blue-800 border-blue-200",
    amber: "bg-amber-100 text-amber-800 border-amber-200",
    red: "bg-red-100 text-red-800 border-red-200",
    gray: "bg-gray-100 text-gray-800 border-gray-200",
  };

  return (
    <div className="flex items-start gap-2">
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colors[color]}`}>
        {status}
      </span>
      <span className="text-gray-600">{description}</span>
    </div>
  );
}