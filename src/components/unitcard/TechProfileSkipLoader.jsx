import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileSkipLoader({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Skip Loader / Landscape Loader" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial (PIN)"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Transmission Serial"><FInput value={serial.transmission_serial} onChange={s(serial, onSerial)("transmission_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>
            <FieldGroup label="Engine Make"><FInput value={spec.engine_make} onChange={s(spec, onSpec)("engine_make")} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Loader Bucket Capacity (cu yd)"><FInput value={spec.bucket_capacity} onChange={s(spec, onSpec)("bucket_capacity")} /></FieldGroup>
            <FieldGroup label="Loader Lift Capacity (lbs)"><FInput value={spec.lift_capacity} onChange={s(spec, onSpec)("lift_capacity")} /></FieldGroup>
            <FieldGroup label="Loader Breakout Force (lbs)"><FInput value={spec.breakout_force} onChange={s(spec, onSpec)("breakout_force")} /></FieldGroup>
            <FieldGroup label="Dump Height (ft)"><FInput value={spec.dump_height} onChange={s(spec, onSpec)("dump_height")} /></FieldGroup>
            <FieldGroup label="Dump Reach (ft)"><FInput value={spec.dump_reach} onChange={s(spec, onSpec)("dump_reach")} /></FieldGroup>
            <FieldGroup label="Steering Type"><FSelect value={spec.steering_type} onChange={s(spec, onSpec)("steering_type")} options={["Rigid Frame Rear Steer", "Rigid Frame Front Steer", "4-Wheel Steer"]} /></FieldGroup>
            <FieldGroup label="Transmission"><FSelect value={spec.transmission_type} onChange={s(spec, onSpec)("transmission_type")} options={["Powershift", "Shuttle Shift", "Hydrostatic", "Torque Converter"]} /></FieldGroup>
            <FieldGroup label="Drive Configuration"><FSelect value={spec.drive_config} onChange={s(spec, onSpec)("drive_config")} options={["2WD", "4WD"]} /></FieldGroup>
            <FieldGroup label="Cab Type"><FSelect value={spec.cab_type} onChange={s(spec, onSpec)("cab_type")} options={["Enclosed w/ AC", "Enclosed w/o AC", "Canopy-ROPS", "Open ROPS"]} /></FieldGroup>
            <FieldGroup label="Rear Implement Hitch"><FSelect value={spec.rear_hitch} onChange={s(spec, onSpec)("rear_hitch")} options={["3-Point Cat 1", "3-Point Cat 2", "Drawbar", "None"]} /></FieldGroup>
            <FieldGroup label="PTO"><FSelect value={spec.pto} onChange={s(spec, onSpec)("pto")} options={["Rear 540", "Rear 1000", "None"]} /></FieldGroup>
            <FieldGroup label="Auxiliary Hydraulics"><FSelect value={spec.aux_hydraulics} onChange={s(spec, onSpec)("aux_hydraulics")} options={["1 Rear Remote", "2 Rear Remotes", "None"]} /></FieldGroup>
            <FieldGroup label="Fuel Type"><FSelect value={spec.fuel_type} onChange={s(spec, onSpec)("fuel_type")} options={["Diesel", "Gas"]} /></FieldGroup>
            <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>
            <FieldGroup label="Tire Size Front"><FInput value={spec.tire_size_front} onChange={s(spec, onSpec)("tire_size_front")} /></FieldGroup>
            <FieldGroup label="Tire Size Rear"><FInput value={spec.tire_size_rear} onChange={s(spec, onSpec)("tire_size_rear")} /></FieldGroup>
            <FieldGroup label="Tire Condition %"><FInput value={spec.tire_condition} onChange={s(spec, onSpec)("tire_condition")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Loader Quick Coupler"><FSelect value={config.quick_coupler} onChange={s(config, onConfig)("quick_coupler")} options={["Yes", "No-Pin On"]} /></FieldGroup>
            <FieldGroup label="Rear Attachment Included" span={2}><FInput value={config.rear_attachment_included} onChange={s(config, onConfig)("rear_attachment_included")} /></FieldGroup>
            <FieldGroup label="Box Blade / Gannon"><FSelect value={config.box_blade} onChange={s(config, onConfig)("box_blade")} options={["Yes-Included", "No", "Compatible"]} /></FieldGroup>
            <FieldGroup label="Scraper / Grading Attachment"><FSelect value={config.scraper_attachment} onChange={s(config, onConfig)("scraper_attachment")} options={["Yes-Included", "No", "Compatible"]} /></FieldGroup>
            <FieldGroup label="Other Attachments" span={4}><FInput value={config.other_attachments} onChange={s(config, onConfig)("other_attachments")} /></FieldGroup>
            <FieldGroup label="Backhoe Option"><FSelect value={config.backhoe_option} onChange={s(config, onConfig)("backhoe_option")} options={["Yes-Installed", "Available-Not Installed", "Not Available"]} /></FieldGroup>
            <FieldGroup label="Backup Alarm"><FSelect value={config.backup_alarm} onChange={s(config, onConfig)("backup_alarm")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Lights Road Legal"><FSelect value={config.lights_road_legal} onChange={s(config, onConfig)("lights_road_legal")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Slow Moving Vehicle Sign"><FSelect value={config.smv_sign} onChange={s(config, onConfig)("smv_sign")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}