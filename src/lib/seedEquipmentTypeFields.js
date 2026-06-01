// Starter template field definitions per equipment type name
import { base44 } from "@/api/base44Client";
import { stableId } from "@/lib/equipmentTypeCatalog";
// Used by the "Seed Starter Template Fields" action on the Unit Type Templates page

const def = (field_key, field_label, field_type, extras = {}) => ({
  field_key, field_label, field_type,
  display_order: 0,
  visible_on_detail: true,
  visible_on_list: false,
  visible_on_search: false,
  visible_on_reports: true,
  is_required: false,
  options: [],
  ...extras,
});

const sdef = (field_key, field_label, options, extras = {}) => def(field_key, field_label, "select", { options, ...extras });

export const SEED_TEMPLATES = {
  "Compact Tractor": [
    def("engine_hp",         "Engine HP",              "number", { visible_on_list: true, visible_on_search: true }),
    def("pto_hp",            "PTO HP",                 "number"),
    sdef("transmission",    "Transmission",            ["Hydrostatic","Gear","Shuttle","Powershift","CVT","Unknown"]),
    sdef("drive_type",      "Drive Type",              ["2WD","4WD/MFWD","Tracks","Unknown"]),
    sdef("cab_type",        "Cab / Station",           ["Open Station","ROPS","Cab","Canopy","Unknown"]),
    def("loader_included",  "Loader Included",         "boolean", { visible_on_list: true }),
    def("backhoe_included", "Backhoe Included",        "boolean", { visible_on_list: true }),
    sdef("tire_type",       "Tire Type",               ["Industrial","Turf","Ag","R14 Hybrid","Solid","Unknown"], { visible_on_search: true }),
    def("rear_remotes",     "Rear Remote Count",       "number"),
    sdef("three_point_hitch","3-Point Hitch Category", ["Cat 0","Cat 1","Cat 2","Cat 3","Unknown"]),
  ],
  "Skid Steer / CTL": [
    def("rated_operating_capacity", "Rated Operating Capacity", "number", { visible_on_list: true }),
    def("operating_weight",         "Operating Weight",          "number"),
    sdef("undercarriage_type",      "Track / Wheel",             ["Tracks","Wheels","Unknown"], { visible_on_list: true }),
    sdef("cab_type",                "Cab Type",                  ["Open","Enclosed","Cab with Heat","Cab with Heat/AC","Unknown"]),
    def("auxiliary_hydraulics",     "Auxiliary Hydraulics",      "boolean"),
    def("high_flow",                "High Flow",                 "boolean"),
    def("bucket_included",          "Bucket Included",           "boolean"),
    sdef("attachment_plate_type",   "Attachment Plate Type",     ["Universal Quick Attach","Bobcat Style","Other","Unknown"]),
  ],
  "Excavator / Mini Excavator": [
    def("operating_weight",     "Operating Weight",    "number", { visible_on_list: true }),
    def("dig_depth",            "Dig Depth",           "number", { visible_on_list: true }),
    sdef("track_type",          "Track Type",          ["Rubber","Steel","Unknown"]),
    sdef("cab_type",            "Cab / Station",       ["Open","Canopy","Cab","Cab with Heat/AC","Unknown"]),
    def("hydraulic_thumb",      "Hydraulic Thumb",     "boolean", { visible_on_list: true }),
    def("bucket_included",      "Bucket Included",     "boolean"),
    def("auxiliary_hydraulics", "Auxiliary Hydraulics","boolean"),
    def("blade_included",       "Blade Included",      "boolean"),
  ],
  "Backhoe Loader": [
    def("engine_hp",            "Engine HP",            "number"),
    sdef("drive_type",          "Drive Type",           ["2WD","4WD","Unknown"]),
    def("loader_bucket_size",   "Loader Bucket Size",   "text"),
    def("backhoe_dig_depth",    "Backhoe Dig Depth",    "number", { visible_on_list: true }),
    sdef("cab_type",            "Cab / Station",        ["Open","Canopy","Cab","Unknown"]),
    def("extendahoe",           "Extendahoe",           "boolean", { visible_on_list: true }),
    def("rear_bucket_included", "Rear Bucket Included", "boolean"),
  ],
  "Forklift / Telehandler": [
    def("lift_capacity",  "Lift Capacity",  "number", { visible_on_list: true }),
    def("lift_height",    "Lift Height",    "number"),
    sdef("mast_type",     "Mast Type",      ["Duplex","Triplex","Quad","Telehandler Boom","Unknown"]),
    sdef("fuel_type",     "Fuel Type",      ["Diesel","Gas","Propane","Electric","Unknown"]),
    sdef("tire_type",     "Tire Type",      ["Cushion","Pneumatic","Solid Pneumatic","Foam Filled","Unknown"]),
    def("side_shift",     "Side Shift",     "boolean"),
    def("fork_length",    "Fork Length",    "number"),
  ],
  "Trailer": [
    def("gvwr",        "GVWR",        "number", { visible_on_list: true, visible_on_search: true }),
    def("deck_length", "Deck Length", "number", { visible_on_list: true }),
    def("deck_width",  "Deck Width",  "number"),
    def("axle_count",  "Axle Count",  "number"),
    sdef("hitch_type", "Hitch Type",  ["Bumper Pull","Gooseneck","Pintle","Fifth Wheel","3-Point","Unknown"]),
    sdef("brake_type", "Brake Type",  ["Electric","Hydraulic","Air","Surge","None","Unknown"]),
    sdef("ramp_type",  "Ramp Type",   ["Slide-In","Stand-Up","Fold-Over","Dovetail","Tilt","None","Unknown"]),
    def("tilt_deck",   "Tilt Deck",   "boolean"),
  ],
  "Truck / Commercial Vehicle": [
    sdef("drivetrain",       "Drivetrain",        ["2WD","4WD","AWD","6x4","6x6","Unknown"]),
    def("engine",            "Engine",            "text"),
    sdef("transmission",     "Transmission",      ["Automatic","Manual","Automated Manual","Unknown"]),
    sdef("fuel_type",        "Fuel Type",         ["Diesel","Gas","Electric","Hybrid","Unknown"]),
    sdef("cab_configuration","Cab Configuration", ["Regular Cab","Extended Cab","Crew Cab","Cab & Chassis","Unknown"]),
    def("gvwr",              "GVWR",              "number"),
    def("bed_body_type",     "Bed / Body Type",   "text", { visible_on_list: true }),
  ],
  "UTV / Side-by-Side": [
    def("engine_cc",        "Engine CC",       "number"),
    sdef("fuel_type",       "Fuel Type",        ["Gas","Diesel","Electric","Unknown"]),
    sdef("drive_type",      "Drive Type",       ["2WD","4WD","AWD","Unknown"]),
    def("seating_capacity", "Seating Capacity", "number"),
    sdef("cab_enclosure",   "Cab Enclosure",    ["Open","Half Cab","Full Cab","Cab with Heat","Cab with Heat/AC","Unknown"]),
    def("dump_bed",         "Dump Bed",         "boolean"),
  ],
  "Mower - ZTR / Stand-On / Walk-Behind": [
    def("deck_width",      "Deck Width",    "number", { visible_on_list: true }),
    sdef("mower_type",     "Mower Type",    ["Zero Turn","Stand-On","Walk-Behind","Riding","Unknown"]),
    def("engine_hp",       "Engine HP",     "number"),
    sdef("fuel_type",      "Fuel Type",     ["Gas","Diesel","Electric","Propane","Unknown"]),
    def("suspension",      "Suspension",    "boolean"),
    def("bagger_included", "Bagger Included","boolean"),
  ],
  "3-Point Implement": [
    def("implement_type",     "Implement Type",    "text", { visible_on_list: true }),
    def("working_width",      "Working Width",     "number", { visible_on_list: true }),
    sdef("hitch_category",    "Hitch Category",    ["Cat 0","Cat 1","Cat 2","Cat 3","Unknown"]),
    def("pto_required",       "PTO Required",      "boolean"),
    def("hydraulic_required", "Hydraulic Required","boolean"),
    def("min_hp_required",    "Min HP Required",   "number"),
  ],
  "Loader Attachment": [
    def("attachment_type",        "Attachment Type",        "text", { visible_on_list: true }),
    sdef("mount_type",             "Mount Type",             ["Universal Quick Attach","Euro","Pin-On","Skid Steer QA","Other","Unknown"]),
    def("width",                   "Width",                  "number", { visible_on_list: true }),
    def("hydraulic_required",      "Hydraulic Required",     "boolean"),
    def("compatible_machine_type", "Compatible Machine Type","text"),
  ],
  "Skid Steer / Excavator Attachment": [
    def("attachment_type",        "Attachment Type",        "text", { visible_on_list: true }),
    def("mount_type",             "Mount Type",             "text"),
    def("width",                  "Width",                  "number"),
    def("hydraulic_required",     "Hydraulic Required",     "boolean"),
    def("compatible_machine_type","Compatible Machine Type","text"),
    def("coupler_type",           "Coupler Type",           "text"),
  ],
  "Generator": [
    def("power_kw",        "Power kW",        "number", { visible_on_list: true }),
    def("power_kva",       "Power kVA",       "number"),
    sdef("fuel_type",      "Fuel Type",        ["Diesel","Gas","Propane","Natural Gas","Electric","Unknown"]),
    def("voltage",         "Voltage",         "text"),
    sdef("phase",          "Phase",            ["Single Phase","Three Phase","Switchable","Unknown"]),
    def("trailer_mounted", "Trailer Mounted", "boolean"),
  ],
  "Light Tower": [
    def("mast_height",  "Mast Height",  "number"),
    sdef("light_type",  "Light Type",    ["LED","Metal Halide","Halogen","Unknown"]),
    sdef("fuel_type",   "Fuel Type",     ["Diesel","Gas","Solar","Battery","Hybrid","Unknown"]),
    def("generator_kw", "Generator kW", "number"),
    def("towable",      "Towable",      "boolean"),
  ],
  "Air Compressor": [
    def("cfm",       "CFM",       "number", { visible_on_list: true }),
    def("psi",       "PSI",       "number"),
    sdef("fuel_type","Fuel Type",  ["Diesel","Gas","Electric","Unknown"]),
    def("towable",   "Towable",   "boolean"),
    def("tank_size", "Tank Size", "number"),
  ],
  "Sweeper / Scrubber": [
    def("cleaning_path_width", "Cleaning Path Width","number"),
    sdef("power_source",       "Power Source",        ["Battery","Gas","Diesel","Propane","Electric","Unknown"]),
    def("ride_on",             "Ride-On",             "boolean"),
    def("hopper_capacity",     "Hopper Capacity",     "number"),
    sdef("scrubber_or_sweeper","Scrubber or Sweeper", ["Scrubber","Sweeper","Combination","Unknown"]),
  ],
};

/**
 * Seed starter template fields for all types that have definitions.
 * @param {Array} types - current EquipmentType records (real or fallback)
 * @returns {{ processed, created, skipped, failed, errors }}
 */
export async function seedStarterTemplateFields(types) {
  const results = { processed: 0, created: 0, skipped: 0, failed: 0, errors: [] };

  for (const [typeName, fieldDefs] of Object.entries(SEED_TEMPLATES)) {
    // Find matching type by name (case-insensitive)
    const matchedType = types.find(t =>
      t.name?.toLowerCase().trim() === typeName.toLowerCase().trim()
    );
    // Always use equipment_type_id — fallback types have stable generated ids
    const typeId = matchedType?.id || stableId(typeName);

    results.processed++;

    // Fetch existing fields for this type by equipment_type_id
    let existing = [];
    try {
      existing = await base44.entities.EquipmentTypeField.filter(
        { equipment_type_id: typeId }, "display_order", 500
      );
    } catch (_) {
      existing = [];
    }

    const existingKeys = new Set(existing.map(f => f.field_key));

    for (let i = 0; i < fieldDefs.length; i++) {
      const fd = { ...fieldDefs[i], display_order: i };
      if (existingKeys.has(fd.field_key)) {
        results.skipped++;
        continue;
      }
      try {
        await base44.entities.EquipmentTypeField.create({
          ...fd,
          equipment_type_id: typeId,
        });
        results.created++;
      } catch (e) {
        results.failed++;
        results.errors.push(`${typeName}.${fd.field_key}: ${e.message}`);
      }
    }
  }

  return results;
}