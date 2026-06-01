import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileSkidSteelExcavatorAttachment({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isExcavator = spec.mount_type && spec.mount_type.toLowerCase().includes("excavator");
  const isHydraulic = spec.hydraulic_requirements && spec.hydraulic_requirements !== "None-Mechanical";
  const isBucketGrapple = spec.attachment_type && (spec.attachment_type.toLowerCase().includes("bucket") || spec.attachment_type.toLowerCase().includes("grapple"));
  const isBreaker = spec.attachment_type && spec.attachment_type.toLowerCase().includes("breaker");
  const isAugerBreaker = spec.attachment_type && (spec.attachment_type.toLowerCase().includes("auger") || spec.attachment_type.toLowerCase().includes("breaker"));

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Skid Steel / Excavator Attachment" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Alt Serial / Part Number"><FInput value={serial.alt_serial_part_number} onChange={s(serial, onSerial)("alt_serial_part_number")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Attachment Type"><FSelect value={spec.attachment_type} onChange={s(spec, onSpec)("attachment_type")} options={["Bucket", "Grapple", "Auger", "Hydraulic Breaker-Hammer", "Pallet Forks", "Brush Cutter", "Stump Grinder", "Concrete Crusher", "Demolition Pulverizer", "Plate Compactor", "Planer", "Trencher", "Rock Saw", "Sweeper", "Tree Puller", "Tilt Rotator", "Other"]} /></FieldGroup>
            <FieldGroup label="Mount Type"><FSelect value={spec.mount_type} onChange={s(spec, onSpec)("mount_type")} options={["Universal Skid Steer", "Excavator Pin-On", "Excavator Quick Coupler", "Dedicated-Proprietary"]} /></FieldGroup>
            {isExcavator && <FieldGroup label="Pin Spacing"><FInput value={spec.pin_spacing} onChange={s(spec, onSpec)("pin_spacing")} /></FieldGroup>}
            <FieldGroup label="Compatible Machine Size"><FInput value={spec.compatible_machine_size} onChange={s(spec, onSpec)("compatible_machine_size")} placeholder="e.g. 40-50 HP" /></FieldGroup>
            <FieldGroup label="Working Width (in)"><FInput value={spec.working_width} onChange={s(spec, onSpec)("working_width")} /></FieldGroup>
            <FieldGroup label="Weight (lbs)"><FInput value={spec.weight} onChange={s(spec, onSpec)("weight")} /></FieldGroup>
            <FieldGroup label="Hydraulic Requirements"><FSelect value={spec.hydraulic_requirements} onChange={s(spec, onSpec)("hydraulic_requirements")} options={["None-Mechanical", "Standard Flow", "High Flow", "Bidirectional", "Aux Circuit Required"]} /></FieldGroup>
            {isHydraulic && <FieldGroup label="Hydraulic Flow Required (GPM)"><FInput value={spec.hydraulic_flow_gpm} onChange={s(spec, onSpec)("hydraulic_flow_gpm")} /></FieldGroup>}
            {isHydraulic && <FieldGroup label="Operating Pressure (PSI)"><FInput value={spec.operating_pressure_psi} onChange={s(spec, onSpec)("operating_pressure_psi")} /></FieldGroup>}
            {isBucketGrapple && <FieldGroup label="Breakout Force (lbs)"><FInput value={spec.breakout_force} onChange={s(spec, onSpec)("breakout_force")} /></FieldGroup>}
            {isBreaker && <FieldGroup label="Impact Energy (ft-lbs)"><FInput value={spec.impact_energy} onChange={s(spec, onSpec)("impact_energy")} /></FieldGroup>}
            {isAugerBreaker && <FieldGroup label="Bit / Tool Size"><FInput value={spec.bit_tool_size} onChange={s(spec, onSpec)("bit_tool_size")} /></FieldGroup>}
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Mounting Hardware Included"><FSelect value={config.mounting_hardware_included} onChange={s(config, onConfig)("mounting_hardware_included")} options={["Yes-Complete", "Partial", "No"]} /></FieldGroup>
            <FieldGroup label="Hoses Included"><FSelect value={config.hoses_included} onChange={s(config, onConfig)("hoses_included")} options={["Yes", "No", "N-A"]} /></FieldGroup>
            <FieldGroup label="Wear Item Condition" span={4}><FInput value={config.wear_item_condition} onChange={s(config, onConfig)("wear_item_condition")} placeholder="Describe wear items" /></FieldGroup>
            <FieldGroup label="Replacement Parts Needed" span={4}><FInput value={config.replacement_parts_needed} onChange={s(config, onConfig)("replacement_parts_needed")} placeholder="List any parts needed" /></FieldGroup>
            <FieldGroup label="Compatible Makes / Models" span={4}><FInput value={config.compatible_makes_models} onChange={s(config, onConfig)("compatible_makes_models")} placeholder="List compatible machines" /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}