export const UNIVERSAL_SLOTS = [
  {
    category: "Exterior 4-Corners",
    slots: [
      { key: "front_view", label: "Front View" },
      { key: "rear_view", label: "Rear View" },
      { key: "left_side", label: "Left Side" },
      { key: "right_side", label: "Right Side" },
    ],
  },
  {
    category: "Identification",
    slots: [
      { key: "serial_pin_plate", label: "Serial / PIN Plate" },
      { key: "hour_meter_odometer", label: "Hour Meter / Odometer" },
      { key: "data_plate_spec_tag", label: "Data Plate / Spec Tag" },
      { key: "title_mso", label: "Title / MSO (if on hand)" },
    ],
  },
  {
    category: "Condition",
    slots: [
      { key: "dashboard_gauges", label: "Dashboard / Gauges" },
      { key: "operator_station_seat", label: "Operator Station / Seat" },
      { key: "damage_issue_1", label: "Damage / Issue #1" },
      { key: "damage_issue_2", label: "Damage / Issue #2" },
    ],
  },
];

export const CLASS_SLOTS = {
  utility_tractor: {
    category: "Compact / Utility Tractor",
    slots: [
      { key: "engine_compartment", label: "Engine Compartment" },
      { key: "loader_equipped", label: "Loader (if equipped)" },
      { key: "3pt_hitch_pto", label: "3-Point Hitch / PTO Area" },
      { key: "tire_front_left", label: "Tire Condition - Front Left" },
      { key: "tire_front_right", label: "Tire Condition - Front Right" },
      { key: "tire_rear_left", label: "Tire Condition - Rear Left" },
      { key: "tire_rear_right", label: "Tire Condition - Rear Right" },
      { key: "cab_interior", label: "Cab Interior (if cab)" },
    ],
  },
  skid_steer: {
    category: "Skid Steer / CTL",
    slots: [
      { key: "engine_compartment", label: "Engine Compartment" },
      { key: "quick_attach_plate", label: "Quick Attach Plate" },
      { key: "undercarriage_tracks_left", label: "Undercarriage / Tracks Left" },
      { key: "undercarriage_tracks_right", label: "Undercarriage / Tracks Right" },
      { key: "cab_interior", label: "Cab Interior" },
      { key: "aux_hydraulic_couplers", label: "Auxiliary Hydraulic Couplers" },
      { key: "included_attachments", label: "Included Attachments" },
      { key: "tire_track_tread", label: "Tire/Track Tread Detail" },
    ],
  },
  excavator: {
    category: "Excavator / Mini Excavator",
    slots: [
      { key: "engine_compartment", label: "Engine Compartment" },
      { key: "boom_arm", label: "Boom & Arm" },
      { key: "bucket_teeth_edge", label: "Bucket Teeth / Edge" },
      { key: "tracks_left", label: "Tracks Left Side" },
      { key: "tracks_right", label: "Tracks Right Side" },
      { key: "cab_interior", label: "Cab Interior" },
      { key: "thumb_coupler", label: "Thumb / Coupler" },
      { key: "blade", label: "Blade" },
    ],
  },
  trailer: {
    category: "Trailer",
    slots: [
      { key: "hitch_tongue_coupler", label: "Hitch / Tongue / Coupler" },
      { key: "deck_floor_surface", label: "Deck / Floor Surface" },
      { key: "tires_left", label: "Tires Left Side" },
      { key: "tires_right", label: "Tires Right Side" },
      { key: "lights_wiring", label: "Lights / Wiring" },
      { key: "ramps", label: "Ramps (if equipped)" },
      { key: "brakes_axle", label: "Brakes / Axle" },
      { key: "undercarriage", label: "Undercarriage" },
    ],
  },
  utv: {
    category: "UTV / Side-by-Side",
    slots: [
      { key: "engine_under_hood", label: "Engine / Under Hood" },
      { key: "bed_cargo_area", label: "Bed / Cargo Area" },
      { key: "cab_interior_dash", label: "Cab Interior / Dash" },
      { key: "tire_condition_all4", label: "Tire Condition - All 4" },
      { key: "windshield_roof", label: "Windshield / Roof" },
      { key: "winch", label: "Winch (if equipped)" },
      { key: "under_body", label: "Under Body" },
      { key: "accessories", label: "Accessories" },
    ],
  },
  implement: {
    category: "Implement / Attachment",
    slots: [
      { key: "hitch_mount_point", label: "Hitch / Mount Point" },
      { key: "wear_items", label: "Wear Items (blades, teeth, tines)" },
      { key: "gearbox_pto_connection", label: "Gearbox / PTO Connection" },
      { key: "overall_condition", label: "Overall Condition Detail" },
      { key: "brand_model_plate", label: "Brand / Model Plate" },
      { key: "working_edge", label: "Working Edge Detail" },
    ],
  },
  mower: {
    category: "Mower",
    slots: [
      { key: "engine", label: "Engine" },
      { key: "deck_underside", label: "Deck Underside (blades)" },
      { key: "deck_top", label: "Deck Top" },
      { key: "tire_condition", label: "Tire Condition" },
      { key: "controls_dash", label: "Controls / Dash" },
      { key: "belt_condition", label: "Belt Condition" },
      { key: "discharge_mulch", label: "Discharge / Mulch Area" },
      { key: "seat_rops", label: "Seat / ROPS" },
    ],
  },
  backhoe: {
    category: "Backhoe Loader",
    slots: [
      { key: "engine_compartment", label: "Engine Compartment" },
      { key: "loader_bucket", label: "Loader Bucket" },
      { key: "backhoe_boom_arm", label: "Backhoe Boom & Arm" },
      { key: "backhoe_bucket_teeth", label: "Backhoe Bucket Teeth" },
      { key: "cab_interior", label: "Cab Interior" },
      { key: "tire_condition_all4", label: "Tire Condition - All 4" },
      { key: "stabilizer_pads", label: "Stabilizer Pads" },
      { key: "quick_coupler_thumb", label: "Quick Coupler / Thumb" },
    ],
  },
  wheel_loader: {
    category: "Wheel Loader",
    slots: [
      { key: "engine_compartment", label: "Engine" },
      { key: "bucket_cutting_edge", label: "Bucket / Cutting Edge" },
      { key: "cab_interior", label: "Cab Interior" },
      { key: "articulation_joint", label: "Articulation Joint" },
      { key: "rear_axle_counterweight", label: "Rear Axle / Counterweight" },
      { key: "quick_coupler", label: "Quick Coupler" },
      { key: "tires_all_4", label: "Tires All 4" },
      { key: "forks", label: "Forks" },
    ],
  },
  forklift: {
    category: "Forklift / Telehandler",
    slots: [
      { key: "engine_motor", label: "Engine / Motor" },
      { key: "mast_boom", label: "Mast / Boom" },
      { key: "forks", label: "Forks" },
      { key: "cab_operator_station", label: "Cab / Operator Station" },
      { key: "tires_all_4", label: "Tires All 4" },
      { key: "data_plate", label: "Data Plate" },
      { key: "charger", label: "Charger" },
      { key: "rear_counterweight", label: "Rear Counterweight" },
    ],
  },
  skip_loader: {
    category: "Skip Loader / Landscape Loader",
    slots: [
      { key: "engine_compartment", label: "Engine" },
      { key: "loader_bucket_cutting_edge", label: "Loader Bucket / Cutting Edge" },
      { key: "rear_attachment_hitch", label: "Rear Attachment / Hitch Area" },
      { key: "cab_operator_station", label: "Cab / Operator Station" },
      { key: "tire_front", label: "Tire Front" },
      { key: "tire_rear", label: "Tire Rear" },
      { key: "pto_hydraulic_remotes", label: "PTO / Hydraulic Remotes" },
      { key: "box_blade_gannon", label: "Box Blade / Gannon" },
    ],
  },
  hydraulic_breaker: {
    category: "Hydraulic Breaker / Hammer",
    slots: [
      { key: "overall_side", label: "Overall Side View" },
      { key: "tool_point_chisel", label: "Tool Point / Chisel" },
      { key: "mounting_bracket", label: "Mounting Bracket" },
      { key: "hydraulic_connections", label: "Hydraulic Connections / Ports" },
      { key: "housing_body", label: "Housing / Body Condition" },
      { key: "nitrogen_valve", label: "Nitrogen Valve Area" },
      { key: "through_bolts", label: "Through-Bolts" },
      { key: "carrier_mounted", label: "With Carrier Mounted (if possible)" },
    ],
  },
  portable_fuel_fluid_system: {
    category: "Portable Fuel / Fluid System",
    slots: [
      { key: "overall", label: "Overall" },
      { key: "tank_compartments", label: "Tank / Compartments" },
      { key: "pump_motor", label: "Pump / Motor" },
      { key: "meter_dispensing", label: "Meter / Dispensing" },
      { key: "hose_reel_nozzle", label: "Hose Reel / Nozzle" },
      { key: "control_panel_valves", label: "Control Panel / Valves" },
      { key: "mount_trailer", label: "Mount / Trailer" },
      { key: "labels_placards", label: "Labels / Placards" },
    ],
  },
  arrow_message_board: {
    category: "Arrow / Message Board",
    slots: [
      { key: "board_face_powered_on", label: "Board Face Powered On" },
      { key: "board_face_powered_off", label: "Board Face Powered Off" },
      { key: "controller_keypad", label: "Controller / Keypad" },
      { key: "solar_panel", label: "Solar Panel" },
      { key: "battery_compartment", label: "Battery Compartment" },
      { key: "trailer_mount", label: "Trailer / Mount" },
      { key: "hydraulic_lift", label: "Hydraulic Lift" },
      { key: "rear_wiring", label: "Rear / Wiring" },
    ],
  },
  truck_commercial_vehicle: {
    category: "Truck / Commercial Vehicle",
    slots: [
      { key: "front", label: "Front" },
      { key: "rear", label: "Rear" },
      { key: "left_side", label: "Left Side" },
      { key: "right_side", label: "Right Side" },
      { key: "engine", label: "Engine" },
      { key: "cab_interior", label: "Cab Interior" },
      { key: "odometer_dash", label: "Odometer / Dash" },
      { key: "body_bed", label: "Body / Bed" },
      { key: "tires_all", label: "Tires All" },
      { key: "vin_plate", label: "VIN Plate" },
      { key: "undercarriage", label: "Undercarriage" },
      { key: "title_registration", label: "Title / Registration" },
    ],
  },
  loader_attachment: {
    category: "Loader Attachment",
    slots: [
      { key: "overall_front", label: "Overall Front" },
      { key: "mount_connection_detail", label: "Mount Connection Detail" },
      { key: "cutting_edge_wear_surface", label: "Cutting Edge / Wear Surface" },
      { key: "data_plate_label", label: "Data Plate / Label" },
    ],
  },
  skid_steer_excavator_attachment: {
    category: "Skid Steer / Excavator Attachment",
    slots: [
      { key: "overall_front", label: "Overall Front" },
      { key: "overall_side", label: "Overall Side" },
      { key: "mount_quick_attach_plate", label: "Mount / Quick Attach Plate" },
      { key: "wear_items", label: "Wear Items" },
      { key: "hydraulic_connections", label: "Hydraulic Connections" },
      { key: "data_plate", label: "Data Plate" },
    ],
  },
  aerial_lift: {
    category: "Aerial Lift",
    slots: [
      { key: "platform_basket", label: "Platform / Basket" },
      { key: "platform_controls", label: "Platform Controls" },
      { key: "boom_scissor_extended", label: "Boom / Scissor Extended" },
      { key: "boom_scissor_stowed", label: "Boom / Scissor Stowed" },
      { key: "ground_controls", label: "Ground Controls" },
      { key: "outriggers_jacks", label: "Outriggers / Jacks" },
      { key: "tires_all", label: "Tires All" },
      { key: "engine_battery", label: "Engine / Battery" },
      { key: "ansi_inspection_stickers", label: "ANSI / Inspection Stickers" },
      { key: "charger", label: "Charger" },
    ],
  },
  crawler_dozer: {
    category: "Crawler Dozer",
    slots: [
      { key: "engine", label: "Engine" },
      { key: "blade_front", label: "Blade Front" },
      { key: "blade_cutting_edge", label: "Blade Cutting Edge" },
      { key: "ripper", label: "Ripper" },
      { key: "track_undercarriage_left", label: "Left Track / Undercarriage" },
      { key: "track_undercarriage_right", label: "Right Track / Undercarriage" },
      { key: "cab_interior", label: "Cab Interior" },
      { key: "sprocket_final_drive", label: "Sprocket / Final Drive" },
    ],
  },
  welder: {
    category: "Welder / Welding Machine",
    slots: [
      { key: "overall", label: "Overall" },
      { key: "control_panel_display", label: "Control Panel / Display" },
      { key: "output_terminals", label: "Output Terminals" },
      { key: "engine", label: "Engine (if engine-driven)" },
      { key: "welding_leads_accessories", label: "Welding Leads / Accessories" },
      { key: "wire_feeder", label: "Wire Feeder" },
      { key: "aux_outlet_panel", label: "Aux Outlet Panel" },
      { key: "hour_meter", label: "Hour Meter" },
    ],
  },
  surveillance_unit: {
    category: "Mobile Surveillance Unit",
    slots: [
      { key: "deployed", label: "Deployed" },
      { key: "stowed", label: "Stowed" },
      { key: "camera_array_mast_head", label: "Camera Array / Mast Head" },
      { key: "solar_panels", label: "Solar Panels" },
      { key: "control_box_nvr", label: "Control Box / NVR" },
      { key: "battery_compartment", label: "Battery Compartment" },
      { key: "trailer_base", label: "Trailer / Base" },
      { key: "connectivity_equipment", label: "Connectivity Equipment" },
      { key: "camera_closeup", label: "Camera Close-Up" },
      { key: "mast_extended", label: "Mast Extended" },
    ],
  },
  air_compressor: {
    category: "Air Compressor",
    slots: [
      { key: "overall_side", label: "Overall Side" },
      { key: "engine_motor", label: "Engine / Motor" },
      { key: "compressor_pump", label: "Compressor Pump" },
      { key: "control_panel_gauges", label: "Control Panel / Gauges" },
      { key: "outlet_connections", label: "Outlet Connections" },
      { key: "air_filter_separator", label: "Air Filter / Separator" },
      { key: "trailer_mount", label: "Trailer / Mount" },
      { key: "hour_meter", label: "Hour Meter" },
    ],
  },
  light_tower: {
    category: "Light Tower",
    slots: [
      { key: "unit_stowed", label: "Unit Stowed" },
      { key: "mast_extended", label: "Mast Extended" },
      { key: "light_fixtures_closeup", label: "Light Fixtures Close-Up" },
      { key: "engine_power", label: "Engine / Power" },
      { key: "control_panel", label: "Control Panel" },
      { key: "receptacle_panel", label: "Receptacle Panel" },
      { key: "trailer_hitch", label: "Trailer / Hitch" },
      { key: "outriggers", label: "Outriggers" },
    ],
  },
  generator: {
    category: "Generator",
    slots: [
      { key: "overall_side", label: "Overall Side" },
      { key: "engine", label: "Engine" },
      { key: "generator_head_alternator", label: "Generator Head / Alternator" },
      { key: "control_panel_gauges", label: "Control Panel / Gauges" },
      { key: "outlet_panel", label: "Outlet Panel" },
      { key: "hour_meter", label: "Hour Meter" },
      { key: "enclosure_housing", label: "Enclosure / Housing" },
      { key: "trailer_mount_hitch", label: "Trailer / Mount / Hitch" },
    ],
  },
  sweeper_scrubber: {
    category: "Sweeper / Scrubber",
    slots: [
      { key: "operator_station", label: "Operator Station" },
      { key: "hopper_tank", label: "Hopper / Tank" },
      { key: "brush_squeegee", label: "Brush / Squeegee" },
      { key: "side_brush", label: "Side Brush" },
      { key: "control_panel", label: "Control Panel" },
      { key: "charger", label: "Charger" },
      { key: "wheels_tires", label: "Wheels / Tires" },
      { key: "data_plate", label: "Data Plate" },
    ],
  },
  truck_vehicle: {
    category: "Truck / Vehicle",
    slots: [
      { key: "engine_compartment", label: "Engine Compartment" },
      { key: "cab_interior_driver", label: "Cab Interior - Driver Side" },
      { key: "cab_interior_passenger", label: "Cab Interior - Passenger Side" },
      { key: "dashboard_gauges_odometer", label: "Dashboard / Gauges / Odometer" },
      { key: "bed_body_top", label: "Bed / Body - Top View" },
      { key: "bed_body_side", label: "Bed / Body - Side View" },
      { key: "undercarriage_frame", label: "Undercarriage / Frame" },
      { key: "tire_condition_all", label: "Tire Condition - All" },
    ],
  },
  crane: {
    category: "Crane / Boom",
    slots: [
      { key: "boom_retracted", label: "Boom Retracted" },
      { key: "boom_extended", label: "Boom Extended" },
      { key: "outriggers_stabilizers", label: "Outriggers / Stabilizers" },
      { key: "cab_interior_controls", label: "Cab Interior / Controls" },
      { key: "wire_rope_sheaves", label: "Wire Rope / Sheaves" },
      { key: "hook_block", label: "Hook Block" },
      { key: "counterweight", label: "Counterweight" },
      { key: "engine", label: "Engine" },
      { key: "tires_tracks", label: "Tires / Tracks" },
      { key: "data_plate_load_chart", label: "Data Plate / Load Chart" },
      { key: "certification_stickers", label: "Certification Stickers" },
    ],
  },
  compactor: {
    category: "Compactor",
    slots: [
      { key: "overall_side", label: "Overall Side View" },
      { key: "plate_drum_surface", label: "Plate / Drum Surface" },
      { key: "engine_motor", label: "Engine / Motor" },
      { key: "controls_handle", label: "Controls / Handle" },
      { key: "water_system", label: "Water System (if equipped)" },
      { key: "mount_bracket", label: "Mount / Bracket (if attachment)" },
      { key: "data_plate", label: "Data Plate" },
      { key: "underside_wear", label: "Underside / Wear Surface" },
    ],
  },
  dozer: {
    category: "Dozer",
    slots: [
      { key: "blade_front", label: "Blade - Front View" },
      { key: "blade_side_angle", label: "Blade - Side View (angle/tilt)" },
      { key: "engine_compartment", label: "Engine Compartment" },
      { key: "cab_interior", label: "Cab Interior" },
      { key: "track_left", label: "Track Left Side" },
      { key: "track_right", label: "Track Right Side" },
      { key: "undercarriage_rollers", label: "Undercarriage - Rollers & Idlers" },
      { key: "ripper_equipped", label: "Ripper (if equipped)" },
      { key: "sprockets", label: "Sprockets" },
      { key: "track_shoes_detail", label: "Track Shoes Detail" },
    ],
  },
  parts_misc: {
    category: "Parts / Components / Miscellaneous",
    slots: [
      { key: "item_overview", label: "Item Overview (full item)" },
      { key: "detail_closeup", label: "Detail / Close-Up" },
      { key: "part_number_label", label: "Part Number / Label" },
      { key: "condition_detail", label: "Condition Detail" },
      { key: "packaging", label: "Packaging (if new)" },
      { key: "size_reference", label: "Size Reference (with ruler/tape)" },
    ],
  },
};

export const GENERIC_SLOTS = {
  category: "Photos",
  slots: [
    { key: "generic_overall_1", label: "Overall Photo 1" },
    { key: "generic_overall_2", label: "Overall Photo 2" },
    { key: "generic_serial_plate", label: "Serial / ID Plate" },
    { key: "generic_condition_detail", label: "Condition Detail" },
  ],
};

export function getClassKey(className) {
  if (!className) return null;
  const n = className.toLowerCase();
  if (n.includes("backhoe loader") || (n.includes("backhoe") && n.includes("loader"))) return "backhoe";
  if (n.includes("tractor")) return "utility_tractor";
  if (n.includes("skid steer") || n.includes("compact track")) return "skid_steer";
  if (n.includes("excavator")) return "excavator";
  if (n.includes("trailer")) return "trailer";
  if (n.includes("utv") || n.includes("side-by-side")) return "utv";
  if (n.includes("implement") || n.includes("attachment")) return "implement";
  if (n.includes("mower")) return "mower";
  if (n.includes("backhoe")) return "backhoe";
  if (n.includes("wheel loader") || n.includes("compact wheel loader")) return "wheel_loader";
  if (n.includes("telehandler") || n.includes("forklift")) return "forklift";
  if (n.includes("skip loader") || n.includes("landscape loader")) return "skip_loader";
  if (n.includes("hydraulic breaker") || n.includes("hammer")) return "hydraulic_breaker";
  if (n.includes("light tower")) return "light_tower";
  if (n.includes("air compressor")) return "air_compressor";
  if (n.includes("surveillance")) return "surveillance_unit";
  if (n.includes("welder") || n.includes("welding machine")) return "welder";
  if (n.includes("crawler dozer")) return "crawler_dozer";
  if (n.includes("aerial lift")) return "aerial_lift";
  if ((n.includes("skid steer") || n.includes("excavator")) && n.includes("attachment")) return "skid_steer_excavator_attachment";
  if (n.includes("loader") && n.includes("attachment")) return "loader_attachment";
  if (n.includes("truck") || n.includes("commercial vehicle")) return "truck_commercial_vehicle";
  if (n.includes("arrow") || n.includes("message board")) return "arrow_message_board";
  if ((n.includes("fuel") || n.includes("fluid")) && (n.includes("portable") || n.includes("tank") || n.includes("tote") || n.includes("system"))) return "portable_fuel_fluid_system";
  if (n.includes("generator") || n.includes("power equipment")) return "generator";
  if (n.includes("sweeper") || n.includes("scrubber") || n.includes("floor care")) return "sweeper_scrubber";
  if (n.includes("truck") || n.includes("vehicle")) return "truck_vehicle";
  if (n.includes("crane")) return "crane";
  if (n.includes("compactor")) return "compactor";
  if (n.includes("dozer") || n.includes("bulldozer")) return "dozer";
  if (n.includes("parts") || n.includes("components") || n.includes("miscellaneous")) return "parts_misc";
  return null;
}