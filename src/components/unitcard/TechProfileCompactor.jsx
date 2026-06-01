import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileCompactor({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isAttachment = spec.compactor_type && spec.compactor_type.toLowerCase().includes("attachment");
  const isSelfPowered = spec.power_type && (spec.power_type === "Gas" || spec.power_type === "Diesel" || spec.power_type === "Electric");
  const hasWater = spec.water_system === "Yes";

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Compactor" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial Number"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial (if self-powered)"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Compactor Type"><FSelect value={spec.compactor_type} onChange={s(spec, onSpec)("compactor_type")} options={["Plate - Vibratory", "Plate - Reversible", "Rammer-Tamper", "Roller - Smooth Drum", "Roller - Padfoot", "Roller - Pneumatic", "Trench Roller", "Attachment - Excavator", "Attachment - Skid Steer"]} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Centrifugal Force (lbf)"><FInput value={spec.centrifugal_force} onChange={s(spec, onSpec)("centrifugal_force")} /></FieldGroup>
            <FieldGroup label="Vibration Frequency (VPM)"><FInput value={spec.vibration_frequency} onChange={s(spec, onSpec)("vibration_frequency")} /></FieldGroup>
            <FieldGroup label="Amplitude (in)"><FInput value={spec.amplitude} onChange={s(spec, onSpec)("amplitude")} /></FieldGroup>
            <FieldGroup label="Compaction Depth (in)"><FInput value={spec.compaction_depth} onChange={s(spec, onSpec)("compaction_depth")} /></FieldGroup>
            <FieldGroup label="Plate / Drum Width (in)"><FInput value={spec.plate_drum_width} onChange={s(spec, onSpec)("plate_drum_width")} /></FieldGroup>
            <FieldGroup label="Plate / Drum Length (in)"><FInput value={spec.plate_drum_length} onChange={s(spec, onSpec)("plate_drum_length")} /></FieldGroup>
            <FieldGroup label="Power Type"><FSelect value={spec.power_type} onChange={s(spec, onSpec)("power_type")} options={["Gas", "Diesel", "Hydraulic Attachment", "Electric"]} /></FieldGroup>
            {isSelfPowered && <FieldGroup label="Engine Make / HP"><FInput value={spec.engine_make_hp} onChange={s(spec, onSpec)("engine_make_hp")} /></FieldGroup>}
            <FieldGroup label="Travel Speed (ft/min)"><FInput value={spec.travel_speed} onChange={s(spec, onSpec)("travel_speed")} /></FieldGroup>
            <FieldGroup label="Water System"><FSelect value={spec.water_system} onChange={s(spec, onSpec)("water_system")} options={["Yes", "No", "N/A"]} /></FieldGroup>
            {hasWater && <FieldGroup label="Water Tank Capacity (gal)"><FInput value={spec.water_tank_capacity} onChange={s(spec, onSpec)("water_tank_capacity")} /></FieldGroup>}
            {isAttachment && <FieldGroup label="Carrier Weight Range (tons)"><FInput value={spec.carrier_weight_range} onChange={s(spec, onSpec)("carrier_weight_range")} /></FieldGroup>}
            {isAttachment && <FieldGroup label="Compatible Carriers"><FInput value={spec.compatible_carriers} onChange={s(spec, onSpec)("compatible_carriers")} /></FieldGroup>}
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Mount Type"><FSelect value={config.mount_type} onChange={s(config, onConfig)("mount_type")} options={["Standalone", "Excavator Pin-On", "Excavator Coupler", "Skid Steer QA", "N/A"]} /></FieldGroup>
            {isAttachment && <FieldGroup label="Mounting Bracket Fits"><FInput value={config.mounting_bracket_fits} onChange={s(config, onConfig)("mounting_bracket_fits")} /></FieldGroup>}
            <FieldGroup label="Handle / Guide Type"><FSelect value={config.handle_guide_type} onChange={s(config, onConfig)("handle_guide_type")} options={["Fixed", "Foldable", "Remote", "N/A"]} /></FieldGroup>
            <FieldGroup label="Mat / Pad Condition"><FSelect value={config.mat_pad_condition} onChange={s(config, onConfig)("mat_pad_condition")} options={["New", "Good", "Fair", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Hour Meter Reading"><FInput value={config.hour_meter} onChange={s(config, onConfig)("hour_meter")} /></FieldGroup>
            <FieldGroup label="Cosmetic Condition Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}