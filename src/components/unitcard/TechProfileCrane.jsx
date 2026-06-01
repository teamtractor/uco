import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileCrane({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const hasJib = spec.jib && spec.jib !== "No";

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Crane / Boom" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial PIN / VIN"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
            <FieldGroup label="Boom Serial"><FInput value={serial.boom_serial} onChange={s(serial, onSerial)("boom_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Crane Type"><FSelect value={spec.crane_type} onChange={s(spec, onSpec)("crane_type")} options={["Rough Terrain", "All Terrain", "Crawler Crane", "Boom Truck", "Carry Deck", "Mini Crane", "Knuckle Boom", "Other"]} /></FieldGroup>
            <FieldGroup label="Max Lift Capacity (tons)"><FInput value={spec.max_lift_capacity} onChange={s(spec, onSpec)("max_lift_capacity")} /></FieldGroup>
            <FieldGroup label="Max Boom Length (ft)"><FInput value={spec.max_boom_length} onChange={s(spec, onSpec)("max_boom_length")} /></FieldGroup>
            <FieldGroup label="Max Tip Height (ft)"><FInput value={spec.max_tip_height} onChange={s(spec, onSpec)("max_tip_height")} /></FieldGroup>
            <FieldGroup label="Boom Type"><FSelect value={spec.boom_type} onChange={s(spec, onSpec)("boom_type")} options={["Telescopic", "Lattice", "Knuckle", "Fixed", "Articulating"]} /></FieldGroup>
            <FieldGroup label="Boom Sections (count)"><FInput value={spec.boom_sections} onChange={s(spec, onSpec)("boom_sections")} /></FieldGroup>
            <FieldGroup label="Jib"><FSelect value={spec.jib} onChange={s(spec, onSpec)("jib")} options={["Yes-Fixed", "Yes-Offsettable", "No", "Available"]} /></FieldGroup>
            {hasJib && <FieldGroup label="Jib Length (ft)"><FInput value={spec.jib_length} onChange={s(spec, onSpec)("jib_length")} /></FieldGroup>}
            <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>
            <FieldGroup label="Engine Make"><FInput value={spec.engine_make} onChange={s(spec, onSpec)("engine_make")} /></FieldGroup>
            <FieldGroup label="Drive Configuration"><FSelect value={spec.drive_configuration} onChange={s(spec, onSpec)("drive_configuration")} options={["2x4", "4x4", "6x4", "6x6", "Tracked", "Stationary"]} /></FieldGroup>
            <FieldGroup label="Transmission"><FSelect value={spec.transmission} onChange={s(spec, onSpec)("transmission")} options={["Automatic", "Powershift", "Hydrostatic", "Manual"]} /></FieldGroup>
            <FieldGroup label="Outrigger Type"><FSelect value={spec.outrigger_type} onChange={s(spec, onSpec)("outrigger_type")} options={["H-Style", "A-Frame", "X-Style", "None", "Integral"]} /></FieldGroup>
            <FieldGroup label="Outrigger Spread (ft)"><FInput value={spec.outrigger_spread} onChange={s(spec, onSpec)("outrigger_spread")} /></FieldGroup>
            <FieldGroup label="Counterweight (lbs)"><FInput value={spec.counterweight} onChange={s(spec, onSpec)("counterweight")} /></FieldGroup>
            <FieldGroup label="Swing Type"><FSelect value={spec.swing_type} onChange={s(spec, onSpec)("swing_type")} options={["Full 360", "Limited", "Non-Rotating", "Continuous"]} /></FieldGroup>
            <FieldGroup label="Cab Type"><FSelect value={spec.cab_type} onChange={s(spec, onSpec)("cab_type")} options={["Enclosed w/ AC", "Enclosed w/o AC", "Open"]} /></FieldGroup>
            <FieldGroup label="Anti-Two-Block"><FSelect value={spec.anti_two_block} onChange={s(spec, onSpec)("anti_two_block")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Load Moment Indicator"><FSelect value={spec.load_moment_indicator} onChange={s(spec, onSpec)("load_moment_indicator")} options={["Yes-LMI", "Yes-RCL", "No"]} /></FieldGroup>
            <FieldGroup label="Fuel Type"><FSelect value={spec.fuel_type} onChange={s(spec, onSpec)("fuel_type")} options={["Diesel", "Gas", "Electric"]} /></FieldGroup>
            <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Tire / Track Size"><FInput value={spec.tire_track_size} onChange={s(spec, onSpec)("tire_track_size")} /></FieldGroup>
            <FieldGroup label="Tire / Track Condition (%)"><FInput value={spec.tire_track_condition} onChange={s(spec, onSpec)("tire_track_condition")} placeholder="e.g. 75" /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Wire Rope Diameter (in)"><FInput value={config.wire_rope_diameter} onChange={s(config, onConfig)("wire_rope_diameter")} /></FieldGroup>
            <FieldGroup label="Wire Rope Length (ft)"><FInput value={config.wire_rope_length} onChange={s(config, onConfig)("wire_rope_length")} /></FieldGroup>
            <FieldGroup label="Wire Rope Condition"><FSelect value={config.wire_rope_condition} onChange={s(config, onConfig)("wire_rope_condition")} options={["New", "Good", "Fair", "Needs Replacement", "Needs Inspection"]} /></FieldGroup>
            <FieldGroup label="Hook Block"><FSelect value={config.hook_block} onChange={s(config, onConfig)("hook_block")} options={["Single", "2-Part", "3-Part", "4-Part", "5-Part"]} /></FieldGroup>
            <FieldGroup label="Headache Ball"><FSelect value={config.headache_ball} onChange={s(config, onConfig)("headache_ball")} options={["Included", "Not Included"]} /></FieldGroup>
            <FieldGroup label="Auxiliary Winch"><FSelect value={config.auxiliary_winch} onChange={s(config, onConfig)("auxiliary_winch")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Man Basket"><FSelect value={config.man_basket} onChange={s(config, onConfig)("man_basket")} options={["Included", "Not Included", "N-A"]} /></FieldGroup>
            <FieldGroup label="Last Structural Inspection"><FInput value={config.last_structural_inspection} onChange={s(config, onConfig)("last_structural_inspection")} type="date" /></FieldGroup>
            <FieldGroup label="Last Annual Inspection"><FInput value={config.last_annual_inspection} onChange={s(config, onConfig)("last_annual_inspection")} type="date" /></FieldGroup>
            <FieldGroup label="OSHA / ANSI Compliance"><FSelect value={config.osha_ansi_compliance} onChange={s(config, onConfig)("osha_ansi_compliance")} options={["Current", "Expired", "Unknown", "N-A"]} /></FieldGroup>
            <FieldGroup label="Certifications" span={4}><FInput value={config.certifications} onChange={s(config, onConfig)("certifications")} placeholder="List certifications" /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}