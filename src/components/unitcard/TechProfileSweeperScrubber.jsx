import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileSweeperScrubber({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isElectric = (spec.power_source || "").toLowerCase().includes("electric");
  const isScrubber = (spec.machine_type || "").toLowerCase().includes("scrub") || (spec.machine_type || "").toLowerCase().includes("combo");

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Sweeper / Scrubber" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine / Motor Serial"><FInput value={serial.engine_motor_serial} onChange={s(serial, onSerial)("engine_motor_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Machine Type"><FSelect value={spec.machine_type} onChange={s(spec, onSpec)("machine_type")} options={["Ride-On Sweeper", "Walk-Behind Sweeper", "Ride-On Scrubber", "Walk-Behind Scrubber", "Ride-On Combo", "Vacuum Sweeper"]} /></FieldGroup>
            <FieldGroup label="Power Source"><FSelect value={spec.power_source} onChange={s(spec, onSpec)("power_source")} options={["Electric-Battery", "Gas", "Diesel", "LPG", "Corded Electric"]} /></FieldGroup>
            <FieldGroup label="Battery Type"><FSelect value={spec.battery_type} onChange={s(spec, onSpec)("battery_type")} options={["Lead Acid", "Lithium Ion", "AGM", "N/A"]} /></FieldGroup>
            {isElectric && <FieldGroup label="Battery Voltage"><FInput value={spec.battery_voltage} onChange={s(spec, onSpec)("battery_voltage")} /></FieldGroup>}
            <FieldGroup label="Charger Included"><FSelect value={spec.charger_included} onChange={s(spec, onSpec)("charger_included")} options={["Yes-Onboard", "Yes-External", "No", "N/A"]} /></FieldGroup>
            <FieldGroup label="Cleaning Path Width (in)"><FInput value={spec.cleaning_path_width} onChange={s(spec, onSpec)("cleaning_path_width")} /></FieldGroup>
            <FieldGroup label="Hopper Capacity (cu ft)"><FInput value={spec.hopper_capacity} onChange={s(spec, onSpec)("hopper_capacity")} /></FieldGroup>
            {isScrubber && <FieldGroup label="Solution Tank Capacity (gal)"><FInput value={spec.solution_tank} onChange={s(spec, onSpec)("solution_tank")} /></FieldGroup>}
            {isScrubber && <FieldGroup label="Recovery Tank Capacity (gal)"><FInput value={spec.recovery_tank} onChange={s(spec, onSpec)("recovery_tank")} /></FieldGroup>}
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Ground Speed (mph)"><FInput value={spec.ground_speed} onChange={s(spec, onSpec)("ground_speed")} /></FieldGroup>
            {isElectric && <FieldGroup label="Run Time (hours)"><FInput value={spec.run_time} onChange={s(spec, onSpec)("run_time")} /></FieldGroup>}
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Squeegee Condition"><FSelect value={config.squeegee_condition} onChange={s(config, onConfig)("squeegee_condition")} options={["New", "Good", "Worn", "Needs Replacement", "N/A"]} /></FieldGroup>
            <FieldGroup label="Brush Condition"><FSelect value={config.brush_condition} onChange={s(config, onConfig)("brush_condition")} options={["New", "Good", "Worn", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Filter Condition"><FSelect value={config.filter_condition} onChange={s(config, onConfig)("filter_condition")} options={["New", "Good", "Needs Replacement", "N/A"]} /></FieldGroup>
            <FieldGroup label="Side Brush"><FSelect value={config.side_brush} onChange={s(config, onConfig)("side_brush")} options={["Yes-Single", "Yes-Dual", "No", "N/A"]} /></FieldGroup>
            <FieldGroup label="Dust Control"><FSelect value={config.dust_control} onChange={s(config, onConfig)("dust_control")} options={["Yes", "No", "N/A"]} /></FieldGroup>
            <FieldGroup label="Key / Start Type"><FSelect value={config.key_start_type} onChange={s(config, onConfig)("key_start_type")} options={["Key", "Push Button", "Code", "Keyless"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}