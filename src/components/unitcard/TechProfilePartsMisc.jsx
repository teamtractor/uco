import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect, FTextarea } from "./FormInput";

export default function TechProfilePartsMisc({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Parts / Components / Miscellaneous" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial / Part Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial / Part Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Part Serial Number (if available)"><FInput value={serial.part_serial} onChange={s(serial, onSerial)("part_serial")} /></FieldGroup>
            <FieldGroup label="Part Number / SKU (if available)"><FInput value={serial.part_number_sku} onChange={s(serial, onSerial)("part_number_sku")} /></FieldGroup>
            <FieldGroup label="OEM Part Number (if available)"><FInput value={serial.oem_part_number} onChange={s(serial, onSerial)("oem_part_number")} /></FieldGroup>
          </div>
        </div>

        {/* Item Classification */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Item Classification</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Item Category"><FSelect value={spec.item_category} onChange={s(spec, onSpec)("item_category")} options={["Wheel-Rim", "Tire", "Weight - Box or Wheel", "Engine-Drivetrain Component", "Hydraulic Component", "Electrical Component", "Body-Sheet Metal", "Cab Component", "HVAC Unit", "Industrial Equipment", "Shop Equipment", "Safety-Traffic Equipment", "Storage-Container", "Solar-Energy Equipment", "Surveillance-Security", "Fluid-Chemical", "Misc Parts & Hardware", "Other"]} /></FieldGroup>
            <FieldGroup label="Fits Equipment Class"><FSelect value={spec.fits_equipment_class} onChange={s(spec, onSpec)("fits_equipment_class")} options={["Compact Tractor", "Skid Steer-CTL", "Excavator", "Backhoe", "Trailer", "UTV", "Mower", "Wheel Loader", "Telehandler", "Forklift", "Multiple-Universal", "N/A"]} /></FieldGroup>
            <FieldGroup label="Fits Make"><FInput value={spec.fits_make} onChange={s(spec, onSpec)("fits_make")} /></FieldGroup>
            <FieldGroup label="Fits Model(s)"><FInput value={spec.fits_models} onChange={s(spec, onSpec)("fits_models")} /></FieldGroup>
            <FieldGroup label="OEM vs Aftermarket"><FSelect value={spec.oem_vs_aftermarket} onChange={s(spec, onSpec)("oem_vs_aftermarket")} options={["OEM", "Aftermarket", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Superseded By"><FInput value={spec.superseded_by} onChange={s(spec, onSpec)("superseded_by")} placeholder="For obsolete parts" /></FieldGroup>
          </div>
        </div>

        {/* Item Details */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Item Details</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Quantity on Hand"><FInput value={config.quantity} onChange={s(config, onConfig)("quantity")} /></FieldGroup>
            <FieldGroup label="Unit of Measure"><FSelect value={config.unit_of_measure} onChange={s(config, onConfig)("unit_of_measure")} options={["Each", "Pair", "Set", "Box", "Pallet", "Lot"]} /></FieldGroup>
            <FieldGroup label="Weight per Unit (lbs)"><FInput value={config.weight_per_unit} onChange={s(config, onConfig)("weight_per_unit")} /></FieldGroup>
            <FieldGroup label="Dimensions L x W x H"><FInput value={config.dimensions} onChange={s(config, onConfig)("dimensions")} placeholder='e.g. 12" x 6" x 4"' /></FieldGroup>
            <FieldGroup label="Color / Finish"><FInput value={config.color_finish} onChange={s(config, onConfig)("color_finish")} /></FieldGroup>
            <FieldGroup label="Condition"><FSelect value={config.condition} onChange={s(config, onConfig)("condition")} options={["New In Box", "New - Open", "Like New", "Used - Good", "Used - Fair", "Used - Poor", "Core - Rebuildable", "Scrap-Salvage"]} /></FieldGroup>
            <FieldGroup label="Storage Location (bin/bay/lot)"><FInput value={config.storage_location} onChange={s(config, onConfig)("storage_location")} /></FieldGroup>
            <FieldGroup label="Minimum Order Qty"><FInput value={config.min_order_qty} onChange={s(config, onConfig)("min_order_qty")} /></FieldGroup>
            <FieldGroup label="Description / Notes" span={4}><FInput value={config.description_notes} onChange={s(config, onConfig)("description_notes")} /></FieldGroup>
            <FieldGroup label="Compatibility Notes" span={4}><FInput value={config.compatibility_notes} onChange={s(config, onConfig)("compatibility_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}