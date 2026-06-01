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

export default function TechProfileMower({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = serial || {};
  const p = spec || {};
  const c = config || {};

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Mower (ZTR / Stand-On / Walk-Behind)" />
      <div className="bg-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">

        <SubHeader title="Serial Number Matrix" />
        <FieldGroup label="Unit Serial">
          <FInput value={s.unit_serial} onChange={v => onSerial({ ...s, unit_serial: v })} />
        </FieldGroup>
        <FieldGroup label="Engine Serial">
          <FInput value={s.engine_serial} onChange={v => onSerial({ ...s, engine_serial: v })} />
        </FieldGroup>

        <SubHeader title="Technical Specifications" />
        <FieldGroup label="Mower Type">
          <FSelect value={p.mower_type} onChange={v => onSpec({ ...p, mower_type: v })} options={["Zero Turn", "Stand-On", "Walk-Behind", "Riding-Lawn Tractor", "Front Mount"]} />
        </FieldGroup>
        <FieldGroup label="Engine HP">
          <FInput value={p.engine_hp} onChange={v => onSpec({ ...p, engine_hp: v })} placeholder="25" />
        </FieldGroup>
        <FieldGroup label="Engine CC">
          <FInput value={p.engine_cc} onChange={v => onSpec({ ...p, engine_cc: v })} placeholder="726" />
        </FieldGroup>
        <FieldGroup label="Engine Brand">
          <FSelect value={p.engine_brand} onChange={v => onSpec({ ...p, engine_brand: v })} options={["Kawasaki", "Kohler", "Briggs", "Vanguard", "Honda", "Yanmar", "Other"]} />
        </FieldGroup>
        <FieldGroup label="Deck Size (inches)">
          <FInput value={p.deck_size_inches} onChange={v => onSpec({ ...p, deck_size_inches: v })} placeholder="60" />
        </FieldGroup>
        <FieldGroup label="Deck Type">
          <FSelect value={p.deck_type} onChange={v => onSpec({ ...p, deck_type: v })} options={["Fabricated", "Stamped", "Cast Iron"]} />
        </FieldGroup>
        <FieldGroup label="Deck Material">
          <FSelect value={p.deck_material} onChange={v => onSpec({ ...p, deck_material: v })} options={["Steel", "Aluminum", "Composite"]} />
        </FieldGroup>
        <FieldGroup label="Drive Type">
          <FSelect value={p.drive_type} onChange={v => onSpec({ ...p, drive_type: v })} options={["Dual Hydro", "Single Hydro", "Belt", "Electric"]} />
        </FieldGroup>
        <FieldGroup label="Cutting Height Range">
          <FInput value={p.cutting_height_range} onChange={v => onSpec({ ...p, cutting_height_range: v })} placeholder='1" - 5"' />
        </FieldGroup>
        <FieldGroup label="Ground Speed (mph)">
          <FInput value={p.ground_speed_mph} onChange={v => onSpec({ ...p, ground_speed_mph: v })} placeholder="10" />
        </FieldGroup>
        <FieldGroup label="Fuel Type">
          <FSelect value={p.fuel_type} onChange={v => onSpec({ ...p, fuel_type: v })} options={["Gas", "Diesel", "Electric", "Propane"]} />
        </FieldGroup>
        <FieldGroup label="Fuel Capacity (gal)">
          <FInput value={p.fuel_capacity_gal} onChange={v => onSpec({ ...p, fuel_capacity_gal: v })} placeholder="7" />
        </FieldGroup>
        <FieldGroup label="Weight (lbs)">
          <FInput value={p.weight_lbs} onChange={v => onSpec({ ...p, weight_lbs: v })} placeholder="1,150" />
        </FieldGroup>
        <FieldGroup label="Front Tire Size">
          <FInput value={p.front_tire_size} onChange={v => onSpec({ ...p, front_tire_size: v })} placeholder="13x6.50-6" />
        </FieldGroup>
        <FieldGroup label="Rear Tire Size">
          <FInput value={p.rear_tire_size} onChange={v => onSpec({ ...p, rear_tire_size: v })} placeholder="24x12-12" />
        </FieldGroup>
        <FieldGroup label="Tire Condition (%)">
          <FInput value={p.tire_condition_pct} onChange={v => onSpec({ ...p, tire_condition_pct: v })} placeholder="90%" />
        </FieldGroup>

        <SubHeader title="Configuration" />
        <FieldGroup label="ROPS">
          <FSelect value={c.rops} onChange={v => onConfig({ ...c, rops: v })} options={["Yes-Folding", "Yes-Fixed", "None"]} />
        </FieldGroup>
        <FieldGroup label="Suspension Seat">
          <FSelect value={c.suspension_seat} onChange={v => onConfig({ ...c, suspension_seat: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Mulch Kit">
          <FSelect value={c.mulch_kit} onChange={v => onConfig({ ...c, mulch_kit: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Bagger">
          <FSelect value={c.bagger} onChange={v => onConfig({ ...c, bagger: v })} options={["Yes", "Available-Not Included", "No"]} />
        </FieldGroup>
        <FieldGroup label="Blade Condition">
          <FSelect value={c.blade_condition} onChange={v => onConfig({ ...c, blade_condition: v })} options={["New", "Good", "Needs Sharpening", "Needs Replacement"]} />
        </FieldGroup>
        <FieldGroup label="Belt Condition">
          <FSelect value={c.belt_condition} onChange={v => onConfig({ ...c, belt_condition: v })} options={["New", "Good", "Worn", "Needs Replacement"]} />
        </FieldGroup>
        <FieldGroup label="Cosmetic Notes" span={2}>
          <FInput value={c.cosmetic_notes} onChange={v => onConfig({ ...c, cosmetic_notes: v })} placeholder="Paint, deck, body condition..." />
        </FieldGroup>
        <FieldGroup label="Operational Notes" span={4}>
          <FInput value={c.operational_notes} onChange={v => onConfig({ ...c, operational_notes: v })} placeholder="Known issues, recent service, observations..." />
        </FieldGroup>

      </div>
    </div>
  );
}