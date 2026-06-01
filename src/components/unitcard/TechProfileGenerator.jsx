import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileGenerator({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isTrailer = (config.trailer_mounted || "").toLowerCase().includes("yes");

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Generator" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit / Frame Serial"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Generator Head / Alternator Serial"><FInput value={serial.alternator_serial} onChange={s(serial, onSerial)("alternator_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Generator Type"><FSelect value={spec.generator_type} onChange={s(spec, onSpec)("generator_type")} options={["Towable", "Portable", "Standby", "PTO-Driven", "Inverter"]} /></FieldGroup>
            <FieldGroup label="Rated Output (kW)"><FInput value={spec.rated_kw} onChange={s(spec, onSpec)("rated_kw")} /></FieldGroup>
            <FieldGroup label="Max Output (kW)"><FInput value={spec.max_kw} onChange={s(spec, onSpec)("max_kw")} /></FieldGroup>
            <FieldGroup label="Rated Output (kVA)"><FInput value={spec.rated_kva} onChange={s(spec, onSpec)("rated_kva")} /></FieldGroup>
            <FieldGroup label="Voltage Options"><FSelect value={spec.voltage_options} onChange={s(spec, onSpec)("voltage_options")} options={["120V", "240V", "120-240V", "480V", "120-240-480V", "Configurable"]} /></FieldGroup>
            <FieldGroup label="Phase"><FSelect value={spec.phase} onChange={s(spec, onSpec)("phase")} options={["Single", "3 Phase", "Single + 3 Phase"]} /></FieldGroup>
            <FieldGroup label="Frequency Hz"><FSelect value={spec.frequency_hz} onChange={s(spec, onSpec)("frequency_hz")} options={["60", "50", "50-60"]} /></FieldGroup>
            <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>
            <FieldGroup label="Engine Make"><FInput value={spec.engine_make} onChange={s(spec, onSpec)("engine_make")} /></FieldGroup>
            <FieldGroup label="Engine Model"><FInput value={spec.engine_model} onChange={s(spec, onSpec)("engine_model")} /></FieldGroup>
            <FieldGroup label="Fuel Type"><FSelect value={spec.fuel_type} onChange={s(spec, onSpec)("fuel_type")} options={["Diesel", "Gas", "LPG", "Natural Gas", "Dual Fuel"]} /></FieldGroup>
            <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>
            <FieldGroup label="Run Time 50% Load (hours)"><FInput value={spec.run_time_50} onChange={s(spec, onSpec)("run_time_50")} /></FieldGroup>
            <FieldGroup label="Run Time Full Load (hours)"><FInput value={spec.run_time_full} onChange={s(spec, onSpec)("run_time_full")} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Sound Level (dBA at 23 ft)"><FInput value={spec.sound_level} onChange={s(spec, onSpec)("sound_level")} /></FieldGroup>
            <FieldGroup label="Emission Tier"><FSelect value={spec.emission_tier} onChange={s(spec, onSpec)("emission_tier")} options={["Tier 4 Final", "Tier 4i", "Tier 3", "Tier 2", "Non-Certified", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Transfer Switch"><FSelect value={spec.transfer_switch} onChange={s(spec, onSpec)("transfer_switch")} options={["Included", "Compatible", "N/A"]} /></FieldGroup>
            <FieldGroup label="Hour Meter Reading"><FInput value={spec.hour_meter} onChange={s(spec, onSpec)("hour_meter")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Outlet Panel Configuration" span={4}><FInput value={config.outlet_panel_config} onChange={s(config, onConfig)("outlet_panel_config")} /></FieldGroup>
            <FieldGroup label="Enclosure"><FSelect value={config.enclosure} onChange={s(config, onConfig)("enclosure")} options={["Open Frame", "Weather Enclosed", "Sound Attenuated", "Level 1", "Level 2", "Custom"]} /></FieldGroup>
            <FieldGroup label="Trailer Mounted"><FSelect value={config.trailer_mounted} onChange={s(config, onConfig)("trailer_mounted")} options={["Yes-Single Axle", "Yes-Tandem Axle", "No-Skid Mount", "No-Stationary"]} /></FieldGroup>
            {isTrailer && <FieldGroup label="DOT Road Legal"><FSelect value={config.dot_road_legal} onChange={s(config, onConfig)("dot_road_legal")} options={["Yes", "No", "Unknown"]} /></FieldGroup>}
            <FieldGroup label="Cold Start"><FSelect value={config.cold_start} onChange={s(config, onConfig)("cold_start")} options={["Block Heater", "Glow Plug", "Battery Warmer", "Ether Aid", "None"]} /></FieldGroup>
            <FieldGroup label="Battery Condition"><FSelect value={config.battery_condition} onChange={s(config, onConfig)("battery_condition")} options={["Good", "Weak", "Needs Replacement", "N/A"]} /></FieldGroup>
            <FieldGroup label="Auto Start / Remote Start"><FSelect value={config.auto_start} onChange={s(config, onConfig)("auto_start")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Load Bank Tested"><FSelect value={config.load_bank_tested} onChange={s(config, onConfig)("load_bank_tested")} options={["Yes", "No", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}