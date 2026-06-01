import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileArrowMessageBoard({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isMessageBoard = spec.board_type && (spec.board_type.toLowerCase().includes("matrix") || spec.board_type.toLowerCase().includes("combination"));
  const isSolar = spec.power_source && spec.power_source.toLowerCase().includes("solar");

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Arrow / Message Board" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit / Frame Serial"><FInput value={serial.unit_frame_serial} onChange={s(serial, onSerial)("unit_frame_serial")} /></FieldGroup>
            <FieldGroup label="Controller Serial"><FInput value={serial.controller_serial} onChange={s(serial, onSerial)("controller_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Board Type"><FSelect value={spec.board_type} onChange={s(spec, onSpec)("board_type")} options={["Arrow Board", "Full-Matrix Message Board", "Combination Arrow-Message", "Speed Feedback", "Radar Speed Sign"]} /></FieldGroup>
            <FieldGroup label="Display Size"><FInput value={spec.display_size} onChange={s(spec, onSpec)("display_size")} placeholder="e.g. 4ft x 8ft" /></FieldGroup>
            <FieldGroup label="Display Technology"><FSelect value={spec.display_technology} onChange={s(spec, onSpec)("display_technology")} options={["LED", "Bulb-Incandescent", "Reflective"]} /></FieldGroup>
            {isMessageBoard && <FieldGroup label="Pixel Matrix"><FInput value={spec.pixel_matrix} onChange={s(spec, onSpec)("pixel_matrix")} placeholder="e.g. 32x8" /></FieldGroup>}
            <FieldGroup label="Colors"><FSelect value={spec.colors} onChange={s(spec, onSpec)("colors")} options={["Amber", "Full Color RGB", "Red", "White", "Amber + White"]} /></FieldGroup>
            <FieldGroup label="Visibility Distance (ft)"><FInput value={spec.visibility_distance} onChange={s(spec, onSpec)("visibility_distance")} /></FieldGroup>
            <FieldGroup label="Power Source"><FSelect value={spec.power_source} onChange={s(spec, onSpec)("power_source")} options={["Solar + Battery", "Generator", "Grid Power", "Battery Only", "Vehicle-Mounted"]} /></FieldGroup>
            {isSolar && <FieldGroup label="Solar Panel Wattage"><FInput value={spec.solar_panel_wattage} onChange={s(spec, onSpec)("solar_panel_wattage")} /></FieldGroup>}
            <FieldGroup label="Battery Type"><FSelect value={spec.battery_type} onChange={s(spec, onSpec)("battery_type")} options={["Lead Acid", "Lithium", "AGM", "N-A"]} /></FieldGroup>
            <FieldGroup label="Battery Capacity"><FInput value={spec.battery_capacity} onChange={s(spec, onSpec)("battery_capacity")} placeholder="e.g. 200 Ah" /></FieldGroup>
            <FieldGroup label="Controller"><FSelect value={spec.controller} onChange={s(spec, onSpec)("controller")} options={["Onboard Keypad", "Wireless Remote", "Cellular", "Software", "Bluetooth"]} /></FieldGroup>
            <FieldGroup label="NTCIP Compliant"><FSelect value={spec.ntcip_compliant} onChange={s(spec, onSpec)("ntcip_compliant")} options={["Yes", "No", "Unknown"]} /></FieldGroup>
            <FieldGroup label="MUTCD Compliant"><FSelect value={spec.mutcd_compliant} onChange={s(spec, onSpec)("mutcd_compliant")} options={["Yes", "No", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Trailer"><FSelect value={spec.trailer} onChange={s(spec, onSpec)("trailer")} options={["Single Axle", "Tandem Axle", "Vehicle-Mounted", "Portable"]} /></FieldGroup>
            <FieldGroup label="DOT Road Legal"><FSelect value={spec.dot_road_legal} onChange={s(spec, onSpec)("dot_road_legal")} options={["Yes", "No", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Stored Messages (count)"><FInput value={config.stored_messages_count} onChange={s(config, onConfig)("stored_messages_count")} /></FieldGroup>
            <FieldGroup label="Pre-Programmed Messages"><FSelect value={config.pre_programmed_messages} onChange={s(config, onConfig)("pre_programmed_messages")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Auto Dimming / Photocell"><FSelect value={config.auto_dimming_photocell} onChange={s(config, onConfig)("auto_dimming_photocell")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Outriggers"><FSelect value={config.outriggers} onChange={s(config, onConfig)("outriggers")} options={["Manual", "Hydraulic", "None"]} /></FieldGroup>
            <FieldGroup label="Hydraulic Raise / Lower"><FSelect value={config.hydraulic_raise_lower} onChange={s(config, onConfig)("hydraulic_raise_lower")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Radar Speed Detection"><FSelect value={config.radar_speed_detection} onChange={s(config, onConfig)("radar_speed_detection")} options={["Integrated", "No"]} /></FieldGroup>
            <FieldGroup label="Data Logging"><FSelect value={config.data_logging} onChange={s(config, onConfig)("data_logging")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}