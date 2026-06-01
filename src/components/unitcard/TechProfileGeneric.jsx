import FieldGroup from "./FieldGroup";
import { FInput, FSelect } from "./FormInput";

const POWER_SOURCES = ["N/A", "Electric", "Gas", "Diesel", "Hydraulic", "Pneumatic", "Manual"];
const UNITS_OF_MEASURE = ["Each", "Lot", "Set", "Pair", "Box", "Pallet"];
const OVERALL_CONDITIONS = ["New", "Like New", "Good", "Fair", "Poor", "Salvage", "Unknown"];
const FUNCTIONAL_STATUSES = ["Fully Operational", "Needs Repair", "Needs Parts", "Non-Functional", "Not Tested", "Unknown"];

export default function TechProfileGeneric({ serial, spec, config, onSerial, onSpec, onConfig }) {
  const s = (obj, setter) => (field) => (val) => setter({ ...obj, [field]: val });
  const ss = s(serial, onSerial);
  const sp = s(spec, onSpec);
  const sc = s(config, onConfig);

  const showVoltage = (spec.power_source || "") === "Electric";

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <div className="px-4 py-2 text-sm font-semibold text-white tracking-wide uppercase" style={{ backgroundColor: '#0D2137' }}>
        Technical Profile
      </div>
      <div className="bg-white p-4 space-y-4">

        {/* IDENTIFICATION */}
        <div>
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Identification</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FieldGroup label="Primary Serial / ID">
              <FInput value={serial.primary_serial || ""} onChange={ss("primary_serial")} placeholder="Serial number or ID" />
            </FieldGroup>
            <FieldGroup label="Secondary Serial / ID">
              <FInput value={serial.secondary_serial || ""} onChange={ss("secondary_serial")} placeholder="Alt serial or tag" />
            </FieldGroup>
            <FieldGroup label="Quantity">
              <FInput value={spec.quantity || "1"} onChange={sp("quantity")} placeholder="1" type="number" />
            </FieldGroup>
            <FieldGroup label="Unit of Measure">
              <FSelect value={spec.unit_of_measure || ""} onChange={sp("unit_of_measure")} options={UNITS_OF_MEASURE} />
            </FieldGroup>
          </div>
        </div>

        {/* BASIC SPECS */}
        <div>
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Basic Specs</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FieldGroup label="Dimensions / Size">
              <FInput value={spec.dimensions || ""} onChange={sp("dimensions")} placeholder='e.g. 24" x 12" x 6"' />
            </FieldGroup>
            <FieldGroup label="Weight (lbs)">
              <FInput value={spec.weight_lbs || ""} onChange={sp("weight_lbs")} placeholder="e.g. 50" type="number" />
            </FieldGroup>
            <FieldGroup label="Capacity / Rating">
              <FInput value={spec.capacity_rating || ""} onChange={sp("capacity_rating")} placeholder="e.g. 2000 lbs, 10A" />
            </FieldGroup>
            <FieldGroup label="Power Source">
              <FSelect value={spec.power_source || ""} onChange={sp("power_source")} options={POWER_SOURCES} />
            </FieldGroup>
            {showVoltage && (
              <FieldGroup label="Voltage">
                <FInput value={spec.voltage || ""} onChange={sp("voltage")} placeholder="e.g. 120V, 240V, 48V" />
              </FieldGroup>
            )}
          </div>
        </div>

        {/* CONDITION */}
        <div>
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Condition</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FieldGroup label="Overall Condition">
              <FSelect value={config.overall_condition || ""} onChange={sc("overall_condition")} options={OVERALL_CONDITIONS} />
            </FieldGroup>
            <FieldGroup label="Functional Status">
              <FSelect value={config.functional_status || ""} onChange={sc("functional_status")} options={FUNCTIONAL_STATUSES} />
            </FieldGroup>
            <FieldGroup label="Condition Details" span={4}>
              <textarea
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-sm text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] transition-colors resize-none"
                rows={2}
                value={config.condition_details || ""}
                onChange={e => sc("condition_details")(e.target.value)}
                placeholder="Describe any damage, wear, missing parts, or notable condition details..."
              />
            </FieldGroup>
            <FieldGroup label="Compatibility Notes" span={4}>
              <textarea
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-sm text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] transition-colors resize-none"
                rows={2}
                value={config.compatibility_notes || ""}
                onChange={e => sc("compatibility_notes")(e.target.value)}
                placeholder="Compatible equipment, fitment notes, part numbers, applicable machines..."
              />
            </FieldGroup>
            <FieldGroup label="Storage Location / Bin">
              <FInput value={config.storage_location || ""} onChange={sc("storage_location")} placeholder="Shelf A3, Bin 12, Parts Room..." />
            </FieldGroup>
          </div>
        </div>

      </div>
    </div>
  );
}