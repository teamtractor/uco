import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileLoaderAttachment({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Loader Attachment" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Part Number"><FInput value={serial.part_number} onChange={s(serial, onSerial)("part_number")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Attachment Type"><FSelect value={spec.attachment_type} onChange={s(spec, onSpec)("attachment_type")} options={["Loader Bucket", "Fork Set", "Quick Hitch-Coupler", "Loader Subframe", "Hay Spear", "Bale Grapple", "Snow Pusher", "Material Bucket", "Light Material Bucket", "Rock Bucket", "4-in-1 Bucket", "Other"]} /></FieldGroup>
            <FieldGroup label="Mount Type"><FSelect value={spec.mount_type} onChange={s(spec, onSpec)("mount_type")} options={["Pin-On", "Global Euro", "Skid Steer", "Proprietary-OEM"]} /></FieldGroup>
            <FieldGroup label="Compatible Loader Model"><FInput value={spec.compatible_loader_model} onChange={s(spec, onSpec)("compatible_loader_model")} placeholder="e.g. L220" /></FieldGroup>
            <FieldGroup label="Compatible Tractor Models" span={4}><FInput value={spec.compatible_tractor_models} onChange={s(spec, onSpec)("compatible_tractor_models")} placeholder="List compatible tractor models" /></FieldGroup>
            <FieldGroup label="Width (in)"><FInput value={spec.width} onChange={s(spec, onSpec)("width")} /></FieldGroup>
            <FieldGroup label="Capacity (cu ft or lbs)"><FInput value={spec.capacity} onChange={s(spec, onSpec)("capacity")} placeholder="e.g. 3.5 cu ft or 2500 lbs" /></FieldGroup>
            <FieldGroup label="Weight (lbs)"><FInput value={spec.weight} onChange={s(spec, onSpec)("weight")} /></FieldGroup>
            <FieldGroup label="Hitch Category"><FSelect value={spec.hitch_category} onChange={s(spec, onSpec)("hitch_category")} options={["N-A", "Cat 1", "Cat 1-2", "Cat 2", "Cat 2-3"]} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Cutting Edge Condition"><FSelect value={config.cutting_edge_condition} onChange={s(config, onConfig)("cutting_edge_condition")} options={["New", "Good", "Worn", "Needs Replacement", "N-A"]} /></FieldGroup>
            <FieldGroup label="Mounting Hardware Included"><FSelect value={config.mounting_hardware_included} onChange={s(config, onConfig)("mounting_hardware_included")} options={["Yes", "No", "Partial"]} /></FieldGroup>
            <FieldGroup label="Teeth / Bolt-On Edge"><FSelect value={config.teeth_bolt_on_edge} onChange={s(config, onConfig)("teeth_bolt_on_edge")} options={["Included", "Not Included", "N-A"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}