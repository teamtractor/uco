import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileLightTower({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const powerSource = (spec.power_source || "").toLowerCase();
  const isEngine = powerSource.includes("diesel") || powerSource.includes("gas");
  const isSolar = powerSource.includes("solar");
  const hasTrailer = (config.trailer || "").toLowerCase() !== "none" && config.trailer;
  const hasOutlets = (config.receptacle_panel || "").toLowerCase().includes("yes");

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Light Tower" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit / Frame Serial"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Tower Type"><FSelect value={spec.tower_type} onChange={s(spec, onSpec)("tower_type")} options={["Towable", "Stationary", "Cart-Mounted", "Solar"]} /></FieldGroup>
            <FieldGroup label="Number of Lights"><FSelect value={spec.num_lights} onChange={s(spec, onSpec)("num_lights")} options={["4", "6", "8", "Other"]} /></FieldGroup>
            <FieldGroup label="Light Type"><FSelect value={spec.light_type} onChange={s(spec, onSpec)("light_type")} options={["Metal Halide", "LED", "Hybrid"]} /></FieldGroup>
            <FieldGroup label="Light Output (watts/fixture)"><FInput value={spec.watts_per_fixture} onChange={s(spec, onSpec)("watts_per_fixture")} /></FieldGroup>
            <FieldGroup label="Total Output (lumens)"><FInput value={spec.total_lumens} onChange={s(spec, onSpec)("total_lumens")} /></FieldGroup>
            <FieldGroup label="Mast Height Extended (ft)"><FInput value={spec.mast_height_extended} onChange={s(spec, onSpec)("mast_height_extended")} /></FieldGroup>
            <FieldGroup label="Mast Height Stowed (ft)"><FInput value={spec.mast_height_stowed} onChange={s(spec, onSpec)("mast_height_stowed")} /></FieldGroup>
            <FieldGroup label="Mast Type"><FSelect value={spec.mast_type} onChange={s(spec, onSpec)("mast_type")} options={["Vertical", "Rotating", "Fixed"]} /></FieldGroup>
            <FieldGroup label="Mast Rotation (degrees)"><FInput value={spec.mast_rotation} onChange={s(spec, onSpec)("mast_rotation")} /></FieldGroup>
            <FieldGroup label="Light Aim"><FSelect value={spec.light_aim} onChange={s(spec, onSpec)("light_aim")} options={["Manual", "Electric", "Hydraulic"]} /></FieldGroup>
            <FieldGroup label="Power Source"><FSelect value={spec.power_source} onChange={s(spec, onSpec)("power_source")} options={["Diesel", "Gas", "Solar", "Solar-Diesel Hybrid", "Battery", "Electric Grid"]} /></FieldGroup>
            {isEngine && <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>}
            {isEngine && <FieldGroup label="Engine Make"><FInput value={spec.engine_make} onChange={s(spec, onSpec)("engine_make")} /></FieldGroup>}
            {isEngine && <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>}
            <FieldGroup label="Run Time (hours)"><FInput value={spec.run_time} onChange={s(spec, onSpec)("run_time")} /></FieldGroup>
            {isSolar && <FieldGroup label="Solar Panel Wattage"><FInput value={spec.solar_panel_wattage} onChange={s(spec, onSpec)("solar_panel_wattage")} /></FieldGroup>}
            {isSolar && <FieldGroup label="Battery Bank"><FInput value={spec.battery_bank} onChange={s(spec, onSpec)("battery_bank")} /></FieldGroup>}
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Sound Level (dBA)"><FInput value={spec.sound_level} onChange={s(spec, onSpec)("sound_level")} /></FieldGroup>
            <FieldGroup label="Hour Meter Reading"><FInput value={spec.hour_meter} onChange={s(spec, onSpec)("hour_meter")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Trailer"><FSelect value={config.trailer} onChange={s(config, onConfig)("trailer")} options={["Single Axle", "Tandem Axle", "Cart", "Skid", "None"]} /></FieldGroup>
            {hasTrailer && <FieldGroup label="DOT Road Legal"><FSelect value={config.dot_road_legal} onChange={s(config, onConfig)("dot_road_legal")} options={["Yes", "No", "Unknown"]} /></FieldGroup>}
            <FieldGroup label="Outriggers"><FSelect value={config.outriggers} onChange={s(config, onConfig)("outriggers")} options={["Manual", "Hydraulic", "None"]} /></FieldGroup>
            <FieldGroup label="Auto Start / Dusk-Dawn Sensor"><FSelect value={config.auto_start} onChange={s(config, onConfig)("auto_start")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Wind Rating (mph)"><FInput value={config.wind_rating} onChange={s(config, onConfig)("wind_rating")} /></FieldGroup>
            <FieldGroup label="Receptacle Panel"><FSelect value={config.receptacle_panel} onChange={s(config, onConfig)("receptacle_panel")} options={["Yes-with Outlets", "No"]} /></FieldGroup>
            {hasOutlets && <FieldGroup label="Outlet Details"><FInput value={config.outlet_details} onChange={s(config, onConfig)("outlet_details")} /></FieldGroup>}
            <FieldGroup label="Balloon Light Option"><FSelect value={config.balloon_light} onChange={s(config, onConfig)("balloon_light")} options={["Yes", "No", "N/A"]} /></FieldGroup>
            <FieldGroup label="Mast Winch Condition"><FSelect value={config.mast_winch_condition} onChange={s(config, onConfig)("mast_winch_condition")} options={["Good", "Fair", "Needs Service", "N/A"]} /></FieldGroup>
            <FieldGroup label="Bulb / LED Condition"><FSelect value={config.bulb_condition} onChange={s(config, onConfig)("bulb_condition")} options={["All Working", "Partial", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}