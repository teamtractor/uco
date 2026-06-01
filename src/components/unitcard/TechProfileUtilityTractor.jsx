import SectionHeader from "./SectionHeader";
import FieldGroup from "./FieldGroup";
import { FInput, FSelect, FTextarea } from "./FormInput";

// Sub-header for subsections within a section
function SubHeader({ title }) {
  return (
    <div className="col-span-2 sm:col-span-4 mt-2 mb-1 border-b border-gray-200 pb-1">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</span>
    </div>
  );
}

export default function TechProfileUtilityTractor({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = serial || {};
  const p = spec || {};
  const c = config || {};

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Utility Tractor" />
      <div className="bg-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">

        {/* SERIAL MATRIX */}
        <SubHeader title="Serial Number Matrix" />
        <FieldGroup label="Unit Serial (PIN)">
          <FInput value={s.unit_serial} onChange={v => onSerial({ ...s, unit_serial: v })} placeholder="e.g. 1LV5075ECJJ123456" />
        </FieldGroup>
        <FieldGroup label="Engine Serial">
          <FInput value={s.engine_serial} onChange={v => onSerial({ ...s, engine_serial: v })} placeholder="" />
        </FieldGroup>
        <FieldGroup label="Transmission Serial">
          <FInput value={s.transmission_serial} onChange={v => onSerial({ ...s, transmission_serial: v })} placeholder="" />
        </FieldGroup>
        <FieldGroup label="Front Axle Serial">
          <FInput value={s.front_axle_serial} onChange={v => onSerial({ ...s, front_axle_serial: v })} placeholder="" />
        </FieldGroup>
        <FieldGroup label="Rear Axle Serial">
          <FInput value={s.rear_axle_serial} onChange={v => onSerial({ ...s, rear_axle_serial: v })} placeholder="" />
        </FieldGroup>
        <FieldGroup label="Loader Serial">
          <FInput value={s.loader_serial} onChange={v => onSerial({ ...s, loader_serial: v })} placeholder="" />
        </FieldGroup>

        {/* TECHNICAL SPECS */}
        <SubHeader title="Technical Specifications" />
        <FieldGroup label="Engine HP">
          <FInput value={p.engine_hp} onChange={v => onSpec({ ...p, engine_hp: v })} placeholder="75" />
        </FieldGroup>
        <FieldGroup label="PTO HP">
          <FInput value={p.pto_hp} onChange={v => onSpec({ ...p, pto_hp: v })} placeholder="65" />
        </FieldGroup>
        <FieldGroup label="Drive Type">
          <FSelect value={p.drive_type} onChange={v => onSpec({ ...p, drive_type: v })} options={["2WD", "4WD", "MFWD"]} />
        </FieldGroup>
        <FieldGroup label="Transmission">
          <FSelect value={p.transmission} onChange={v => onSpec({ ...p, transmission: v })} options={["HST", "Gear", "CVT", "Shuttle Shift"]} />
        </FieldGroup>
        <FieldGroup label="PTO Type">
          <FSelect value={p.pto_type} onChange={v => onSpec({ ...p, pto_type: v })} options={["Mid", "Rear", "Mid + Rear", "Independent"]} />
        </FieldGroup>
        <FieldGroup label="PTO Speed">
          <FSelect value={p.pto_speed} onChange={v => onSpec({ ...p, pto_speed: v })} options={["540", "1000", "540-1000", "540E"]} />
        </FieldGroup>
        <FieldGroup label="3-Pt Hitch Category">
          <FSelect value={p.hitch_category} onChange={v => onSpec({ ...p, hitch_category: v })} options={["Cat 1", "Cat 1-2", "Cat 2", "Cat 2-3"]} />
        </FieldGroup>
        <FieldGroup label="3-Pt Lift Capacity (lbs)">
          <FInput value={p.lift_capacity_lbs} onChange={v => onSpec({ ...p, lift_capacity_lbs: v })} placeholder="3,307" />
        </FieldGroup>
        <FieldGroup label="Hydraulic Flow (GPM)">
          <FInput value={p.hydraulic_flow_gpm} onChange={v => onSpec({ ...p, hydraulic_flow_gpm: v })} placeholder="11" />
        </FieldGroup>
        <FieldGroup label="Hydraulic Remotes (Qty)">
          <FInput value={p.hydraulic_remotes_qty} onChange={v => onSpec({ ...p, hydraulic_remotes_qty: v })} placeholder="2" />
        </FieldGroup>
        <FieldGroup label="Cab / ROPS">
          <FSelect value={p.cab_rops} onChange={v => onSpec({ ...p, cab_rops: v })} options={["Open ROPS", "Cab w/ A-C", "Cab w/o A-C", "Canopy"]} />
        </FieldGroup>
        <FieldGroup label="Tire Type">
          <FSelect value={p.tire_type} onChange={v => onSpec({ ...p, tire_type: v })} options={["AG R-1", "Turf R-3", "Industrial R-4", "Galaxy"]} />
        </FieldGroup>
        <FieldGroup label="Fuel Type">
          <FSelect value={p.fuel_type} onChange={v => onSpec({ ...p, fuel_type: v })} options={["Diesel", "Gas"]} />
        </FieldGroup>
        <FieldGroup label="Operating Weight (lbs)">
          <FInput value={p.operating_weight_lbs} onChange={v => onSpec({ ...p, operating_weight_lbs: v })} placeholder="5,600" />
        </FieldGroup>
        <FieldGroup label="Wheelbase">
          <FInput value={p.wheelbase} onChange={v => onSpec({ ...p, wheelbase: v })} placeholder='81"' />
        </FieldGroup>
        <FieldGroup label="Fuel Capacity (gal)">
          <FInput value={p.fuel_capacity_gal} onChange={v => onSpec({ ...p, fuel_capacity_gal: v })} placeholder="15.3" />
        </FieldGroup>

        {/* CONFIGURATION */}
        <SubHeader title="Configuration" />
        <FieldGroup label="Loader Model">
          <FInput value={c.loader_model} onChange={v => onConfig({ ...c, loader_model: v })} placeholder="H260" />
        </FieldGroup>
        <FieldGroup label="Loader Included">
          <FSelect value={c.loader_included} onChange={v => onConfig({ ...c, loader_included: v })} options={["Yes", "No", "Compatible-Not Included"]} />
        </FieldGroup>
        <FieldGroup label="Backhoe Attachment">
          <FInput value={c.backhoe_attachment} onChange={v => onConfig({ ...c, backhoe_attachment: v })} placeholder="Model or None" />
        </FieldGroup>
        <FieldGroup label="Mid-Mount Mower">
          <FInput value={c.mid_mount_mower} onChange={v => onConfig({ ...c, mid_mount_mower: v })} placeholder="Model or None" />
        </FieldGroup>
        <FieldGroup label="Front Attachments" span={4}>
          <FInput value={c.front_attachments} onChange={v => onConfig({ ...c, front_attachments: v })} placeholder="List front attachments included..." />
        </FieldGroup>
        <FieldGroup label="Rear Attachments / Implements" span={4}>
          <FInput value={c.rear_attachments} onChange={v => onConfig({ ...c, rear_attachments: v })} placeholder="List rear attachments included..." />
        </FieldGroup>
        <FieldGroup label="Tire Condition (%)">
          <FInput value={c.tire_condition_pct} onChange={v => onConfig({ ...c, tire_condition_pct: v })} placeholder="80%" />
        </FieldGroup>
        <FieldGroup label="Cosmetic Condition Notes" span={3}>
          <FInput value={c.cosmetic_notes} onChange={v => onConfig({ ...c, cosmetic_notes: v })} placeholder="Paint condition, bodywork, decals..." />
        </FieldGroup>
        <FieldGroup label="Operational Notes" span={4}>
          <FInput value={c.operational_notes} onChange={v => onConfig({ ...c, operational_notes: v })} placeholder="Known issues, recent service, operational observations..." />
        </FieldGroup>

      </div>
    </div>
  );
}