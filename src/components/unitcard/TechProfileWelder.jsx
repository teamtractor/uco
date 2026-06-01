import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileWelder({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isEngine = (spec.power_source || "").toLowerCase().includes("diesel") || (spec.power_source || "").toLowerCase().includes("gas");
  const hasAuxGen = (spec.generator_output || "").toLowerCase().includes("yes");

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Welder / Welding Machine" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Serial"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Engine Serial (if engine-driven)"><FInput value={serial.engine_serial} onChange={s(serial, onSerial)("engine_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Welder Type"><FSelect value={spec.welder_type} onChange={s(spec, onSpec)("welder_type")} options={["Engine-Driven", "Inverter", "MIG", "TIG", "Stick", "Multi-Process", "Wire Feeder Only"]} /></FieldGroup>
            <FieldGroup label="Welding Output Amps"><FInput value={spec.output_amps} onChange={s(spec, onSpec)("output_amps")} placeholder="e.g. 300A" /></FieldGroup>
            <FieldGroup label="Welding Output Volts"><FInput value={spec.output_volts} onChange={s(spec, onSpec)("output_volts")} /></FieldGroup>
            <FieldGroup label="Duty Cycle"><FInput value={spec.duty_cycle} onChange={s(spec, onSpec)("duty_cycle")} placeholder="e.g. 60% @ 300A" /></FieldGroup>
            <FieldGroup label="Welding Processes"><FSelect value={spec.welding_processes} onChange={s(spec, onSpec)("welding_processes")} options={["SMAW-Stick", "GMAW-MIG", "GTAW-TIG", "FCAW", "Multi-Process"]} /></FieldGroup>
            <FieldGroup label="Power Source"><FSelect value={spec.power_source} onChange={s(spec, onSpec)("power_source")} options={["Diesel", "Gas", "Electric 120V", "Electric 240V", "Electric 480V", "Battery"]} /></FieldGroup>
            {isEngine && <FieldGroup label="Engine HP"><FInput value={spec.engine_hp} onChange={s(spec, onSpec)("engine_hp")} /></FieldGroup>}
            {isEngine && <FieldGroup label="Engine Make"><FInput value={spec.engine_make} onChange={s(spec, onSpec)("engine_make")} /></FieldGroup>}
            <FieldGroup label="Generator Output"><FSelect value={spec.generator_output} onChange={s(spec, onSpec)("generator_output")} options={["Yes-with Aux Power", "No", "N/A"]} /></FieldGroup>
            {hasAuxGen && <FieldGroup label="Aux Power (kW)"><FInput value={spec.aux_power_kw} onChange={s(spec, onSpec)("aux_power_kw")} /></FieldGroup>}
            {hasAuxGen && <FieldGroup label="Aux Voltage"><FInput value={spec.aux_voltage} onChange={s(spec, onSpec)("aux_voltage")} /></FieldGroup>}
            {isEngine && <FieldGroup label="Air Compressor"><FSelect value={spec.air_compressor} onChange={s(spec, onSpec)("air_compressor")} options={["Integrated", "No"]} /></FieldGroup>}
            {isEngine && <FieldGroup label="Fuel Capacity (gal)"><FInput value={spec.fuel_capacity} onChange={s(spec, onSpec)("fuel_capacity")} /></FieldGroup>}
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
            <FieldGroup label="Hour Meter Reading"><FInput value={spec.hour_meter} onChange={s(spec, onSpec)("hour_meter")} /></FieldGroup>
            <FieldGroup label="Wire Feed"><FSelect value={spec.wire_feed} onChange={s(spec, onSpec)("wire_feed")} options={["Integrated", "External", "N/A"]} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Trailer / Cart Mounted"><FSelect value={config.trailer_cart} onChange={s(config, onConfig)("trailer_cart")} options={["Yes-Trailer", "Yes-Cart", "No-Skid", "Portable"]} /></FieldGroup>
            <FieldGroup label="Welding Leads Included"><FSelect value={config.welding_leads} onChange={s(config, onConfig)("welding_leads")} options={["Yes-Complete", "Partial", "No"]} /></FieldGroup>
            <FieldGroup label="Lead Length (ft)"><FInput value={config.lead_length} onChange={s(config, onConfig)("lead_length")} /></FieldGroup>
            <FieldGroup label="Ground Clamp"><FSelect value={config.ground_clamp} onChange={s(config, onConfig)("ground_clamp")} options={["Included", "Not Included"]} /></FieldGroup>
            <FieldGroup label="Electrode Holder / Gun"><FSelect value={config.electrode_holder} onChange={s(config, onConfig)("electrode_holder")} options={["Included", "Not Included"]} /></FieldGroup>
            <FieldGroup label="MIG Gun"><FSelect value={config.mig_gun} onChange={s(config, onConfig)("mig_gun")} options={["Included", "Not Included", "N/A"]} /></FieldGroup>
            <FieldGroup label="TIG Torch"><FSelect value={config.tig_torch} onChange={s(config, onConfig)("tig_torch")} options={["Included", "Not Included", "N/A"]} /></FieldGroup>
            <FieldGroup label="Gas Regulator"><FSelect value={config.gas_regulator} onChange={s(config, onConfig)("gas_regulator")} options={["Included", "Not Included", "N/A"]} /></FieldGroup>
            <FieldGroup label="Remote Control"><FSelect value={config.remote_control} onChange={s(config, onConfig)("remote_control")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}