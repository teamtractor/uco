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

export default function TechProfileTrailer({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = serial || {};
  const p = spec || {};
  const c = config || {};

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Trailer" />
      <div className="bg-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">

        <SubHeader title="Serial / Title Matrix" />
        <FieldGroup label="VIN">
          <FInput value={s.vin} onChange={v => onSerial({ ...s, vin: v })} placeholder="17-digit VIN" />
        </FieldGroup>
        <FieldGroup label="Title Number">
          <FInput value={s.title_number} onChange={v => onSerial({ ...s, title_number: v })} />
        </FieldGroup>
        <FieldGroup label="License Plate Number">
          <FInput value={s.license_plate} onChange={v => onSerial({ ...s, license_plate: v })} />
        </FieldGroup>

        <SubHeader title="Technical Specifications" />
        <FieldGroup label="Trailer Type">
          <FSelect value={p.trailer_type} onChange={v => onSpec({ ...p, trailer_type: v })} options={["Equipment-Flatbed", "Dump", "Enclosed-Cargo", "Utility", "Tilt", "Car Hauler", "Gooseneck", "Livestock", "Other"]} />
        </FieldGroup>
        <FieldGroup label="GVWR (lbs)">
          <FInput value={p.gvwr_lbs} onChange={v => onSpec({ ...p, gvwr_lbs: v })} placeholder="14,000" />
        </FieldGroup>
        <FieldGroup label="Payload Capacity (lbs)">
          <FInput value={p.payload_capacity_lbs} onChange={v => onSpec({ ...p, payload_capacity_lbs: v })} placeholder="12,000" />
        </FieldGroup>
        <FieldGroup label="Tongue Weight (lbs)">
          <FInput value={p.tongue_weight_lbs} onChange={v => onSpec({ ...p, tongue_weight_lbs: v })} placeholder="1,400" />
        </FieldGroup>
        <FieldGroup label="Deck / Bed Length">
          <FInput value={p.deck_length} onChange={v => onSpec({ ...p, deck_length: v })} placeholder="20'" />
        </FieldGroup>
        <FieldGroup label="Deck / Bed Width">
          <FInput value={p.deck_width} onChange={v => onSpec({ ...p, deck_width: v })} placeholder='102"' />
        </FieldGroup>
        <FieldGroup label="Side Height">
          <FInput value={p.side_height} onChange={v => onSpec({ ...p, side_height: v })} placeholder='24"' />
        </FieldGroup>
        <FieldGroup label="Axle Count">
          <FSelect value={p.axle_count} onChange={v => onSpec({ ...p, axle_count: v })} options={["Single", "Tandem", "Triple"]} />
        </FieldGroup>
        <FieldGroup label="Axle Type">
          <FSelect value={p.axle_type} onChange={v => onSpec({ ...p, axle_type: v })} options={["Spring", "Torsion", "Drop"]} />
        </FieldGroup>
        <FieldGroup label="Brake Type">
          <FSelect value={p.brake_type} onChange={v => onSpec({ ...p, brake_type: v })} options={["Electric", "Surge-Hydraulic", "Air", "None"]} />
        </FieldGroup>
        <FieldGroup label="Hitch Type">
          <FSelect value={p.hitch_type} onChange={v => onSpec({ ...p, hitch_type: v })} options={["Bumper Pull", "Gooseneck", "5th Wheel", "Pintle"]} />
        </FieldGroup>
        <FieldGroup label="Floor Type">
          <FSelect value={p.floor_type} onChange={v => onSpec({ ...p, floor_type: v })} options={["Wood", "Steel", "Diamond Plate", "Aluminum", "Mesh"]} />
        </FieldGroup>
        <FieldGroup label="Tire Size">
          <FInput value={p.tire_size} onChange={v => onSpec({ ...p, tire_size: v })} placeholder="235/80R16" />
        </FieldGroup>
        <FieldGroup label="Tire Condition (%)">
          <FInput value={p.tire_condition_pct} onChange={v => onSpec({ ...p, tire_condition_pct: v })} placeholder="80%" />
        </FieldGroup>
        <FieldGroup label="Ramps">
          <FSelect value={p.ramps} onChange={v => onSpec({ ...p, ramps: v })} options={["Slide-In", "Fold-Up", "Spring-Assist", "Hydraulic", "None"]} />
        </FieldGroup>
        <FieldGroup label="Curb Weight (lbs)">
          <FInput value={p.curb_weight_lbs} onChange={v => onSpec({ ...p, curb_weight_lbs: v })} placeholder="2,000" />
        </FieldGroup>

        <SubHeader title="Configuration" />
        <FieldGroup label="Lights">
          <FSelect value={c.lights} onChange={v => onConfig({ ...c, lights: v })} options={["LED", "Incandescent", "Mixed"]} />
        </FieldGroup>
        <FieldGroup label="Tie-Down Points">
          <FInput value={c.tie_down_points} onChange={v => onConfig({ ...c, tie_down_points: v })} placeholder="12" />
        </FieldGroup>
        <FieldGroup label="Toolbox / Storage">
          <FSelect value={c.toolbox_storage} onChange={v => onConfig({ ...c, toolbox_storage: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Spare Tire">
          <FSelect value={c.spare_tire} onChange={v => onConfig({ ...c, spare_tire: v })} options={["Yes-Mounted", "Yes-Loose", "No"]} />
        </FieldGroup>
        <FieldGroup label="Jack Type">
          <FSelect value={c.jack_type} onChange={v => onConfig({ ...c, jack_type: v })} options={["Top-Wind", "Side-Wind", "Drop Leg", "Electric-Hydraulic"]} />
        </FieldGroup>
        <FieldGroup label="Paint / Finish Condition">
          <FSelect value={c.paint_condition} onChange={v => onConfig({ ...c, paint_condition: v })} options={["Excellent", "Good", "Fair", "Poor"]} />
        </FieldGroup>
        <FieldGroup label="Cosmetic Notes" span={4}>
          <FInput value={c.cosmetic_notes} onChange={v => onConfig({ ...c, cosmetic_notes: v })} placeholder="Deck condition, rust, welds..." />
        </FieldGroup>
        <FieldGroup label="Operational Notes" span={4}>
          <FInput value={c.operational_notes} onChange={v => onConfig({ ...c, operational_notes: v })} placeholder="Brakes, lights, known issues..." />
        </FieldGroup>

      </div>
    </div>
  );
}