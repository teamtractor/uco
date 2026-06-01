import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

export default function TechProfileSurveillanceUnit({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const isSolar = (spec.power_source || "").toLowerCase().includes("solar");
  const hasTrailer = (config.trailer || "").toLowerCase() !== "n/a" && (config.trailer || "").toLowerCase() !== "n-a" && config.trailer;

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Mobile Surveillance Unit" />
      <div className="bg-white p-4 space-y-4">

        {/* Serial Numbers */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Serial Numbers</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit / Trailer Serial"><FInput value={serial.unit_serial} onChange={s(serial, onSerial)("unit_serial")} /></FieldGroup>
            <FieldGroup label="Controller / NVR Serial"><FInput value={serial.nvr_serial} onChange={s(serial, onSerial)("nvr_serial")} /></FieldGroup>
            <FieldGroup label="Solar Panel Serial"><FInput value={serial.solar_serial} onChange={s(serial, onSerial)("solar_serial")} /></FieldGroup>
          </div>
        </div>

        {/* Technical Specs */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Technical Specifications</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Unit Type"><FSelect value={spec.unit_type} onChange={s(spec, onSpec)("unit_type")} options={["Trailer-Mounted Solar", "Trailer-Mounted Generator", "Pole-Mounted", "Vehicle-Mounted", "Portable Stand"]} /></FieldGroup>
            <FieldGroup label="Manufacturer / Platform"><FInput value={spec.manufacturer_platform} onChange={s(spec, onSpec)("manufacturer_platform")} /></FieldGroup>
            <FieldGroup label="Number of Cameras"><FInput value={spec.num_cameras} onChange={s(spec, onSpec)("num_cameras")} /></FieldGroup>
            <FieldGroup label="Camera Type"><FSelect value={spec.camera_type} onChange={s(spec, onSpec)("camera_type")} options={["PTZ", "Fixed", "PTZ + Fixed", "Thermal", "Thermal + Optical"]} /></FieldGroup>
            <FieldGroup label="Camera Resolution"><FSelect value={spec.camera_resolution} onChange={s(spec, onSpec)("camera_resolution")} options={["1080p", "2MP", "4MP", "4K-8MP", "Mixed"]} /></FieldGroup>
            <FieldGroup label="Night Vision"><FSelect value={spec.night_vision} onChange={s(spec, onSpec)("night_vision")} options={["IR", "White Light", "Starlight", "Thermal", "None"]} /></FieldGroup>
            <FieldGroup label="Recording"><FSelect value={spec.recording} onChange={s(spec, onSpec)("recording")} options={["Onboard NVR", "Cloud", "Both", "Live Only"]} /></FieldGroup>
            <FieldGroup label="Storage Capacity (TB)"><FInput value={spec.storage_tb} onChange={s(spec, onSpec)("storage_tb")} /></FieldGroup>
            <FieldGroup label="Connectivity"><FSelect value={spec.connectivity} onChange={s(spec, onSpec)("connectivity")} options={["Cellular 4G LTE", "Cellular 5G", "Wi-Fi", "Ethernet", "Cellular + Wi-Fi"]} /></FieldGroup>
            <FieldGroup label="Cellular Carrier"><FSelect value={spec.cellular_carrier} onChange={s(spec, onSpec)("cellular_carrier")} options={["AT&T", "Verizon", "T-Mobile", "FirstNet", "Multi-Carrier", "Unknown"]} /></FieldGroup>
            <FieldGroup label="SIM Card"><FSelect value={spec.sim_card} onChange={s(spec, onSpec)("sim_card")} options={["Included-Active", "Included-Inactive", "Not Included", "eSIM"]} /></FieldGroup>
            <FieldGroup label="Power Source"><FSelect value={spec.power_source} onChange={s(spec, onSpec)("power_source")} options={["Solar + Battery", "Generator", "Grid Power", "Solar + Generator Hybrid", "Battery Only"]} /></FieldGroup>
            {isSolar && <FieldGroup label="Solar Panel Wattage"><FInput value={spec.solar_panel_wattage} onChange={s(spec, onSpec)("solar_panel_wattage")} /></FieldGroup>}
            <FieldGroup label="Battery Capacity (Ah or kWh)"><FInput value={spec.battery_capacity} onChange={s(spec, onSpec)("battery_capacity")} /></FieldGroup>
            {isSolar && <FieldGroup label="Autonomy No Sun (days)"><FInput value={spec.autonomy_no_sun} onChange={s(spec, onSpec)("autonomy_no_sun")} /></FieldGroup>}
            <FieldGroup label="Mast Height Extended (ft)"><FInput value={spec.mast_height_extended} onChange={s(spec, onSpec)("mast_height_extended")} /></FieldGroup>
            <FieldGroup label="Mast Height Stowed (ft)"><FInput value={spec.mast_height_stowed} onChange={s(spec, onSpec)("mast_height_stowed")} /></FieldGroup>
            <FieldGroup label="Mast Type"><FSelect value={spec.mast_type} onChange={s(spec, onSpec)("mast_type")} options={["Telescoping", "Pneumatic", "Manual Crank", "Fixed"]} /></FieldGroup>
            <FieldGroup label="Operating Weight (lbs)"><FInput value={spec.operating_weight} onChange={s(spec, onSpec)("operating_weight")} /></FieldGroup>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Configuration</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldGroup label="Remote Monitoring Platform"><FInput value={config.monitoring_platform} onChange={s(config, onConfig)("monitoring_platform")} /></FieldGroup>
            <FieldGroup label="Active Service Subscription"><FSelect value={config.service_subscription} onChange={s(config, onConfig)("service_subscription")} options={["Yes-Current", "Yes-Expired", "No-Standalone", "Unknown"]} /></FieldGroup>
            <FieldGroup label="Monthly Service Cost"><FInput value={config.monthly_service_cost} onChange={s(config, onConfig)("monthly_service_cost")} /></FieldGroup>
            <FieldGroup label="Motion Detection / AI Analytics"><FSelect value={config.motion_detection} onChange={s(config, onConfig)("motion_detection")} options={["Yes", "No"]} /></FieldGroup>
            <FieldGroup label="Speaker / Audio"><FSelect value={config.speaker_audio} onChange={s(config, onConfig)("speaker_audio")} options={["2-Way Audio", "Speaker Only", "None"]} /></FieldGroup>
            <FieldGroup label="Strobe / Alarm"><FSelect value={config.strobe_alarm} onChange={s(config, onConfig)("strobe_alarm")} options={["Yes-Blue Light", "Yes-Siren", "Yes-Both", "No"]} /></FieldGroup>
            <FieldGroup label="Wind Rating (mph)"><FInput value={config.wind_rating} onChange={s(config, onConfig)("wind_rating")} /></FieldGroup>
            <FieldGroup label="Trailer"><FSelect value={config.trailer} onChange={s(config, onConfig)("trailer")} options={["Single Axle", "Tandem Axle", "N/A"]} /></FieldGroup>
            {hasTrailer && <FieldGroup label="DOT Road Legal"><FSelect value={config.dot_road_legal} onChange={s(config, onConfig)("dot_road_legal")} options={["Yes", "No", "Unknown"]} /></FieldGroup>}
            <FieldGroup label="Outriggers"><FSelect value={config.outriggers} onChange={s(config, onConfig)("outriggers")} options={["Manual", "Auto-Level", "None"]} /></FieldGroup>
            <FieldGroup label="Access Credentials" span={4}><FInput value={config.access_credentials} onChange={s(config, onConfig)("access_credentials")} /></FieldGroup>
            <FieldGroup label="Cosmetic Notes" span={4}><FInput value={config.cosmetic_notes} onChange={s(config, onConfig)("cosmetic_notes")} /></FieldGroup>
            <FieldGroup label="Operational Notes" span={4}><FInput value={config.operational_notes} onChange={s(config, onConfig)("operational_notes")} /></FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}