import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileHydraulicBreaker({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const bracketIncluded = config.bracket_included === "Yes";

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Hydraulic Breaker / Hammer" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial Number"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Alt. / Manufacturer Serial"><FInput value={serial.alt_serial} onChange={s(serial, onSerial)("alt_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Breaker Class"><FSelect value={spec.breaker_class} onChange={s(spec, onSpec)("breaker_class")} options={["Light - Under 1000 ft-lb", "Medium - 1000-3000 ft-lb", "Heavy - 3000-6000 ft-lb", "Extra Heavy - Over 6000 ft-lb"]} /></FieldGroup>
            <FieldGroup label="Impact Energy (ft-lbs)"><FInput value={spec.impact_energy} onChange={s(spec, onSpec)("impact_energy")} /></FieldGroup>
            <FieldGroup label="Blow Rate (BPM)"><FInput value={spec.blow_rate} onChange={s(spec, onSpec)("blow_rate")} /></FieldGroup>
            <FieldGroup label="Tool Diameter (in)"><FInput value={spec.tool_diameter} onChange={s(spec, onSpec)("tool_diameter")} /></FieldGroup>
            <FieldGroup label="Tool Type"><FSelect value={spec.tool_type} onChange={s(spec, onSpec)("tool_type")} options={["Moil Point", "Chisel", "Blunt", "Conical"]} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Required Oil Flow (GPM)"><FInput value={spec.required_oil_flow} onChange={s(spec, onSpec)("required_oil_flow")} /></FieldGroup>
            <FieldGroup label="Required Oil Pressure (PSI)"><FInput value={spec.required_oil_pressure} onChange={s(spec, onSpec)("required_oil_pressure")} /></FieldGroup>
            <FieldGroup label="Back Head Pressure (PSI)"><FInput value={spec.back_head_pressure} onChange={s(spec, onSpec)("back_head_pressure")} /></FieldGroup>
            <FieldGroup label="Carrier Weight Range (tons)"><FInput value={spec.carrier_weight_range} onChange={s(spec, onSpec)("carrier_weight_range")} /></FieldGroup>
            <FieldGroup label="Compatible Carrier Models"><FInput value={spec.compatible_carriers} onChange={s(spec, onSpec)("compatible_carriers")} /></FieldGroup>
            <FieldGroup label="Noise Level (dBA)"><FInput value={spec.noise_level} onChange={s(spec, onSpec)("noise_level")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Mount Type"><FSelect value={config.mount_type} onChange={s(config, onConfig)("mount_type")} options={["Excavator Pin-On", "Excavator Coupler", "Skid Steer QA", "Backhoe", "Universal Bracket"]} /></FieldGroup>
            <FieldGroup label="Mounting Bracket Included"><FSelect value={config.bracket_included} onChange={s(config, onConfig)("bracket_included")} options={["Yes", "No"]} /></FieldGroup>
            {bracketIncluded && <FieldGroup label="Bracket Fits"><FInput value={config.bracket_fits} onChange={s(config, onConfig)("bracket_fits")} /></FieldGroup>}
            <FieldGroup label="Pin Size / Spacing"><FInput value={config.pin_size_spacing} onChange={s(config, onConfig)("pin_size_spacing")} /></FieldGroup>
            <FieldGroup label="Tool Point Condition"><FSelect value={config.tool_point_condition} onChange={s(config, onConfig)("tool_point_condition")} options={["New", "Good", "Fair", "Worn", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Nitrogen Charge Status"><FSelect value={config.nitrogen_charge} onChange={s(config, onConfig)("nitrogen_charge")} options={["Charged & Tested", "Needs Charge", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Through-Bolts Condition"><FSelect value={config.through_bolts} onChange={s(config, onConfig)("through_bolts")} options={["Good", "Worn", "Replaced", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Hose Kit Included"><FSelect value={config.hose_kit} onChange={s(config, onConfig)("hose_kit")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Silenced / Enclosed Housing"><FSelect value={config.silenced_housing} onChange={s(config, onConfig)("silenced_housing")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Condition Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}