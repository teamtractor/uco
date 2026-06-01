import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileTruckCommercialVehicle({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Truck / Commercial Vehicle" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="VIN"><FInput value={serial.vin} onChange={s(serial, onSerial)("vin")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Transmission Serial"><FInput value={serial.transmission_serial} onChange={s(serial, onSerial)("transmission_serial")} /></FieldGroup>
            <FieldGroup label="Title Number"><FInput value={serial.title_number} onChange={s(serial, onSerial)("title_number")} /></FieldGroup>
            <FieldGroup label="License Plate"><FInput value={serial.license_plate} onChange={s(serial, onSerial)("license_plate")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Vehicle Type"><FSelect value={spec.vehicle_type} onChange={s(spec, onSpec)("vehicle_type")} options={["Pickup Truck", "Flatbed Truck", "Dump Truck", "Box Truck", "Service Truck", "Semi Tractor", "Cargo Van", "Cab & Chassis", "Other"]} /></FieldGroup>
            <FieldGroup label="GVWR (lbs)"><FInput value={spec.gvwr} onChange={s(spec, onSpec)("gvwr")} /></FieldGroup>
            <FieldGroup label="Engine Make"><FInput value={spec.engine_make} onChange={s(spec, onSpec)("engine_make")} placeholder="e.g. Cummins" /></FieldGroup>
            <FieldGroup label="Engine Size / Displacement"><FInput value={spec.engine_size_displacement} onChange={s(spec, onSpec)("engine_size_displacement")} placeholder="e.g. 6.7L" /></FieldGroup>
            <FieldGroup label="Fuel Type"><FSelect value={spec.fuel_type} onChange={s(spec, onSpec)("fuel_type")} options={["Diesel", "Gas", "CNG", "Electric", "Hybrid"]} /></FieldGroup>
            <FieldGroup label="Transmission"><FSelect value={spec.transmission} onChange={s(spec, onSpec)("transmission")} options={["Automatic", "Manual", "Automated Manual"]} /></FieldGroup>
            <FieldGroup label="Drive Configuration"><FSelect value={spec.drive_configuration} onChange={s(spec, onSpec)("drive_configuration")} options={["4x2", "4x4", "6x4", "6x6"]} /></FieldGroup>
            <FieldGroup label="Axle Configuration"><FSelect value={spec.axle_configuration} onChange={s(spec, onSpec)("axle_configuration")} options={["Single Rear", "Tandem Rear", "Tag Axle"]} /></FieldGroup>
            <FieldGroup label="Cab Type"><FSelect value={spec.cab_type} onChange={s(spec, onSpec)("cab_type")} options={["Regular Cab", "Extended Cab", "Crew Cab", "Day Cab", "Sleeper"]} /></FieldGroup>
            <FieldGroup label="Odometer Reading"><FInput value={spec.odometer_reading} onChange={s(spec, onSpec)("odometer_reading")} /></FieldGroup>
            <FieldGroup label="Brake Type"><FSelect value={spec.brake_type} onChange={s(spec, onSpec)("brake_type")} options={["Air", "Hydraulic", "Air-Over-Hydraulic"]} /></FieldGroup>
            <FieldGroup label="Tire Size Front"><FInput value={spec.tire_size_front} onChange={s(spec, onSpec)("tire_size_front")} placeholder="e.g. 11R22.5" /></FieldGroup>
            <FieldGroup label="Tire Size Rear"><FInput value={spec.tire_size_rear} onChange={s(spec, onSpec)("tire_size_rear")} placeholder="e.g. 11R22.5" /></FieldGroup>
            <FieldGroup label="Tire Condition (%)"><FInput value={spec.tire_condition_percent} onChange={s(spec, onSpec)("tire_condition_percent")} placeholder="e.g. 75" /></FieldGroup>
            <FieldGroup label="GVW Class"><FSelect value={spec.gvw_class} onChange={s(spec, onSpec)("gvw_class")} options={["Class 1-3 Light", "Class 4-5 Medium", "Class 6-7 Heavy", "Class 8"]} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Body Type"><FSelect value={config.body_type} onChange={s(config, onConfig)("body_type")} options={["None-Cab Chassis", "Flatbed", "Dump", "Service Body", "Box-Van", "Stakebed", "Other"]} /></FieldGroup>
            <FieldGroup label="Body Make"><FInput value={config.body_make} onChange={s(config, onConfig)("body_make")} placeholder="e.g. Knapheide" /></FieldGroup>
            <FieldGroup label="Body Length (ft)"><FInput value={config.body_length} onChange={s(config, onConfig)("body_length")} /></FieldGroup>
            <FieldGroup label="PTO"><FSelect value={config.pto} onChange={s(config, onConfig)("pto")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Liftgate"><FSelect value={config.liftgate} onChange={s(config, onConfig)("liftgate")} options={["Yes", "No", "N-A"]} /></FieldGroup>
            <FieldGroup label="Air Compressor"><FSelect value={config.air_compressor} onChange={s(config, onConfig)("air_compressor")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Fifth Wheel"><FSelect value={config.fifth_wheel} onChange={s(config, onConfig)("fifth_wheel")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Pintle Hitch"><FSelect value={config.pintle_hitch} onChange={s(config, onConfig)("pintle_hitch")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Toolboxes"><FSelect value={config.toolboxes} onChange={s(config, onConfig)("toolboxes")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Crane / Boom"><FSelect value={config.crane_boom} onChange={s(config, onConfig)("crane_boom")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Title Status"><FSelect value={config.title_status} onChange={s(config, onConfig)("title_status")} options={["Clean", "Salvage", "Branded", "Rebuilt", "Pending"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}