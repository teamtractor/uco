import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

function SubHeader({ title }) {
  return (
    <div className="col-span-2 sm:col-span-4 mt-2 mb-1 border-b border-gray-200 pb-1">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</span>
    </div>
  );
}

export default function TechProfileUTV({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = serial || {};
  const p = spec || {};
  const c = config || {};

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — UTV / Side-by-Side" />
      <div className="bg-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">

        <SubHeader title="Serial Number Matrix" />
        <FieldGroup label="Unit Serial (PIN/VIN)">
          <FInput value={s.unit_serial} onChange={v => onSerial({ ...s, unit_serial: v })} placeholder="17-digit VIN or PIN" />
        </FieldGroup>
        <FieldGroup label="Engine Serial">
          <FInput value={s.engine_serial} onChange={v => onSerial({ ...s, engine_serial: v })} />
        </FieldGroup>

        <SubHeader title="Technical Specifications" />
        <FieldGroup label="Engine HP">
          <FInput value={p.engine_hp} onChange={v => onSpec({ ...p, engine_hp: v })} placeholder="82" />
        </FieldGroup>
        <FieldGroup label="Engine CC">
          <FInput value={p.engine_cc} onChange={v => onSpec({ ...p, engine_cc: v })} placeholder="999" />
        </FieldGroup>
        <FieldGroup label="Engine Type">
          <FSelect value={p.engine_type} onChange={v => onSpec({ ...p, engine_type: v })} options={["Gas", "Diesel", "Electric", "Hybrid"]} />
        </FieldGroup>
        <FieldGroup label="Drive Type">
          <FSelect value={p.drive_type} onChange={v => onSpec({ ...p, drive_type: v })} options={["2WD", "4WD", "Selectable", "AWD"]} />
        </FieldGroup>
        <FieldGroup label="Transmission">
          <FSelect value={p.transmission} onChange={v => onSpec({ ...p, transmission: v })} options={["CVT", "Manual", "Automatic"]} />
        </FieldGroup>
        <FieldGroup label="Payload Capacity (lbs)">
          <FInput value={p.payload_capacity_lbs} onChange={v => onSpec({ ...p, payload_capacity_lbs: v })} placeholder="1,000" />
        </FieldGroup>
        <FieldGroup label="Towing Capacity (lbs)">
          <FInput value={p.towing_capacity_lbs} onChange={v => onSpec({ ...p, towing_capacity_lbs: v })} placeholder="2,000" />
        </FieldGroup>
        <FieldGroup label="Bed / Cargo Dimensions">
          <FInput value={p.bed_dimensions} onChange={v => onSpec({ ...p, bed_dimensions: v })} placeholder='54" x 38"' />
        </FieldGroup>
        <FieldGroup label="Bed Dumps">
          <FSelect value={p.bed_dumps} onChange={v => onSpec({ ...p, bed_dumps: v })} options={["Yes-Manual", "Yes-Power", "No"]} />
        </FieldGroup>
        <FieldGroup label="Seating">
          <FSelect value={p.seating} onChange={v => onSpec({ ...p, seating: v })} options={["2-Seat", "3-Seat", "4-Seat Crew", "6-Seat"]} />
        </FieldGroup>
        <FieldGroup label="Cab / Enclosure">
          <FSelect value={p.cab_enclosure} onChange={v => onSpec({ ...p, cab_enclosure: v })} options={["Full Cab w/ AC", "Full Cab w/o AC", "Half Cab", "Open-ROPS"]} />
        </FieldGroup>
        <FieldGroup label="Suspension">
          <FSelect value={p.suspension} onChange={v => onSpec({ ...p, suspension: v })} options={["Independent", "Solid Axle", "Front Ind-Rear Solid"]} />
        </FieldGroup>
        <FieldGroup label="Fuel Capacity (gal)">
          <FInput value={p.fuel_capacity_gal} onChange={v => onSpec({ ...p, fuel_capacity_gal: v })} placeholder="9.5" />
        </FieldGroup>
        <FieldGroup label="Top Speed (mph)">
          <FInput value={p.top_speed_mph} onChange={v => onSpec({ ...p, top_speed_mph: v })} placeholder="60" />
        </FieldGroup>
        <FieldGroup label="Tire Size">
          <FInput value={p.tire_size} onChange={v => onSpec({ ...p, tire_size: v })} placeholder="27x11R14" />
        </FieldGroup>
        <FieldGroup label="Tire Condition (%)">
          <FInput value={p.tire_condition_pct} onChange={v => onSpec({ ...p, tire_condition_pct: v })} placeholder="85%" />
        </FieldGroup>

        <SubHeader title="Configuration" />
        <FieldGroup label="Windshield">
          <FSelect value={c.windshield} onChange={v => onConfig({ ...c, windshield: v })} options={["Full Glass", "Half", "Flip-Out", "None"]} />
        </FieldGroup>
        <FieldGroup label="Roof">
          <FSelect value={c.roof} onChange={v => onConfig({ ...c, roof: v })} options={["Hard Top", "Soft Top", "Sport", "None"]} />
        </FieldGroup>
        <FieldGroup label="Winch">
          <FSelect value={c.winch} onChange={v => onConfig({ ...c, winch: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Bumper / Brush Guard">
          <FSelect value={c.bumper_brush_guard} onChange={v => onConfig({ ...c, bumper_brush_guard: v })} options={["Front", "Front-Rear", "None"]} />
        </FieldGroup>
        <FieldGroup label="Other Accessories" span={4}>
          <FInput value={c.other_accessories} onChange={v => onConfig({ ...c, other_accessories: v })} placeholder="List all additional accessories..." />
        </FieldGroup>
        <FieldGroup label="Cosmetic Notes" span={2}>
          <FInput value={c.cosmetic_notes} onChange={v => onConfig({ ...c, cosmetic_notes: v })} placeholder="Paint, body, plastics condition..." />
        </FieldGroup>
        <FieldGroup label="Operational Notes" span={2}>
          <FInput value={c.operational_notes} onChange={v => onConfig({ ...c, operational_notes: v })} placeholder="Known issues, recent service..." />
        </FieldGroup>

      </div>
    </div>
  );
}