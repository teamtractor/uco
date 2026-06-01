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

export default function TechProfileBackhoe({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = serial || {};
  const p = spec || {};
  const c = config || {};

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <SectionHeader title="Technical Profile — Backhoe Loader" />
      <div className="bg-white p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">

        <SubHeader title="Serial Number Matrix" />
        <FieldGroup label="Unit Serial (PIN)">
          <FInput value={s.unit_serial} onChange={v => onSerial({ ...s, unit_serial: v })} placeholder="e.g. 1T0310GXJHE123456" />
        </FieldGroup>
        <FieldGroup label="Engine Serial">
          <FInput value={s.engine_serial} onChange={v => onSerial({ ...s, engine_serial: v })} />
        </FieldGroup>
        <FieldGroup label="Transmission Serial">
          <FInput value={s.transmission_serial} onChange={v => onSerial({ ...s, transmission_serial: v })} />
        </FieldGroup>
        <FieldGroup label="Front Axle Serial">
          <FInput value={s.front_axle_serial} onChange={v => onSerial({ ...s, front_axle_serial: v })} />
        </FieldGroup>
        <FieldGroup label="Rear Axle Serial">
          <FInput value={s.rear_axle_serial} onChange={v => onSerial({ ...s, rear_axle_serial: v })} />
        </FieldGroup>

        <SubHeader title="Technical Specifications" />
        <FieldGroup label="Engine HP">
          <FInput value={p.engine_hp} onChange={v => onSpec({ ...p, engine_hp: v })} placeholder="100" />
        </FieldGroup>
        <FieldGroup label="Operating Weight (lbs)">
          <FInput value={p.operating_weight_lbs} onChange={v => onSpec({ ...p, operating_weight_lbs: v })} placeholder="16,500" />
        </FieldGroup>
        <FieldGroup label="Drive Type">
          <FSelect value={p.drive_type} onChange={v => onSpec({ ...p, drive_type: v })} options={["2WD", "4WD"]} />
        </FieldGroup>
        <FieldGroup label="Transmission">
          <FSelect value={p.transmission} onChange={v => onSpec({ ...p, transmission: v })} options={["Powershift", "Syncro Shuttle", "Torque Converter"]} />
        </FieldGroup>
        <FieldGroup label="Loader Bucket Capacity">
          <FInput value={p.loader_bucket_capacity} onChange={v => onSpec({ ...p, loader_bucket_capacity: v })} placeholder="1.0 cu yd" />
        </FieldGroup>
        <FieldGroup label="Loader Lift Capacity (lbs)">
          <FInput value={p.loader_lift_capacity_lbs} onChange={v => onSpec({ ...p, loader_lift_capacity_lbs: v })} placeholder="7,500" />
        </FieldGroup>
        <FieldGroup label="Backhoe Dig Depth">
          <FInput value={p.backhoe_dig_depth} onChange={v => onSpec({ ...p, backhoe_dig_depth: v })} placeholder="14ft 4in" />
        </FieldGroup>
        <FieldGroup label="Backhoe Max Reach">
          <FInput value={p.backhoe_max_reach} onChange={v => onSpec({ ...p, backhoe_max_reach: v })} placeholder="21ft 5in" />
        </FieldGroup>
        <FieldGroup label="Extendable Dipperstick">
          <FSelect value={p.extendable_dipperstick} onChange={v => onSpec({ ...p, extendable_dipperstick: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Cab / Canopy">
          <FSelect value={p.cab_canopy} onChange={v => onSpec({ ...p, cab_canopy: v })} options={["Enclosed w/ AC", "Enclosed w/o AC", "Canopy-ROPS"]} />
        </FieldGroup>
        <FieldGroup label="Auxiliary Hydraulics">
          <FSelect value={p.aux_hydraulics} onChange={v => onSpec({ ...p, aux_hydraulics: v })} options={["Loader", "Backhoe", "Both", "Neither"]} />
        </FieldGroup>
        <FieldGroup label="Pilot Controls">
          <FSelect value={p.pilot_controls} onChange={v => onSpec({ ...p, pilot_controls: v })} options={["Yes", "No-Mechanical"]} />
        </FieldGroup>
        <FieldGroup label="Fuel Type">
          <FSelect value={p.fuel_type} onChange={v => onSpec({ ...p, fuel_type: v })} options={["Diesel"]} />
        </FieldGroup>
        <FieldGroup label="Fuel Capacity (gal)">
          <FInput value={p.fuel_capacity_gal} onChange={v => onSpec({ ...p, fuel_capacity_gal: v })} placeholder="37" />
        </FieldGroup>
        <FieldGroup label="Tire Size (Front / Rear)">
          <FInput value={p.tire_size_front_rear} onChange={v => onSpec({ ...p, tire_size_front_rear: v })} placeholder="12-16.5 / 19.5L-24" />
        </FieldGroup>
        <FieldGroup label="Tire Condition (%)">
          <FInput value={p.tire_condition_pct} onChange={v => onSpec({ ...p, tire_condition_pct: v })} placeholder="75%" />
        </FieldGroup>

        <SubHeader title="Configuration" />
        <FieldGroup label="Buckets Included" span={4}>
          <FInput value={c.buckets_included} onChange={v => onConfig({ ...c, buckets_included: v })} placeholder="List all loader and backhoe buckets included..." />
        </FieldGroup>
        <FieldGroup label="Quick Coupler (Backhoe)">
          <FSelect value={c.quick_coupler_backhoe} onChange={v => onConfig({ ...c, quick_coupler_backhoe: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Thumb">
          <FSelect value={c.thumb} onChange={v => onConfig({ ...c, thumb: v })} options={["Hydraulic", "Mechanical", "None"]} />
        </FieldGroup>
        <FieldGroup label="Ride Control">
          <FSelect value={c.ride_control} onChange={v => onConfig({ ...c, ride_control: v })} options={["Yes", "No"]} />
        </FieldGroup>
        <FieldGroup label="Cosmetic Notes" span={4}>
          <FInput value={c.cosmetic_notes} onChange={v => onConfig({ ...c, cosmetic_notes: v })} placeholder="Paint, body, undercarriage condition..." />
        </FieldGroup>
        <FieldGroup label="Operational Notes" span={4}>
          <FInput value={c.operational_notes} onChange={v => onConfig({ ...c, operational_notes: v })} placeholder="Known issues, recent service, observations..." />
        </FieldGroup>

      </div>
    </div>
  );
}