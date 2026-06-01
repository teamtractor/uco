import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import SettingsGeneral from "../components/settings/SettingsGeneral";
import SettingsPrinter from "../components/settings/SettingsPrinter";
import SettingsTaxonomy from "../components/settings/SettingsTaxonomy";
import SettingsInspection from "../components/settings/SettingsInspection";
import SettingsData from "../components/settings/SettingsData";
import SettingsSystemInfo from "../components/settings/SettingsSystemInfo";

const TABS = [
  { key: "general",    label: "General" },
  { key: "printer",    label: "Printer Setup" },
  { key: "taxonomy",   label: "Equipment Taxonomy" },
  { key: "inspection", label: "Inspection Modules" },
  { key: "data",       label: "Data Management" },
  { key: "system",     label: "System Info" },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  const [units, setUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(true);

  useEffect(() => {
    base44.entities.UnitCard.list().then(data => {
      setUnits(data);
      setLoadingUnits(false);
    });
  }, []);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1E293B]">Settings</h1>
        <p className="text-sm text-[#64748B] mt-1">System configuration for Tractor Ranch</p>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-[#E2E8F0] mb-6">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === t.key
                ? "border-[#0D2137] text-[#0D2137]"
                : "border-transparent text-[#64748B] hover:text-[#334155]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "general"    && <SettingsGeneral />}
      {activeTab === "printer"    && <SettingsPrinter />}
      {activeTab === "taxonomy"   && <SettingsTaxonomy />}
      {activeTab === "inspection" && <SettingsInspection />}
      {activeTab === "data"       && <SettingsData units={units} loadingUnits={loadingUnits} />}
      {activeTab === "system"     && <SettingsSystemInfo units={units} loadingUnits={loadingUnits} />}
    </div>
  );
}