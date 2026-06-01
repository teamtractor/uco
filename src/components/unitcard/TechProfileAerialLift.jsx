import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileAerialLift({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isBoom = spec.lift_type && (spec.lift_type.toLowerCase().includes("boom"));
  const isArticulating = spec.lift_type && spec.lift_type.toLowerCase().includes("articulating");
  const isElectric = spec.power_source && spec.power_source.toLowerCase().includes("electric");
  const isRoughTerrain = spec.terrain_rating && (spec.terrain_rating.toLowerCase().includes("rough") || spec.terrain_rating.toLowerCase().includes("terrain"));

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Aerial Lift" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial PIN / VIN"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine / Motor Serial"><FInput value={serial.engine_motor_serial} onChange={s(serial, onSerial)("engine_motor_serial")} /></FieldGroup>
            <FieldGroup label="Platform Serial"><FInput value={serial.platform_serial} onChange={s(serial, onSerial)("platform_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Lift Type"><FSelect value={spec.lift_type} onChange={s(spec, onSpec)("lift_type")} options={["Scissor Lift", "Boom Lift Articulating", "Boom Lift Telescopic", "Boom Lift Straight", "Vertical Mast", "Personnel Lift", "Atrium Lift", "Trailer-Mounted", "Other"]} /></FieldGroup>
            <FieldGroup label="Terrain Rating"><FSelect value={spec.terrain_rating} onChange={s(spec, onSpec)("terrain_rating")} options={["Indoor Only-Slab", "Rough Terrain", "All Terrain", "Industrial"]} /></FieldGroup>
            <FieldGroup label="Platform Height (ft)"><FInput value={spec.platform_height} onChange={s(spec, onSpec)("platform_height")} /></FieldGroup>
            <FieldGroup label="Working Height (ft)"><FInput value={spec.working_height} onChange={s(spec, onSpec)("working_height")} /></FieldGroup>
            {isBoom && <FieldGroup label="Horizontal Reach (ft)"><FInput value={spec.horizontal_reach} onChange={s(spec, onSpec)("horizontal_reach")} /></FieldGroup>}
            {isArticulating && <FieldGroup label="Up & Over Clearance (ft)"><FInput value={spec.up_over_clearance} onChange={s(spec, onSpec)("up_over_clearance")} /></FieldGroup>}
            <FieldGroup label="Platform Capacity (lbs)"><FInput value={spec.platform_capacity} onChange={s(spec, onSpec)("platform_capacity")} /></FieldGroup>
            <FieldGroup label="Platform Size L x W (in)"><FInput value={spec.platform_size} onChange={s(spec, onSpec)("platform_size")} placeholder="e.g. 42x42" /></FieldGroup>
            <FieldGroup label="Platform Extension"><FSelect value={spec.platform_extension} onChange={s(spec, onSpec)("platform_extension")} options={["Roll-Out", "Slide-Out", "Fixed", "N-A"]} /></FieldGroup>
            <FieldGroup label="Power Source"><FSelect value={spec.power_source} onChange={s(spec, onSpec)("power_source")} options={["Electric-Battery", "Diesel", "Gas", "LPG", "Dual Fuel", "Hybrid", "Bi-Energy"]} /></FieldGroup>
            {isElectric && <FieldGroup label="Battery Type"><FSelect value={spec.battery_type} onChange={s(spec, onSpec)("battery_type")} options={["Lead Acid", "Lithium Ion", "AGM", "N-A"]} /></FieldGroup>}
            {isElectric && <FieldGroup label="Battery Voltage"><FInput value={spec.battery_voltage} onChange={s(spec, onSpec)("battery_voltage")} /></FieldGroup>}
            {isElectric && <FieldGroup label="Charger"><FSelect value={spec.charger} onChange={s(spec, onSpec)("charger")} options={["Onboard", "External", "Both", "N-A"]} /></FieldGroup>}
            {!isElectric && <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>}
            <FieldGroup label="Drive Speed Stowed (mph)"><FInput value={spec.drive_speed_stowed} onChange={s(spec, onSpec)("drive_speed_stowed")} /></FieldGroup>
            <FieldGroup label="Drive Speed Elevated (mph)"><FInput value={spec.drive_speed_elevated} onChange={s(spec, onSpec)("drive_speed_elevated")} /></FieldGroup>
            <FieldGroup label="Drive Type"><FSelect value={spec.drive_type} onChange={s(spec, onSpec)("drive_type")} options={["2WD", "4WD", "Non-Driving", "Proportional"]} /></FieldGroup>
            {isRoughTerrain && <FieldGroup label="Oscillating Axle"><FSelect value={spec.oscillating_axle} onChange={s(spec, onSpec)("oscillating_axle")} options={["Yes", "No"]} /></FieldGroup>}
            <FieldGroup label="Stowed Dimensions L x W x H"><FInput value={spec.stowed_dimensions} onChange={s(spec, onSpec)("stowed_dimensions")} placeholder="e.g. 8x5x12" /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Gradeability (%)"><FInput value={spec.gradeability} onChange={s(spec, onSpec)("gradeability")} placeholder="e.g. 25" /></FieldGroup>
            <FieldGroup label="Tire Type"><FSelect value={spec.tire_type} onChange={s(spec, onSpec)("tire_type")} options={["Solid Non-Marking", "Solid Marking", "Foam Filled", "Pneumatic", "Poly"]} /></FieldGroup>
            <FieldGroup label="Tire Size"><FInput value={spec.tire_size} onChange={s(spec, onSpec)("tire_size")} /></FieldGroup>
            <FieldGroup label="Tire Condition (%)"><FInput value={spec.tire_condition} onChange={s(spec, onSpec)("tire_condition")} placeholder="e.g. 80" /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Leveling Jacks"><FSelect value={config.leveling_jacks} onChange={s(config, onConfig)("leveling_jacks")} options={["Auto-Level", "Manual", "None"]} /></FieldGroup>
            <FieldGroup label="Outriggers"><FSelect value={config.outriggers} onChange={s(config, onConfig)("outriggers")} options={["Yes-Manual", "Yes-Hydraulic", "No"]} /></FieldGroup>
            <FieldGroup label="Pothole Protection"><FSelect value={config.pothole_protection} onChange={s(config, onConfig)("pothole_protection")} options={["Yes", "No", "N-A"]} /></FieldGroup>
            <FieldGroup label="Tilt Alarm / Sensor"><FSelect value={config.tilt_alarm} onChange={s(config, onConfig)("tilt_alarm")} options={["Yes", "No"]} /></FieldGroup>
            {isBoom && <FieldGroup label="Platform Rotation"><FSelect value={config.platform_rotation} onChange={s(config, onConfig)("platform_rotation")} options={["None", "Hydraulic", "Manual"]} /></FieldGroup>}
            <FieldGroup label="Pipe Rack / Tool Tray"><FSelect value={config.pipe_rack} onChange={s(config, onConfig)("pipe_rack")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Welding Lead Hooks"><FSelect value={config.welding_lead_hooks} onChange={s(config, onConfig)("welding_lead_hooks")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Lanyard Anchor Points (count)"><FInput value={config.lanyard_anchor_points} onChange={s(config, onConfig)("lanyard_anchor_points")} /></FieldGroup>
            <FieldGroup label="Ground Control"><FSelect value={config.ground_control} onChange={s(config, onConfig)("ground_control")} options={["Full Override", "Limited", "Emergency Only"]} /></FieldGroup>
            <FieldGroup label="Annual Inspection Current"><FSelect value={config.annual_inspection_current} onChange={s(config, onConfig)("annual_inspection_current")} options={["Yes", "No", "Expired", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Last Annual Inspection"><FInput value={config.last_annual_inspection} onChange={s(config, onConfig)("last_annual_inspection")} type="date" /></FieldGroup>
            <FieldGroup label="ANSI A92 Compliance"><FSelect value={config.ansi_a92_compliance} onChange={s(config, onConfig)("ansi_a92_compliance")} options={["Current", "Expired", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Function Test Results" span={4}><FInput value={config.function_test_results} onChange={s(config, onConfig)("function_test_results")} placeholder="Describe test results" /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}