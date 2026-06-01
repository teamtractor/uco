import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect, FTextarea } from "./FormInput";

function SubHeader({ title }) {
  return (
    <div className="col-span-2 sm:col-span-4 mt-2 mb-1 border-b border-gray-200 pb-1">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</span>
    </div>
  );
}

export default function TechProfileSkidSteer({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = serial || {};
  const p = spec || {};
  const c = config || {};

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Skid Steer / Compact Track Loader" />
      <div className="bg-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">

        {/* SERIAL MATRIX */}
        <SubHeader title="Serial Number Matrix" />
        <FieldGroup label="Unit Serial (PIN)">
          <FInput value={s.unit_serial} onChange={v => onSerial({ ...s, unit_serial: v })} placeholder="e.g. A3NL11234" />
        </FieldGroup>
        <FieldGroup label="Engine Serial">
          <FInput value={s.engine_serial} onChange={v => onSerial({ ...s, engine_serial: v })} placeholder="" />
        </FieldGroup>
        <FieldGroup label="Alt Component Serial">
          <FInput value={s.alt_component_serial} onChange={v => onSerial({ ...s, alt_component_serial: v })} placeholder="" />
        </FieldGroup>

        {/* TECHNICAL SPECS */}
        <SubHeader title="Technical Specifications" />
        <FieldGroup label="Engine HP">
          <FInput value={p.engine_hp} onChange={v => onSpec({ ...p, engine_hp: v })} placeholder="74" />
        </FieldGroup>
        <FieldGroup label="Rated Operating Capacity (lbs)">
          <FInput value={p.rated_op_capacity_lbs} onChange={v => onSpec({ ...p, rated_op_capacity_lbs: v })} placeholder="2,200" />
        </FieldGroup>
        <FieldGroup label="Tipping Load (lbs)">
          <FInput value={p.tipping_load_lbs} onChange={v => onSpec({ ...p, tipping_load_lbs: v })} placeholder="4,400" />
        </FieldGroup>
        <FieldGroup label="Operating Weight (lbs)">
          <FInput value={p.operating_weight_lbs} onChange={v => onSpec({ ...p, operating_weight_lbs: v })} placeholder="8,300" />
        </FieldGroup>
        <FieldGroup label="Hydraulic Flow (GPM)">
          <FInput value={p.hydraulic_flow_gpm} onChange={v => onSpec({ ...p, hydraulic_flow_gpm: v })} placeholder="22" />
        </FieldGroup>
        <FieldGroup label="High Flow (GPM)">
          <FInput value={p.high_flow_gpm} onChange={v => onSpec({ ...p, high_flow_gpm: v })} placeholder="37" />
        </FieldGroup>
        <FieldGroup label="Auxiliary Hydraulics">
          <FSelect value={p.aux_hydraulics} onChange={v => onSpec({ ...p, aux_hydraulics: v })} options={["Standard", "High Flow", "Both", "None"]} />
        </FieldGroup>
        <FieldGroup label="Undercarriage">
          <FSelect value={p.undercarriage} onChange={v => onSpec({ ...p, undercarriage: v })} options={["Wheels-Skid Steer", "Rubber Track-CTL"]} />
        </FieldGroup>
        <FieldGroup label="Track / Tire Condition (%)">
          <FInput value={p.track_tire_condition_pct} onChange={v => onSpec({ ...p, track_tire_condition_pct: v })} placeholder="75%" />
        </FieldGroup>
        <FieldGroup label="Quick Attach Type">
          <FSelect value={p.quick_attach_type} onChange={v => onSpec({ ...p, quick_attach_type: v })} options={["Universal ISO", "Proprietary", "Bob-Tach", "Other"]} />
        </FieldGroup>
        <FieldGroup label="Cab Type">
          <FSelect value={p.cab_type} onChange={v => onSpec({ ...p, cab_type: v })} options={["Open", "Enclosed w/ A-C", "Enclosed w/o A-C"]} />
        </FieldGroup>
        <FieldGroup label="Lift Path">
          <FSelect value={p.lift_path} onChange={v => onSpec({ ...p, lift_path: v })} options={["Radial", "Vertical"]} />
        </FieldGroup>
        <FieldGroup label="Fuel Type">
          <FSelect value={p.fuel_type} onChange={v => onSpec({ ...p, fuel_type: v })} options={["Diesel", "Gas"]} />
        </FieldGroup>
        <FieldGroup label="Fuel Capacity (gal)">
          <FInput value={p.fuel_capacity_gal} onChange={v => onSpec({ ...p, fuel_capacity_gal: v })} placeholder="25" />
        </FieldGroup>
        <FieldGroup label="Ground Clearance">
          <FInput value={p.ground_clearance} onChange={v => onSpec({ ...p, ground_clearance: v })} placeholder='8.3"' />
        </FieldGroup>
        <FieldGroup label="Hinge Pin Height">
          <FInput value={p.hinge_pin_height} onChange={v => onSpec({ ...p, hinge_pin_height: v })} placeholder='120"' />
        </FieldGroup>

        {/* CONFIGURATION */}
        <SubHeader title="Configuration" />
        <FieldGroup label="Attachments Included" span={4}>
          <FInput value={c.attachments_included} onChange={v => onConfig({ ...c, attachments_included: v })} placeholder="List all included attachments..." />
        </FieldGroup>
        <FieldGroup label="Controls">
          <FSelect value={c.controls} onChange={v => onConfig({ ...c, controls: v })} options={["Hand-Foot", "Joystick ISO", "Joystick H-Pattern", "Selectable"]} />
        </FieldGroup>
        <FieldGroup label="2-Speed">
          <FSelect value={c.two_speed} onChange={v => onConfig({ ...c, two_speed: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Self-Leveling">
          <FSelect value={c.self_leveling} onChange={v => onConfig({ ...c, self_leveling: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Cosmetic Notes" span={4}>
          <FInput value={c.cosmetic_notes} onChange={v => onConfig({ ...c, cosmetic_notes: v })} placeholder="Paint, body, wear marks..." />
        </FieldGroup>
        <FieldGroup label="Operational Notes" span={4}>
          <FInput value={c.operational_notes} onChange={v => onConfig({ ...c, operational_notes: v })} placeholder="Known issues, recent service, observations..." />
        </FieldGroup>

      </div>
    </div>
  );
}