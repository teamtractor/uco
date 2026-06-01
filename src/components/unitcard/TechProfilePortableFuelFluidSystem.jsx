import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfilePortableFuelFluidSystem({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const showPumpFlowRate = spec.pump_type && spec.pump_type !== "None";

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Portable Fuel / Fluid System" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit / Tank Serial"><FInput value={serial.unit_tank_serial} onChange={s(serial, onSerial)("unit_tank_serial")} /></FieldGroup>
            <FieldGroup label="Pump Serial"><FInput value={serial.pump_serial} onChange={s(serial, onSerial)("pump_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="System Type"><FSelect value={spec.system_type} onChange={s(spec, onSpec)("system_type")} options={["Fuel Trailer", "Fuel Tank-Skid", "DEF Transport Tote", "Lube System", "Fluid Stand", "Multi-Fluid Combo", "Waste Oil Tank", "Water Tank-Portable"]} /></FieldGroup>
            <FieldGroup label="Fluid Type"><FSelect value={spec.fluid_type} onChange={s(spec, onSpec)("fluid_type")} options={["Diesel", "Gas", "DEF", "Oil-Lube", "Hydraulic Fluid", "Coolant", "Water", "Multi-Fluid"]} /></FieldGroup>
            <FieldGroup label="Tank Capacity (gal)"><FInput value={spec.tank_capacity} onChange={s(spec, onSpec)("tank_capacity")} /></FieldGroup>
            <FieldGroup label="Tank Material"><FSelect value={spec.tank_material} onChange={s(spec, onSpec)("tank_material")} options={["Steel", "Aluminum", "Polyethylene", "Stainless Steel"]} /></FieldGroup>
            <FieldGroup label="Number of Compartments"><FSelect value={spec.num_compartments} onChange={s(spec, onSpec)("num_compartments")} options={["1", "2", "3", "4", "Multi"]} /></FieldGroup>
            <FieldGroup label="Pump Type"><FSelect value={spec.pump_type} onChange={s(spec, onSpec)("pump_type")} options={["Electric 12V", "Electric 120V", "Pneumatic", "Manual-Hand", "Gas-Powered", "None"]} /></FieldGroup>
            {showPumpFlowRate && <FieldGroup label="Pump Flow Rate (GPM)"><FInput value={spec.pump_flow_rate} onChange={s(spec, onSpec)("pump_flow_rate")} /></FieldGroup>}
            <FieldGroup label="Meter"><FSelect value={spec.meter} onChange={s(spec, onSpec)("meter")} options={["Digital", "Mechanical", "None"]} /></FieldGroup>
            <FieldGroup label="Hose Reel"><FSelect value={spec.hose_reel} onChange={s(spec, onSpec)("hose_reel")} options={["Spring Retract", "Manual", "None"]} /></FieldGroup>
            <FieldGroup label="Hose Length (ft)"><FInput value={spec.hose_length} onChange={s(spec, onSpec)("hose_length")} /></FieldGroup>
            <FieldGroup label="Nozzle Type"><FSelect value={spec.nozzle_type} onChange={s(spec, onSpec)("nozzle_type")} options={["Auto Shutoff", "Manual", "Gravity", "N-A"]} /></FieldGroup>
            <FieldGroup label="Filtration"><FSelect value={spec.filtration} onChange={s(spec, onSpec)("filtration")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="DOT Compliant"><FSelect value={spec.dot_compliant} onChange={s(spec, onSpec)("dot_compliant")} options={["Yes", "No", "Unknown", "N-A"]} /></FieldGroup>
            <FieldGroup label="UL Listed"><FSelect value={spec.ul_listed} onChange={s(spec, onSpec)("ul_listed")} options={["Yes", "No", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Spill Containment"><FSelect value={spec.spill_containment} onChange={s(spec, onSpec)("spill_containment")} options={["Integrated", "Separate", "None"]} /></FieldGroup>
            <FieldGroup label="Operating Weight Empty (lbs)"><FInput value={spec.operating_weight_empty} onChange={s(spec, onSpec)("operating_weight_empty")} /></FieldGroup>
            <FieldGroup label="Operating Weight Full (lbs)"><FInput value={spec.operating_weight_full} onChange={s(spec, onSpec)("operating_weight_full")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Mount Type"><FSelect value={config.mount_type} onChange={s(config, onConfig)("mount_type")} options={["Trailer", "Skid", "Truck-Bed", "Cart", "Stationary"]} /></FieldGroup>
            <FieldGroup label="Trailer DOT Legal"><FSelect value={config.trailer_dot_legal} onChange={s(config, onConfig)("trailer_dot_legal")} options={["Yes", "No", "N-A"]} /></FieldGroup>
            <FieldGroup label="Breakaway Valve"><FSelect value={config.breakaway_valve} onChange={s(config, onConfig)("breakaway_valve")} options={["Yes", "No", "N-A"]} /></FieldGroup>
            <FieldGroup label="Grounding Reel"><FSelect value={config.grounding_reel} onChange={s(config, onConfig)("grounding_reel")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Fill Port"><FSelect value={config.fill_port} onChange={s(config, onConfig)("fill_port")} options={["Top", "Side", "Both"]} /></FieldGroup>
            <FieldGroup label="Sight Gauge / Level Indicator"><FSelect value={config.sight_gauge} onChange={s(config, onConfig)("sight_gauge")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Lockable"><FSelect value={config.lockable} onChange={s(config, onConfig)("lockable")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Heater / Insulated"><FSelect value={config.heater_insulated} onChange={s(config, onConfig)("heater_insulated")} options={["Yes-Heated", "Yes-Insulated", "No"]} /></FieldGroup>
            <FieldGroup label="Certifications" span={4}><FInput value={config.certifications} onChange={s(config, onConfig)("certifications")} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}