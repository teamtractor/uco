import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileWheelLoader({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Wheel Loader" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial (PIN)"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Transmission Serial"><FInput value={serial.transmission_serial} onChange={s(serial, onSerial)("transmission_serial")} /></FieldGroup>
            <FieldGroup label="Front Axle Serial"><FInput value={serial.front_axle_serial} onChange={s(serial, onSerial)("front_axle_serial")} /></FieldGroup>
            <FieldGroup label="Rear Axle Serial"><FInput value={serial.rear_axle_serial} onChange={s(serial, onSerial)("rear_axle_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Loader Class"><FSelect value={spec.loader_class} onChange={s(spec, onSpec)("loader_class")} options={["Compact", "Small", "Medium", "Large"]} /></FieldGroup>
            <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>
            <FieldGroup label="Engine Make"><FInput value={spec.engine_make} onChange={s(spec, onSpec)("engine_make")} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Bucket Capacity (cu yd)"><FInput value={spec.bucket_capacity} onChange={s(spec, onSpec)("bucket_capacity")} /></FieldGroup>
            <FieldGroup label="Rated Payload (lbs)"><FInput value={spec.rated_payload} onChange={s(spec, onSpec)("rated_payload")} /></FieldGroup>
            <FieldGroup label="Tipping Load Full Turn (lbs)"><FInput value={spec.tipping_load_full_turn} onChange={s(spec, onSpec)("tipping_load_full_turn")} /></FieldGroup>
            <FieldGroup label="Breakout Force (lbs)"><FInput value={spec.breakout_force} onChange={s(spec, onSpec)("breakout_force")} /></FieldGroup>
            <FieldGroup label="Dump Height (ft)"><FInput value={spec.dump_height} onChange={s(spec, onSpec)("dump_height")} /></FieldGroup>
            <FieldGroup label="Dump Reach (ft)"><FInput value={spec.dump_reach} onChange={s(spec, onSpec)("dump_reach")} /></FieldGroup>
            <FieldGroup label="Hinge Pin Height (ft)"><FInput value={spec.hinge_pin_height} onChange={s(spec, onSpec)("hinge_pin_height")} /></FieldGroup>
            <FieldGroup label="Articulation Angle (deg)"><FInput value={spec.articulation_angle} onChange={s(spec, onSpec)("articulation_angle")} /></FieldGroup>
            <FieldGroup label="Steering Type"><FSelect value={spec.steering_type} onChange={s(spec, onSpec)("steering_type")} options={["Articulated", "Articulated + Rear Steer"]} /></FieldGroup>
            <FieldGroup label="Transmission"><FSelect value={spec.transmission_type} onChange={s(spec, onSpec)("transmission_type")} options={["Powershift", "Hydrostatic", "CVT", "Torque Converter"]} /></FieldGroup>
            <FieldGroup label="Number of Speeds"><FInput value={spec.num_speeds} onChange={s(spec, onSpec)("num_speeds")} /></FieldGroup>
            <FieldGroup label="Drive Configuration"><FSelect value={spec.drive_config} onChange={s(spec, onSpec)("drive_config")} options={["4WD", "AWD", "Front Wheel Assist"]} /></FieldGroup>
            <FieldGroup label="Axle Type"><FSelect value={spec.axle_type} onChange={s(spec, onSpec)("axle_type")} options={["Fixed", "Limited Slip", "Open Diff", "Locking"]} /></FieldGroup>
            <FieldGroup label="Cab Type"><FSelect value={spec.cab_type} onChange={s(spec, onSpec)("cab_type")} options={["Enclosed w/ AC", "Enclosed w/o AC", "Canopy-ROPS"]} /></FieldGroup>
            <FieldGroup label="Ride Control"><FSelect value={spec.ride_control} onChange={s(spec, onSpec)("ride_control")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Auxiliary Hydraulics"><FSelect value={spec.aux_hydraulics} onChange={s(spec, onSpec)("aux_hydraulics")} options={["3rd Function", "4th Function", "None"]} /></FieldGroup>
            <FieldGroup label="Fuel Type"><FSelect value={spec.fuel_type} onChange={s(spec, onSpec)("fuel_type")} options={["Diesel"]} /></FieldGroup>
            <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>
            <FieldGroup label="Tire Size"><FInput value={spec.tire_size} onChange={s(spec, onSpec)("tire_size")} /></FieldGroup>
            <FieldGroup label="Tire Type"><FSelect value={spec.tire_type} onChange={s(spec, onSpec)("tire_type")} options={["L2", "L3", "L5", "Snow-Grooved", "Solid", "Foam Filled"]} /></FieldGroup>
            <FieldGroup label="Tire Condition %"><FInput value={spec.tire_condition} onChange={s(spec, onSpec)("tire_condition")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Bucket Type"><FSelect value={config.bucket_type} onChange={s(config, onConfig)("bucket_type")} options={["GP", "Multi-Purpose", "Light Material", "Rock", "Side Dump", "Other"]} /></FieldGroup>
            <FieldGroup label="Quick Coupler"><FSelect value={config.quick_coupler} onChange={s(config, onConfig)("quick_coupler")} options={["Yes-ISO", "Yes-Proprietary", "No-Pin On"]} /></FieldGroup>
            <FieldGroup label="Forks Included"><FSelect value={config.forks_included} onChange={s(config, onConfig)("forks_included")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Fork Capacity (lbs)"><FInput value={config.fork_capacity} onChange={s(config, onConfig)("fork_capacity")} /></FieldGroup>
            <FieldGroup label="Additional Buckets" span={2}><FInput value={config.additional_buckets} onChange={s(config, onConfig)("additional_buckets")} /></FieldGroup>
            <FieldGroup label="Other Attachments" span={2}><FInput value={config.other_attachments} onChange={s(config, onConfig)("other_attachments")} /></FieldGroup>
            <FieldGroup label="Differential Lock"><FSelect value={config.diff_lock} onChange={s(config, onConfig)("diff_lock")} options={["Yes-Front", "Yes-Rear", "Yes-Both", "No"]} /></FieldGroup>
            <FieldGroup label="Auto-Lube"><FSelect value={config.auto_lube} onChange={s(config, onConfig)("auto_lube")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Reversing Camera"><FSelect value={config.reversing_camera} onChange={s(config, onConfig)("reversing_camera")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Scale System"><FSelect value={config.scale_system} onChange={s(config, onConfig)("scale_system")} options={["Yes-Onboard", "No"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}