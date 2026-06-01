import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileForklift({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isElectric = (spec.power_source || "").toLowerCase().includes("electric");

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Forklift / Telehandler" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Mast Serial"><FInput value={serial.mast_serial} onChange={s(serial, onSerial)("mast_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Lift Capacity (lbs)"><FInput value={spec.lift_capacity} onChange={s(spec, onSpec)("lift_capacity")} /></FieldGroup>
            <FieldGroup label="Max Lift Height"><FInput value={spec.max_lift_height} onChange={s(spec, onSpec)("max_lift_height")} /></FieldGroup>
            <FieldGroup label="Fork Length"><FInput value={spec.fork_length} onChange={s(spec, onSpec)("fork_length")} /></FieldGroup>
            <FieldGroup label="Fork Width"><FInput value={spec.fork_width} onChange={s(spec, onSpec)("fork_width")} /></FieldGroup>
            <FieldGroup label="Mast Type"><FSelect value={spec.mast_type} onChange={s(spec, onSpec)("mast_type")} options={["2-Stage", "3-Stage", "4-Stage", "Quad", "Telescopic Boom"]} /></FieldGroup>
            <FieldGroup label="Power Source"><FSelect value={spec.power_source} onChange={s(spec, onSpec)("power_source")} options={["Diesel", "Gas", "LPG", "Electric", "Dual Fuel"]} /></FieldGroup>
            <FieldGroup label="Transmission"><FSelect value={spec.transmission_type} onChange={s(spec, onSpec)("transmission_type")} options={["Automatic", "Powershift", "Hydrostatic"]} /></FieldGroup>
            <FieldGroup label="Drive"><FSelect value={spec.drive_config} onChange={s(spec, onSpec)("drive_config")} options={["2WD", "4WD"]} /></FieldGroup>
            <FieldGroup label="Tire Type"><FSelect value={spec.tire_type} onChange={s(spec, onSpec)("tire_type")} options={["Pneumatic", "Cushion", "Solid"]} /></FieldGroup>
            <FieldGroup label="Tire Size"><FInput value={spec.tire_size} onChange={s(spec, onSpec)("tire_size")} /></FieldGroup>
            <FieldGroup label="Tire Condition %"><FInput value={spec.tire_condition} onChange={s(spec, onSpec)("tire_condition")} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Overall Height Lowered"><FInput value={spec.overall_height_lowered} onChange={s(spec, onSpec)("overall_height_lowered")} /></FieldGroup>
            <FieldGroup label="Turning Radius"><FInput value={spec.turning_radius} onChange={s(spec, onSpec)("turning_radius")} /></FieldGroup>
            {isElectric && (
              <FieldGroup label="Charger Included"><FSelect value={spec.charger_included} onChange={s(spec, onSpec)("charger_included")} options={["Yes", "No", "N/A"]} /></FieldGroup>
            )}
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Side Shift"><FSelect value={config.side_shift} onChange={s(config, onConfig)("side_shift")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Fork Positioner"><FSelect value={config.fork_positioner} onChange={s(config, onConfig)("fork_positioner")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Attachments Included" span={2}><FInput value={config.attachments_included} onChange={s(config, onConfig)("attachments_included")} /></FieldGroup>
            <FieldGroup label="Cab Type"><FSelect value={config.cab_type} onChange={s(config, onConfig)("cab_type")} options={["Open", "Enclosed w/ AC", "Enclosed w/o AC", "Overhead Guard Only"]} /></FieldGroup>
            <FieldGroup label="Warning Lights / Beeper"><FSelect value={config.warning_lights_beeper} onChange={s(config, onConfig)("warning_lights_beeper")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}