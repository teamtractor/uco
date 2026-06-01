import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileAirCompressor({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isElectric = (spec.power_source || "").toLowerCase().includes("electric");
  const isTrailer = (config.trailer_mounted || "").toLowerCase().includes("yes");

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Air Compressor" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit / Frame Serial"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Compressor Pump Serial"><FInput value={serial.pump_serial} onChange={s(serial, onSerial)("pump_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Compressor Type"><FSelect value={spec.compressor_type} onChange={s(spec, onSpec)("compressor_type")} options={["Towable Rotary Screw", "Towable Reciprocating", "Portable Reciprocating", "Stationary Rotary Screw", "Stationary Reciprocating", "PTO-Driven"]} /></FieldGroup>
            <FieldGroup label="Rated CFM at PSI"><FInput value={spec.rated_cfm_at_psi} onChange={s(spec, onSpec)("rated_cfm_at_psi")} placeholder="e.g. 185 CFM @ 100 PSI" /></FieldGroup>
            <FieldGroup label="Max Pressure (PSI)"><FInput value={spec.max_pressure_psi} onChange={s(spec, onSpec)("max_pressure_psi")} /></FieldGroup>
            <FieldGroup label="Rated CFM"><FInput value={spec.rated_cfm} onChange={s(spec, onSpec)("rated_cfm")} /></FieldGroup>
            <FieldGroup label="Free Air Delivery (CFM)"><FInput value={spec.free_air_delivery_cfm} onChange={s(spec, onSpec)("free_air_delivery_cfm")} /></FieldGroup>
            <FieldGroup label="Power Source"><FSelect value={spec.power_source} onChange={s(spec, onSpec)("power_source")} options={["Diesel", "Gas", "Electric", "PTO"]} /></FieldGroup>
            {!isElectric && <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>}
            {!isElectric && <FieldGroup label="Engine Make"><FInput value={spec.engine_make} onChange={s(spec, onSpec)("engine_make")} /></FieldGroup>}
            {isElectric && <FieldGroup label="Motor HP"><FInput value={spec.motor_hp} onChange={s(spec, onSpec)("motor_hp")} /></FieldGroup>}
            {isElectric && <FieldGroup label="Voltage"><FInput value={spec.voltage} onChange={s(spec, onSpec)("voltage")} /></FieldGroup>}
            {!isElectric && <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>}
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Sound Level (dBA)"><FInput value={spec.sound_level} onChange={s(spec, onSpec)("sound_level")} /></FieldGroup>
            <FieldGroup label="Aftercooler"><FSelect value={spec.aftercooler} onChange={s(spec, onSpec)("aftercooler")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Air Dryer"><FSelect value={spec.air_dryer} onChange={s(spec, onSpec)("air_dryer")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Emission Tier"><FSelect value={spec.emission_tier} onChange={s(spec, onSpec)("emission_tier")} options={["Tier 4 Final", "Tier 4i", "Tier 3", "Tier 2", "Non-Certified", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Hour Meter Reading"><FInput value={spec.hour_meter} onChange={s(spec, onSpec)("hour_meter")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Number of Outlets"><FInput value={config.num_outlets} onChange={s(config, onConfig)("num_outlets")} /></FieldGroup>
            <FieldGroup label="Outlet Sizes"><FInput value={config.outlet_sizes} onChange={s(config, onConfig)("outlet_sizes")} /></FieldGroup>
            <FieldGroup label="Trailer Mounted"><FSelect value={config.trailer_mounted} onChange={s(config, onConfig)("trailer_mounted")} options={["Yes-Single Axle", "Yes-Tandem Axle", "No-Skid Mount", "No-Stationary", "Cart"]} /></FieldGroup>
            {isTrailer && <FieldGroup label="DOT Road Legal"><FSelect value={config.dot_road_legal} onChange={s(config, onConfig)("dot_road_legal")} options={["Yes", "No", "Unknown"]} /></FieldGroup>}
            <FieldGroup label="Air Tank Capacity (gal)"><FInput value={config.air_tank_capacity} onChange={s(config, onConfig)("air_tank_capacity")} /></FieldGroup>
            <FieldGroup label="Cold Start"><FSelect value={config.cold_start} onChange={s(config, onConfig)("cold_start")} options={["Block Heater", "Glow Plug", "None"]} /></FieldGroup>
            <FieldGroup label="Oil Separator"><FSelect value={config.oil_separator} onChange={s(config, onConfig)("oil_separator")} options={["Serviceable", "Needs Replacement", "N/A"]} /></FieldGroup>
            <FieldGroup label="Air Filter Condition"><FSelect value={config.air_filter_condition} onChange={s(config, onConfig)("air_filter_condition")} options={["Good", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Belt Condition"><FSelect value={config.belt_condition} onChange={s(config, onConfig)("belt_condition")} options={["Good", "Worn", "Needs Replacement", "N/A"]} /></FieldGroup>
            <FieldGroup label="Hose Reel"><FSelect value={config.hose_reel} onChange={s(config, onConfig)("hose_reel")} options={["Included", "Not Included"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}