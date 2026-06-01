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

export default function TechProfileExcavator({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = serial || {};
  const p = spec || {};
  const c = config || {};

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Excavator / Mini Excavator" />
      <div className="bg-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">

        <SubHeader title="Serial Number Matrix" />
        <FieldGroup label="Unit Serial (PIN)">
          <FInput value={s.unit_serial} onChange={v => onSerial({ ...s, unit_serial: v })} placeholder="e.g. JDGE270DXJF123456" />
        </FieldGroup>
        <FieldGroup label="Engine Serial">
          <FInput value={s.engine_serial} onChange={v => onSerial({ ...s, engine_serial: v })} />
        </FieldGroup>
        <FieldGroup label="Alt Component Serial">
          <FInput value={s.alt_component_serial} onChange={v => onSerial({ ...s, alt_component_serial: v })} />
        </FieldGroup>

        <SubHeader title="Technical Specifications" />
        <FieldGroup label="Engine HP">
          <FInput value={p.engine_hp} onChange={v => onSpec({ ...p, engine_hp: v })} placeholder="47" />
        </FieldGroup>
        <FieldGroup label="Operating Weight (lbs)">
          <FInput value={p.operating_weight_lbs} onChange={v => onSpec({ ...p, operating_weight_lbs: v })} placeholder="10,800" />
        </FieldGroup>
        <FieldGroup label="Max Dig Depth">
          <FInput value={p.max_dig_depth} onChange={v => onSpec({ ...p, max_dig_depth: v })} placeholder="12ft 6in" />
        </FieldGroup>
        <FieldGroup label="Max Reach at Ground">
          <FInput value={p.max_reach_ground} onChange={v => onSpec({ ...p, max_reach_ground: v })} placeholder="19ft 8in" />
        </FieldGroup>
        <FieldGroup label="Bucket Capacity (cu ft)">
          <FInput value={p.bucket_capacity_cuft} onChange={v => onSpec({ ...p, bucket_capacity_cuft: v })} placeholder="3.5" />
        </FieldGroup>
        <FieldGroup label="Boom Length">
          <FInput value={p.boom_length} onChange={v => onSpec({ ...p, boom_length: v })} placeholder="10ft 2in" />
        </FieldGroup>
        <FieldGroup label="Arm / Dipper Length">
          <FInput value={p.arm_dipper_length} onChange={v => onSpec({ ...p, arm_dipper_length: v })} placeholder="5ft 6in" />
        </FieldGroup>
        <FieldGroup label="Tail Swing">
          <FSelect value={p.tail_swing} onChange={v => onSpec({ ...p, tail_swing: v })} options={["Conventional", "Zero", "Reduced", "Tight"]} />
        </FieldGroup>
        <FieldGroup label="Blade Width">
          <FInput value={p.blade_width} onChange={v => onSpec({ ...p, blade_width: v })} placeholder="6ft 7in" />
        </FieldGroup>
        <FieldGroup label="Track Width">
          <FInput value={p.track_width} onChange={v => onSpec({ ...p, track_width: v })} placeholder="16in" />
        </FieldGroup>
        <FieldGroup label="Track Type">
          <FSelect value={p.track_type} onChange={v => onSpec({ ...p, track_type: v })} options={["Rubber", "Steel", "Convertible"]} />
        </FieldGroup>
        <FieldGroup label="Track Condition (%)">
          <FInput value={p.track_condition_pct} onChange={v => onSpec({ ...p, track_condition_pct: v })} placeholder="70%" />
        </FieldGroup>
        <FieldGroup label="Hydraulic Thumb">
          <FSelect value={p.hydraulic_thumb} onChange={v => onSpec({ ...p, hydraulic_thumb: v })} options={["Yes-Included", "No", "Pin-On"]} />
        </FieldGroup>
        <FieldGroup label="Quick Coupler">
          <FSelect value={p.quick_coupler} onChange={v => onSpec({ ...p, quick_coupler: v })} options={["Yes-Pin Grabber", "Yes-Wedge", "No"]} />
        </FieldGroup>
        <FieldGroup label="Auxiliary Hydraulics">
          <FSelect value={p.aux_hydraulics} onChange={v => onSpec({ ...p, aux_hydraulics: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Cab / Canopy">
          <FSelect value={p.cab_canopy} onChange={v => onSpec({ ...p, cab_canopy: v })} options={["Enclosed w/ AC", "Enclosed w/o AC", "Canopy-ROPS", "Open"]} />
        </FieldGroup>
        <FieldGroup label="Fuel Type">
          <FSelect value={p.fuel_type} onChange={v => onSpec({ ...p, fuel_type: v })} options={["Diesel", "Electric"]} />
        </FieldGroup>
        <FieldGroup label="Fuel Capacity (gal)">
          <FInput value={p.fuel_capacity_gal} onChange={v => onSpec({ ...p, fuel_capacity_gal: v })} placeholder="17" />
        </FieldGroup>

        <SubHeader title="Configuration" />
        <FieldGroup label="Buckets Included" span={4}>
          <FInput value={c.buckets_included} onChange={v => onConfig({ ...c, buckets_included: v })} placeholder="List all buckets included..." />
        </FieldGroup>
        <FieldGroup label="Other Attachments" span={4}>
          <FInput value={c.other_attachments} onChange={v => onConfig({ ...c, other_attachments: v })} placeholder="List other attachments..." />
        </FieldGroup>
        <FieldGroup label="Pattern Selector">
          <FSelect value={c.pattern_selector} onChange={v => onConfig({ ...c, pattern_selector: v })} options={["ISO", "SAE", "Selectable"]} />
        </FieldGroup>
        <FieldGroup label="Cosmetic Notes" span={3}>
          <FInput value={c.cosmetic_notes} onChange={v => onConfig({ ...c, cosmetic_notes: v })} placeholder="Paint, body, undercarriage condition..." />
        </FieldGroup>
        <FieldGroup label="Operational Notes" span={4}>
          <FInput value={c.operational_notes} onChange={v => onConfig({ ...c, operational_notes: v })} placeholder="Known issues, recent service, observations..." />
        </FieldGroup>

      </div>
    </div>
  );
}