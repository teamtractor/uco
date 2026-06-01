import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileDozer({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Dozer" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial (PIN)"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Track Frame Serial (Left)"><FInput value={serial.track_frame_left} onChange={s(serial, onSerial)("track_frame_left")} /></FieldGroup>
            <FieldGroup label="Track Frame Serial (Right)"><FInput value={serial.track_frame_right} onChange={s(serial, onSerial)("track_frame_right")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Blade Type"><FSelect value={spec.blade_type} onChange={s(spec, onSpec)("blade_type")} options={["Straight-S", "Angle", "PAT - Power Angle Tilt", "U-Blade", "Semi-U", "6-Way"]} /></FieldGroup>
            <FieldGroup label="Blade Width (ft)"><FInput value={spec.blade_width} onChange={s(spec, onSpec)("blade_width")} /></FieldGroup>
            <FieldGroup label="Blade Height (in)"><FInput value={spec.blade_height} onChange={s(spec, onSpec)("blade_height")} /></FieldGroup>
            <FieldGroup label="Blade Capacity (cu yd)"><FInput value={spec.blade_capacity} onChange={s(spec, onSpec)("blade_capacity")} /></FieldGroup>
            <FieldGroup label="Ground Pressure (PSI)"><FInput value={spec.ground_pressure} onChange={s(spec, onSpec)("ground_pressure")} /></FieldGroup>
            <FieldGroup label="Track Type"><FSelect value={spec.track_type} onChange={s(spec, onSpec)("track_type")} options={["Steel Grouser", "Rubber", "Steel with Rubber Pads"]} /></FieldGroup>
            <FieldGroup label="Track Shoe Width (in)"><FInput value={spec.track_shoe_width} onChange={s(spec, onSpec)("track_shoe_width")} /></FieldGroup>
            <FieldGroup label="Track Gauge (in)"><FInput value={spec.track_gauge} onChange={s(spec, onSpec)("track_gauge")} /></FieldGroup>
            <FieldGroup label="Ground Clearance (in)"><FInput value={spec.ground_clearance} onChange={s(spec, onSpec)("ground_clearance")} /></FieldGroup>
            <FieldGroup label="Fuel Type"><FSelect value={spec.fuel_type} onChange={s(spec, onSpec)("fuel_type")} options={["Diesel", "Gas"]} /></FieldGroup>
            <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>
            <FieldGroup label="Drive Type"><FSelect value={spec.drive_type} onChange={s(spec, onSpec)("drive_type")} options={["Hydrostatic", "Powershift", "Direct Drive"]} /></FieldGroup>
            <FieldGroup label="Max Travel Speed (mph)"><FInput value={spec.max_travel_speed} onChange={s(spec, onSpec)("max_travel_speed")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Cab / ROPS"><FSelect value={config.cab_rops} onChange={s(config, onConfig)("cab_rops")} options={["Open ROPS", "Canopy", "Cab w/ Heat", "Cab w/ Heat & A/C"]} /></FieldGroup>
            <FieldGroup label="Ripper Equipped"><FSelect value={config.ripper} onChange={s(config, onConfig)("ripper")} options={["None", "Single Shank", "Multi-Shank 3", "Multi-Shank 5"]} /></FieldGroup>
            <FieldGroup label="Winch Equipped"><FSelect value={config.winch} onChange={s(config, onConfig)("winch")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Slope / Grade Indicator"><FSelect value={config.slope_grade_indicator} onChange={s(config, onConfig)("slope_grade_indicator")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Differential Steering"><FSelect value={config.differential_steering} onChange={s(config, onConfig)("differential_steering")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Undercarriage Condition"><FSelect value={config.undercarriage_condition} onChange={s(config, onConfig)("undercarriage_condition")} options={["New", "Good - Over 70%", "Fair - 40-70%", "Poor - Under 40%", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Track Condition % Left"><FInput value={config.track_condition_left} onChange={s(config, onConfig)("track_condition_left")} /></FieldGroup>
            <FieldGroup label="Track Condition % Right"><FInput value={config.track_condition_right} onChange={s(config, onConfig)("track_condition_right")} /></FieldGroup>
            <FieldGroup label="Idler / Roller Condition"><FSelect value={config.idler_roller_condition} onChange={s(config, onConfig)("idler_roller_condition")} options={["Good", "Fair", "Worn", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Sprocket Condition"><FSelect value={config.sprocket_condition} onChange={s(config, onConfig)("sprocket_condition")} options={["Good", "Fair", "Worn", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Condition Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}