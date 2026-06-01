// Built-in fallback catalog for Unit Type Templates
// Used when Base44 entity SDK returns 0 records at runtime

export const FALLBACK_CATEGORIES = [
  { id: "cat_equipment",       name: "Equipment",                  display_order: 1 },
  { id: "cat_attachments",     name: "Attachments & Implements",   display_order: 2 },
  { id: "cat_transport",       name: "Transport & Vehicles",        display_order: 3 },
  { id: "cat_parts",           name: "Parts & Components",         display_order: 4 },
  { id: "cat_other",           name: "Other",                      display_order: 5 },
];

export const FALLBACK_TYPES = [
  // Equipment
  { name: "Compact Tractor",                    category_id: "cat_equipment",    has_custom_template: true,  display_order: 1  },
  { name: "Skid Steer / CTL",                   category_id: "cat_equipment",    has_custom_template: true,  display_order: 2  },
  { name: "Excavator / Mini Excavator",         category_id: "cat_equipment",    has_custom_template: true,  display_order: 3  },
  { name: "Backhoe Loader",                     category_id: "cat_equipment",    has_custom_template: true,  display_order: 4  },
  { name: "Wheel Loader",                       category_id: "cat_equipment",    has_custom_template: true,  display_order: 5  },
  { name: "Skip Loader / Landscape Loader",     category_id: "cat_equipment",    has_custom_template: true,  display_order: 6  },
  { name: "Forklift / Telehandler",             category_id: "cat_equipment",    has_custom_template: true,  display_order: 7  },
  { name: "Mower - ZTR / Stand-On / Walk-Behind", category_id: "cat_equipment", has_custom_template: true,  display_order: 8  },
  { name: "Sweeper / Scrubber",                 category_id: "cat_equipment",    has_custom_template: true,  display_order: 9  },
  { name: "Generator",                          category_id: "cat_equipment",    has_custom_template: true,  display_order: 10 },
  { name: "Light Tower",                        category_id: "cat_equipment",    has_custom_template: true,  display_order: 11 },
  { name: "Air Compressor",                     category_id: "cat_equipment",    has_custom_template: true,  display_order: 12 },
  { name: "Mobile Surveillance Unit",           category_id: "cat_equipment",    has_custom_template: true,  display_order: 13 },
  { name: "Welder / Welding Machine",           category_id: "cat_equipment",    has_custom_template: true,  display_order: 14 },
  { name: "Crawler Dozer",                      category_id: "cat_equipment",    has_custom_template: true,  display_order: 15 },
  { name: "Crane / Boom",                       category_id: "cat_equipment",    has_custom_template: true,  display_order: 16 },
  { name: "Aerial Lift",                        category_id: "cat_equipment",    has_custom_template: true,  display_order: 17 },

  // Attachments & Implements
  { name: "3-Point Implement",                  category_id: "cat_attachments",  has_custom_template: true,  display_order: 1  },
  { name: "Skid Steer / Excavator Attachment",  category_id: "cat_attachments",  has_custom_template: true,  display_order: 2  },
  { name: "Loader Attachment",                  category_id: "cat_attachments",  has_custom_template: true,  display_order: 3  },
  { name: "General Attachment / Accessory",     category_id: "cat_attachments",  has_custom_template: false, display_order: 4  },

  // Transport & Vehicles
  { name: "Trailer",                            category_id: "cat_transport",    has_custom_template: true,  display_order: 1  },
  { name: "UTV / Side-by-Side",                 category_id: "cat_transport",    has_custom_template: true,  display_order: 2  },
  { name: "Truck / Commercial Vehicle",         category_id: "cat_transport",    has_custom_template: true,  display_order: 3  },
  { name: "Passenger Vehicle",                  category_id: "cat_transport",    has_custom_template: false, display_order: 4  },

  // Parts & Components
  { name: "Engine / Drivetrain",                category_id: "cat_parts",        has_custom_template: false, display_order: 1  },
  { name: "Wheels / Tires / Rims",              category_id: "cat_parts",        has_custom_template: false, display_order: 2  },
  { name: "Hydraulic / Mechanical Components",  category_id: "cat_parts",        has_custom_template: false, display_order: 3  },
  { name: "Electrical / Controls",              category_id: "cat_parts",        has_custom_template: false, display_order: 4  },
  { name: "Structural / Body",                  category_id: "cat_parts",        has_custom_template: false, display_order: 5  },
  { name: "Misc Parts Lot",                     category_id: "cat_parts",        has_custom_template: false, display_order: 6  },

  // Other
  { name: "Arrow / Message Board",              category_id: "cat_other",        has_custom_template: true,  display_order: 1  },
  { name: "Portable Fuel / Fluid System",       category_id: "cat_other",        has_custom_template: true,  display_order: 2  },
  { name: "Industrial / Shop Equipment",        category_id: "cat_other",        has_custom_template: false, display_order: 3  },
  { name: "HVAC / Mechanical Systems",          category_id: "cat_other",        has_custom_template: false, display_order: 4  },
  { name: "Storage / Infrastructure",           category_id: "cat_other",        has_custom_template: false, display_order: 5  },
  { name: "Safety / Site Equipment",            category_id: "cat_other",        has_custom_template: false, display_order: 6  },
  { name: "Unclassified",                       category_id: "cat_other",        has_custom_template: false, display_order: 7  },
];

// Generate a stable synthetic ID from name (for fallback records without real Base44 IDs)
export function stableId(name) {
  return "fallback_" + name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
}

// Enrich fallback types with stable synthetic IDs and category names
export function buildFallbackCatalog() {
  const catMap = Object.fromEntries(FALLBACK_CATEGORIES.map(c => [c.id, c]));
  return {
    types: FALLBACK_TYPES.map(t => ({
      ...t,
      id: stableId(t.name),
      _isFallback: true,
    })),
    categories: FALLBACK_CATEGORIES.map(c => ({ ...c, _isFallback: true })),
  };
}