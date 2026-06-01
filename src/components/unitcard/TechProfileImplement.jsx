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

export default function TechProfileImplement({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = serial || {};
  const p = spec || {};
  const c = config || {};

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Implement / Attachment" />
      <div className="bg-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">

        <SubHeader title="Serial / ID Matrix" />
        <FieldGroup label="Unit Serial">
          <FInput value={s.unit_serial} onChange={v => onSerial({ ...s, unit_serial: v })} />
        </FieldGroup>
        <FieldGroup label="Alt / Patent Number">
          <FInput value={s.alt_patent_number} onChange={v => onSerial({ ...s, alt_patent_number: v })} />
        </FieldGroup>

        <SubHeader title="Technical Specifications" />
        <FieldGroup label="Implement Type">
          <FSelect value={p.implement_type} onChange={v => onSpec({ ...p, implement_type: v })} options={["Finish Mower", "Rotary Cutter", "Box Blade", "Rear Blade", "Tiller", "Disc Harrow", "Post Hole Digger", "Pallet Forks", "Backhoe Attachment", "Grapple", "Hay Spear", "Landscape Rake", "Seeder-Spreader", "Snow Blower", "Snow Plow", "Auger", "Flail Mower", "Other"]} />
        </FieldGroup>
        <FieldGroup label="Working Width">
          <FInput value={p.working_width} onChange={v => onSpec({ ...p, working_width: v })} placeholder='60"' />
        </FieldGroup>
        <FieldGroup label="Hitch Required">
          <FSelect value={p.hitch_required} onChange={v => onSpec({ ...p, hitch_required: v })} options={["3-Pt Cat 1", "Cat 1-2", "Cat 2", "Quick Attach", "Pin-On", "Drawbar", "N-A"]} />
        </FieldGroup>
        <FieldGroup label="PTO Required">
          <FSelect value={p.pto_required} onChange={v => onSpec({ ...p, pto_required: v })} options={["Yes-540", "Yes-1000", "Yes-540-1000", "No-Hydraulic", "No-Ground Drive", "No-Manual"]} />
        </FieldGroup>
        <FieldGroup label="Hydraulic Requirements">
          <FSelect value={p.hydraulic_requirements} onChange={v => onSpec({ ...p, hydraulic_requirements: v })} options={["None", "1 Remote", "2 Remotes", "High Flow", "Aux Required"]} />
        </FieldGroup>
        <FieldGroup label="Min Tractor HP">
          <FInput value={p.min_tractor_hp} onChange={v => onSpec({ ...p, min_tractor_hp: v })} placeholder="25" />
        </FieldGroup>
        <FieldGroup label="Max Tractor HP">
          <FInput value={p.max_tractor_hp} onChange={v => onSpec({ ...p, max_tractor_hp: v })} placeholder="80" />
        </FieldGroup>
        <FieldGroup label="Weight (lbs)">
          <FInput value={p.weight_lbs} onChange={v => onSpec({ ...p, weight_lbs: v })} placeholder="650" />
        </FieldGroup>
        <FieldGroup label="Gearbox">
          <FSelect value={p.gearbox} onChange={v => onSpec({ ...p, gearbox: v })} options={["Standard", "Heavy Duty", "Slip Clutch", "Shear Bolt", "N-A"]} />
        </FieldGroup>
        <FieldGroup label="Blades / Tines Count">
          <FInput value={p.blades_tines_count} onChange={v => onSpec({ ...p, blades_tines_count: v })} placeholder="6" />
        </FieldGroup>
        <FieldGroup label="Cutting Height Range">
          <FInput value={p.cutting_height_range} onChange={v => onSpec({ ...p, cutting_height_range: v })} placeholder='1.5" - 4"' />
        </FieldGroup>
        <FieldGroup label="Depth Adjustment">
          <FInput value={p.depth_adjustment} onChange={v => onSpec({ ...p, depth_adjustment: v })} placeholder='0" - 8"' />
        </FieldGroup>

        <SubHeader title="Configuration" />
        <FieldGroup label="Compatibility Notes" span={4}>
          <FInput value={c.compatibility_notes} onChange={v => onConfig({ ...c, compatibility_notes: v })} placeholder="Compatible tractor makes/models, size restrictions..." />
        </FieldGroup>
        <FieldGroup label="Wear Item Condition" span={4}>
          <FInput value={c.wear_item_condition} onChange={v => onConfig({ ...c, wear_item_condition: v })} placeholder="Blades, tines, cutting edges, skid shoes condition..." />
        </FieldGroup>
        <FieldGroup label="Cosmetic Notes" span={2}>
          <FInput value={c.cosmetic_notes} onChange={v => onConfig({ ...c, cosmetic_notes: v })} placeholder="Paint, welds, structural condition..." />
        </FieldGroup>
        <FieldGroup label="Operational Notes" span={2}>
          <FInput value={c.operational_notes} onChange={v => onConfig({ ...c, operational_notes: v })} placeholder="Known issues, last use, observations..." />
        </FieldGroup>

      </div>
    </div>
  );
}