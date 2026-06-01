import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileCrawlerDozer({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const hasRipper = spec.ripper && spec.ripper !== "None";

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Crawler Dozer" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial / PIN"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Transmission Serial"><FInput value={serial.transmission_serial} onChange={s(serial, onSerial)("transmission_serial")} /></FieldGroup>
            <FieldGroup label="Undercarriage Serial"><FInput value={serial.undercarriage_serial} onChange={s(serial, onSerial)("undercarriage_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>
            <FieldGroup label="Engine Make"><FInput value={spec.engine_make} onChange={s(spec, onSpec)("engine_make")} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Blade Type"><FSelect value={spec.blade_type} onChange={s(spec, onSpec)("blade_type")} options={["Straight-S", "Semi-U", "U-Blade", "Angle", "PAT", "VPAT"]} /></FieldGroup>
            <FieldGroup label="Blade Width (ft)"><FInput value={spec.blade_width} onChange={s(spec, onSpec)("blade_width")} /></FieldGroup>
            <FieldGroup label="Blade Height (in)"><FInput value={spec.blade_height} onChange={s(spec, onSpec)("blade_height")} /></FieldGroup>
            <FieldGroup label="Blade Capacity (cu yd)"><FInput value={spec.blade_capacity} onChange={s(spec, onSpec)("blade_capacity")} /></FieldGroup>
            <FieldGroup label="Drive Type"><FSelect value={spec.drive_type} onChange={s(spec, onSpec)("drive_type")} options={["Hydrostatic", "Powershift", "Direct Drive"]} /></FieldGroup>
            <FieldGroup label="Transmission"><FSelect value={spec.transmission} onChange={s(spec, onSpec)("transmission")} options={["Hydrostatic", "Powershift", "Torque Converter"]} /></FieldGroup>
            <FieldGroup label="Track Type"><FSelect value={spec.track_type} onChange={s(spec, onSpec)("track_type")} options={["Steel Grouser", "Rubber", "Steel w/ Rubber Pads"]} /></FieldGroup>
            <FieldGroup label="Track Width (in)"><FInput value={spec.track_width} onChange={s(spec, onSpec)("track_width")} /></FieldGroup>
            <FieldGroup label="Track Shoe Count / Side"><FInput value={spec.track_shoe_count} onChange={s(spec, onSpec)("track_shoe_count")} /></FieldGroup>
            <FieldGroup label="Undercarriage Condition (%)"><FInput value={spec.undercarriage_condition} onChange={s(spec, onSpec)("undercarriage_condition")} placeholder="e.g. 75" /></FieldGroup>
            <FieldGroup label="Ground Pressure (PSI)"><FInput value={spec.ground_pressure} onChange={s(spec, onSpec)("ground_pressure")} /></FieldGroup>
            <FieldGroup label="Ripper"><FSelect value={spec.ripper} onChange={s(spec, onSpec)("ripper")} options={["Single Shank", "Multi-Shank", "None"]} /></FieldGroup>
            <FieldGroup label="Cab / Canopy"><FSelect value={spec.cab_canopy} onChange={s(spec, onSpec)("cab_canopy")} options={["Enclosed w/ AC", "Enclosed w/o AC", "Canopy-ROPS", "Open ROPS"]} /></FieldGroup>
            <FieldGroup label="Grade Control"><FSelect value={spec.grade_control} onChange={s(spec, onSpec)("grade_control")} options={["GPS Ready", "Laser Ready", "Slope Sensor", "None"]} /></FieldGroup>
            <FieldGroup label="Fuel Type"><FSelect value={spec.fuel_type} onChange={s(spec, onSpec)("fuel_type")} options={["Diesel"]} /></FieldGroup>
            <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>
            <FieldGroup label="Drawbar Pull (lbs)"><FInput value={spec.drawbar_pull} onChange={s(spec, onSpec)("drawbar_pull")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {hasRipper && <FieldGroup label="Ripper Make / Model"><FInput value={config.ripper_make_model} onChange={s(config, onConfig)("ripper_make_model")} /></FieldGroup>}
            <FieldGroup label="Sweeps / Side Cutters"><FSelect value={config.sweeps_side_cutters} onChange={s(config, onConfig)("sweeps_side_cutters")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Winch"><FSelect value={config.winch} onChange={s(config, onConfig)("winch")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="PAT Blade Tilt"><FSelect value={config.pat_blade_tilt} onChange={s(config, onConfig)("pat_blade_tilt")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Final Drive Condition"><FSelect value={config.final_drive_condition} onChange={s(config, onConfig)("final_drive_condition")} options={["Good", "Fair", "Worn", "Needs Service"]} /></FieldGroup>
            <FieldGroup label="Sprocket Condition"><FSelect value={config.sprocket_condition} onChange={s(config, onConfig)("sprocket_condition")} options={["Good", "Fair", "Worn", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Idler Condition"><FSelect value={config.idler_condition} onChange={s(config, onConfig)("idler_condition")} options={["Good", "Fair", "Worn", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Roller Condition"><FSelect value={config.roller_condition} onChange={s(config, onConfig)("roller_condition")} options={["Good", "Fair", "Worn", "Needs Replacement"]} /></FieldGroup>
            <FieldGroup label="Track Sag (in)"><FInput value={config.track_sag} onChange={s(config, onConfig)("track_sag")} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}