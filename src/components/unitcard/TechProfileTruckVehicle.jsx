import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileTruckVehicle({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Truck / Vehicle" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="VIN"><FInput value={serial.vin} onChange={s(serial, onSerial)("vin")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Transmission Serial"><FInput value={serial.transmission_serial} onChange={s(serial, onSerial)("transmission_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Vehicle Type"><FSelect value={spec.vehicle_type} onChange={s(spec, onSpec)("vehicle_type")} options={["Pickup", "Flatbed Truck", "Service-Utility Truck", "Dump Truck", "Van-Cargo", "Box Truck", "Cab & Chassis", "Boom Truck", "Water Truck", "Military Surplus", "Other"]} /></FieldGroup>
            <FieldGroup label="GVWR (lbs)"><FInput value={spec.gvwr} onChange={s(spec, onSpec)("gvwr")} /></FieldGroup>
            <FieldGroup label="Engine Make / Model"><FInput value={spec.engine_make_model} onChange={s(spec, onSpec)("engine_make_model")} /></FieldGroup>
            <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>
            <FieldGroup label="Engine Displacement"><FInput value={spec.engine_displacement} onChange={s(spec, onSpec)("engine_displacement")} /></FieldGroup>
            <FieldGroup label="Fuel Type"><FSelect value={spec.fuel_type} onChange={s(spec, onSpec)("fuel_type")} options={["Diesel", "Gas", "Flex Fuel", "Hybrid", "Electric", "CNG"]} /></FieldGroup>
            <FieldGroup label="Transmission"><FSelect value={spec.transmission} onChange={s(spec, onSpec)("transmission")} options={["Automatic", "Manual", "Allison Automatic", "Eaton Manual", "CVT"]} /></FieldGroup>
            <FieldGroup label="Transmission Speeds"><FInput value={spec.transmission_speeds} onChange={s(spec, onSpec)("transmission_speeds")} /></FieldGroup>
            <FieldGroup label="Drive Configuration"><FSelect value={spec.drive_configuration} onChange={s(spec, onSpec)("drive_configuration")} options={["4x2", "4x4", "6x4", "6x6", "AWD"]} /></FieldGroup>
            <FieldGroup label="Cab Type"><FSelect value={spec.cab_type} onChange={s(spec, onSpec)("cab_type")} options={["Regular Cab", "Extended Cab", "Crew Cab", "Day Cab", "Cab-Over"]} /></FieldGroup>
            <FieldGroup label="Bed / Body Type"><FSelect value={spec.bed_body_type} onChange={s(spec, onSpec)("bed_body_type")} options={["Standard Bed", "Long Bed", "Flatbed", "Service Body", "Dump Body", "Van Body", "Stake", "Rollback", "None - Cab & Chassis"]} /></FieldGroup>
            <FieldGroup label="Bed / Body Length (ft)"><FInput value={spec.bed_body_length} onChange={s(spec, onSpec)("bed_body_length")} /></FieldGroup>
            <FieldGroup label="Wheelbase (in)"><FInput value={spec.wheelbase} onChange={s(spec, onSpec)("wheelbase")} /></FieldGroup>
            <FieldGroup label="Odometer Reading (miles)"><FInput value={spec.odometer} onChange={s(spec, onSpec)("odometer")} /></FieldGroup>
            <FieldGroup label="Tire Size"><FInput value={spec.tire_size} onChange={s(spec, onSpec)("tire_size")} /></FieldGroup>
            <FieldGroup label="Tire Condition %"><FInput value={spec.tire_condition} onChange={s(spec, onSpec)("tire_condition")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="CDL Required"><FSelect value={config.cdl_required} onChange={s(config, onConfig)("cdl_required")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Emissions / CARB Compliant"><FSelect value={config.emissions_carb} onChange={s(config, onConfig)("emissions_carb")} options={["Yes", "No", "Exempt", "Unknown"]} /></FieldGroup>
            <FieldGroup label="DEF / DPF System"><FSelect value={config.def_dpf} onChange={s(config, onConfig)("def_dpf")} options={["Yes - Working", "Yes - Deleted", "No - Pre-Emissions", "N/A"]} /></FieldGroup>
            <FieldGroup label="AC / Heat Working"><FSelect value={config.ac_heat} onChange={s(config, onConfig)("ac_heat")} options={["Both Working", "AC Only", "Heat Only", "Neither", "N/A"]} /></FieldGroup>
            <FieldGroup label="Tow Package"><FSelect value={config.tow_package} onChange={s(config, onConfig)("tow_package")} options={["Yes - Gooseneck & Bumper", "Yes - Bumper Only", "Yes - Gooseneck Only", "No"]} /></FieldGroup>
            <FieldGroup label="PTO Equipped"><FSelect value={config.pto_equipped} onChange={s(config, onConfig)("pto_equipped")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Crane / Lift Equipped"><FInput value={config.crane_lift_equipped} onChange={s(config, onConfig)("crane_lift_equipped")} /></FieldGroup>
            <FieldGroup label="Title Status"><FSelect value={config.title_status} onChange={s(config, onConfig)("title_status")} options={["Clean", "Salvage", "Branded", "Rebuilt"]} /></FieldGroup>
            <FieldGroup label="Paint / Body Condition"><FSelect value={config.paint_body_condition} onChange={s(config, onConfig)("paint_body_condition")} options={["Excellent", "Good", "Fair", "Poor", "Fleet Wrap"]} /></FieldGroup>
            <FieldGroup label="Interior Condition"><FSelect value={config.interior_condition} onChange={s(config, onConfig)("interior_condition")} options={["Excellent", "Good", "Fair", "Poor"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Condition Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational / Mechanical Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}