import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileTelehandler({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Telehandler / Compact Telehandler" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial (PIN)"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Max Lift Capacity (lbs)"><FInput value={spec.max_lift_capacity} onChange={s(spec, onSpec)("max_lift_capacity")} /></FieldGroup>
            <FieldGroup label="Max Lift Height (ft)"><FInput value={spec.max_lift_height} onChange={s(spec, onSpec)("max_lift_height")} /></FieldGroup>
            <FieldGroup label="Max Forward Reach (ft)"><FInput value={spec.max_forward_reach} onChange={s(spec, onSpec)("max_forward_reach")} /></FieldGroup>
            <FieldGroup label="Capacity at Max Height (lbs)"><FInput value={spec.capacity_at_max_height} onChange={s(spec, onSpec)("capacity_at_max_height")} /></FieldGroup>
            <FieldGroup label="Capacity at Max Reach (lbs)"><FInput value={spec.capacity_at_max_reach} onChange={s(spec, onSpec)("capacity_at_max_reach")} /></FieldGroup>
            <FieldGroup label="Drive Type"><FSelect value={spec.drive_type} onChange={s(spec, onSpec)("drive_type")} options={["2WD", "4WD"]} /></FieldGroup>
            <FieldGroup label="Steering Mode"><FSelect value={spec.steering_mode} onChange={s(spec, onSpec)("steering_mode")} options={["2-Wheel", "4-Wheel", "Crab", "Multi-Mode"]} /></FieldGroup>
            <FieldGroup label="Transmission Type"><FSelect value={spec.transmission_type} onChange={s(spec, onSpec)("transmission_type")} options={["Powershift", "Hydrostatic", "Manual"]} /></FieldGroup>
            <FieldGroup label="Boom Sections"><FInput value={spec.boom_sections} onChange={s(spec, onSpec)("boom_sections")} /></FieldGroup>
            <FieldGroup label="Fuel Type"><FSelect value={spec.fuel_type} onChange={s(spec, onSpec)("fuel_type")} options={["Diesel", "Gas", "Electric"]} /></FieldGroup>
            <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>
            <FieldGroup label="Tire Type"><FSelect value={spec.tire_type} onChange={s(spec, onSpec)("tire_type")} options={["Pneumatic", "Solid", "Foam-Filled"]} /></FieldGroup>
            <FieldGroup label="Tire Size"><FInput value={spec.tire_size} onChange={s(spec, onSpec)("tire_size")} /></FieldGroup>
            <FieldGroup label="Tire Condition %"><FInput value={spec.tire_condition} onChange={s(spec, onSpec)("tire_condition")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Cab / ROPS"><FSelect value={config.cab_rops} onChange={s(config, onConfig)("cab_rops")} options={["Open ROPS", "Cab w/ Heat", "Cab w/ Heat & A/C"]} /></FieldGroup>
            <FieldGroup label="Carriage / Attachment Plate"><FSelect value={config.carriage_type} onChange={s(config, onConfig)("carriage_type")} options={["Universal SSQA", "Skid Steer QA", "JCB Type", "Proprietary", "Pin-On"]} /></FieldGroup>
            <FieldGroup label="Stabilizers / Outriggers"><FSelect value={config.stabilizers} onChange={s(config, onConfig)("stabilizers")} options={["None", "Manual", "Hydraulic"]} /></FieldGroup>
            <FieldGroup label="Load Moment Indicator"><FSelect value={config.load_moment_indicator} onChange={s(config, onConfig)("load_moment_indicator")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Auxiliary Hydraulics"><FSelect value={config.aux_hydraulics} onChange={s(config, onConfig)("aux_hydraulics")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Attachments Included" span={4}><FInput value={config.attachments_included} onChange={s(config, onConfig)("attachments_included")} /></FieldGroup>
            <FieldGroup label="Cosmetic Condition Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}