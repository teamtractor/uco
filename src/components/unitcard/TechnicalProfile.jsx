import TechProfileUtilityTractor from "./TechProfileUtilityTractor";
import TechProfileSkidSteer from "./TechProfileSkidSteer";
import TechProfileExcavator from "./TechProfileExcavator";
import TechProfileTrailer from "./TechProfileTrailer";
import TechProfileUTV from "./TechProfileUTV";
import TechProfileImplement from "./TechProfileImplement";
import TechProfileMower from "./TechProfileMower";
import TechProfileBackhoe from "./TechProfileBackhoe";
import TechProfileWheelLoader from "./TechProfileWheelLoader";
import TechProfileTelehandler from "./TechProfileTelehandler";
import TechProfileForklift from "./TechProfileForklift";
import TechProfileSkipLoader from "./TechProfileSkipLoader";
import TechProfileHydraulicBreaker from "./TechProfileHydraulicBreaker";
import TechProfileGenerator from "./TechProfileGenerator";
import TechProfileLightTower from "./TechProfileLightTower";
import TechProfileAirCompressor from "./TechProfileAirCompressor";
import TechProfileSurveillanceUnit from "./TechProfileSurveillanceUnit";
import TechProfileWelder from "./TechProfileWelder";
import TechProfileCrawlerDozer from "./TechProfileCrawlerDozer";
import TechProfileAerialLift from "./TechProfileAerialLift";
import TechProfileSkidSteelExcavatorAttachment from "./TechProfileSkidSteelExcavatorAttachment";
import TechProfileLoaderAttachment from "./TechProfileLoaderAttachment";
import TechProfileTruckCommercialVehicle from "./TechProfileTruckCommercialVehicle";
import TechProfileArrowMessageBoard from "./TechProfileArrowMessageBoard";
import TechProfilePortableFuelFluidSystem from "./TechProfilePortableFuelFluidSystem";
import TechProfileSweeperScrubber from "./TechProfileSweeperScrubber";
import TechProfileTruckVehicle from "./TechProfileTruckVehicle";
import TechProfileCrane from "./TechProfileCrane";
import TechProfileCompactor from "./TechProfileCompactor";
import TechProfileDozer from "./TechProfileDozer";
import TechProfilePartsMisc from "./TechProfilePartsMisc";
import TechProfileGeneric from "./TechProfileGeneric";

function getProfileKey(className) {
  if (!className) return null;
  const n = className.toLowerCase();

  // === BUG FIXES (must be before existing checks) ===

  // FIX 1: "Disc Harrow" and "Drag Harrow" contain "arrow" and wrongly match arrow_message_board
  if (n.includes("harrow")) return "implement";

  // FIX 2: "Carpet Extractor" and "Dust Extractor" contain "tractor" and wrongly match utility_tractor
  if (n.includes("extractor")) return "sweeper_scrubber";

  // FIX 3: Aerial lift types don't contain the word "aerial" — they say "scissor lift", "boom lift", etc.
  if (n.includes("scissor lift")) return "aerial_lift";
  if (n.includes("boom lift")) return "aerial_lift";
  if (n.includes("articulating boom")) return "aerial_lift";
  if (n.includes("telescopic boom")) return "aerial_lift";
  if (n.includes("vertical mast lift")) return "aerial_lift";
  if (n.includes("spider boom")) return "aerial_lift";

  // === KEYWORD EXTENSIONS (map more types to existing templates) ===

  // Forklift family — material handling equipment
  if (n.includes("walkie stacker")) return "forklift";
  if (n.includes("pallet jack")) return "forklift";
  if (n.includes("order picker")) return "forklift";
  if (n.includes("reach stacker")) return "forklift";
  if (n.includes("reach truck")) return "forklift";
  if (n.includes("container handler")) return "forklift";

  // Excavator family
  if (n.includes("material handler")) return "excavator";

  // UTV family
  if (n.includes("golf cart")) return "utv";
  if (n.includes("atv")) return "utv";

  // Compactor family — roller types
  if (n.includes("single drum roller")) return "compactor";
  if (n.includes("pneumatic roller")) return "compactor";
  if (n.includes("vibratory roller")) return "compactor";
  if (n.includes("double drum roller")) return "compactor";

  // Sweeper family — cleaning equipment
  if (n.includes("pressure washer")) return "sweeper_scrubber";
  if (n.includes("floor buffer")) return "sweeper_scrubber";
  if (n.includes("floor scraper")) return "sweeper_scrubber";
  if (n.includes("floor stripper")) return "sweeper_scrubber";
  if (n.includes("floor burnisher")) return "sweeper_scrubber";
  if (n.includes("floor sander")) return "sweeper_scrubber";
  if (n.includes("floor grinder")) return "sweeper_scrubber";
  if (n.includes("shot blaster")) return "sweeper_scrubber";

  // Crawler dozer family — grading equipment
  if (n.includes("motor grader")) return "crawler_dozer";
  if (n.includes("grader")) return "crawler_dozer";

  // Wheel loader family
  if (n.includes("crawler loader")) return "wheel_loader";
  if (n.includes("integrated tool carrier")) return "wheel_loader";

  // Implement family — buckets, grapples, blades
  if (n.includes("bucket") && !n.includes("truck")) return "implement";
  if (n.includes("grapple")) return "implement";
  if (n.includes("box blade")) return "implement";
  if (n.includes("snow plow")) return "implement";
  if (n.includes("bale spear")) return "implement";
  if (n.includes("pallet fork")) return "implement";
  if (n.includes("rotary cutter")) return "implement";
  if (n.includes("rotary tiller")) return "implement";
  if (n.includes("rear blade")) return "implement";
  if (n.includes("brush cutter")) return "implement";
  if (n.includes("tree shear")) return "implement";
  if (n.includes("forestry mulcher")) return "implement";

  // Generator family
  if (n.includes("power unit")) return "generator";
  if (n.includes("load bank")) return "generator";

  // Trailer family — additional transport types
  if (n.includes("storage container")) return "trailer";
  if (n.includes("portable restroom")) return "trailer";

  // Pump — map to portable_fuel_fluid_system (closest existing template)
  if (n.includes("pump") && !n.includes("concrete pump")) return "portable_fuel_fluid_system";

  // Concrete equipment — map to hydraulic_breaker as closest (both are job-site power tools)
  if (n.includes("concrete saw")) return "hydraulic_breaker";
  if (n.includes("concrete mixer") && !n.includes("truck")) return "hydraulic_breaker";
  if (n.includes("concrete vibrator")) return "hydraulic_breaker";
  if (n.includes("core drill")) return "hydraulic_breaker";
  if (n.includes("trencher")) return "hydraulic_breaker";

  // Drill rig
  if (n.includes("drill rig")) return "hydraulic_breaker";
  if (n.includes("boring machine")) return "hydraulic_breaker";

  // Chainsaw / handheld outdoor power
  if (n.includes("chainsaw")) return "mower";
  if (n.includes("string trimmer")) return "mower";
  if (n.includes("hedge trimmer")) return "mower";
  if (n.includes("leaf blower")) return "mower";
  if (n.includes("handheld blower")) return "mower";
  if (n.includes("chipper")) return "mower";
  if (n.includes("stump grinder")) return "mower";
  if (n.includes("horizontal grinder")) return "mower";

  // Asphalt paver
  if (n.includes("asphalt paver")) return "compactor";
  if (n.includes("asphalt profiler")) return "compactor";
  if (n.includes("cold planer")) return "compactor";

  // Heater / HVAC — map to generator (both are portable powered equipment)
  if (n.includes("heater")) return "generator";
  if (n.includes("dehumidifier")) return "generator";
  if (n.includes("chiller")) return "generator";

  // Log equipment — map to excavator (similar boom/arm operation)
  if (n.includes("log loader")) return "excavator";
  if (n.includes("log skidder")) return "excavator";
  if (n.includes("feller buncher")) return "excavator";
  if (n.includes("harvester")) return "excavator";
  if (n.includes("forwarder")) return "excavator";

  // Aggregate — map to hydraulic_breaker
  if (n.includes("crusher")) return "hydraulic_breaker";
  if (n.includes("screening plant")) return "hydraulic_breaker";
  if (n.includes("aggregate")) return "hydraulic_breaker";

  // Scraper — map to crawler_dozer (similar earthmoving operation)
  if (n.includes("scraper")) return "crawler_dozer";
  if (n.includes("pipelayer")) return "crawler_dozer";

  if (n.includes("backhoe loader") || (n.includes("backhoe") && n.includes("loader"))) return "backhoe";
  if (n.includes("utility tractor") || n.includes("compact tractor") || n.includes("tractor")) return "utility_tractor";
  if (n.includes("skid steer") || n.includes("compact track") || n.includes("utility track")) return "skid_steer";
  if (n.includes("excavator") || n.includes("mini excavator")) return "excavator";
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
  if (n.includes("surveillance") || n.includes("mobile surveillance")) return "surveillance_unit";
  if (n.includes("welder") || n.includes("welding machine")) return "welder";
  if (n.includes("crawler dozer")) return "crawler_dozer";
  if (n.includes("aerial lift")) return "aerial_lift";
  if (n.includes("skid steer") && n.includes("excavator") && n.includes("attachment")) return "skid_steer_excavator_attachment";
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

export default function TechnicalProfile({ equipmentTypeName, hasCustomTemplate, serialData, specData, configData, onSerialChange, onSpecChange, onConfigChange }) {
  const className = equipmentTypeName || null;
  const profileKey = getProfileKey(className);

  const props = {
    serial: serialData || {},
    spec: specData || {},
    config: configData || {},
    onSerial: onSerialChange,
    onSpec: onSpecChange,
    onConfig: onConfigChange,
  };

  if (!className) return null;

  // If type has no custom template, always show generic profile
  if (hasCustomTemplate === false) {
    return <TechProfileGeneric {...props} />;
  }

  if (profileKey === "utility_tractor") return <TechProfileUtilityTractor {...props} />;
  if (profileKey === "skid_steer") return <TechProfileSkidSteer {...props} />;
  if (profileKey === "excavator") return <TechProfileExcavator {...props} />;
  if (profileKey === "trailer") return <TechProfileTrailer {...props} />;
  if (profileKey === "utv") return <TechProfileUTV {...props} />;
  if (profileKey === "implement") return <TechProfileImplement {...props} />;
  if (profileKey === "mower") return <TechProfileMower {...props} />;
  if (profileKey === "backhoe") return <TechProfileBackhoe {...props} />;
  if (profileKey === "wheel_loader") return <TechProfileWheelLoader {...props} />;
  if (profileKey === "telehandler") return <TechProfileTelehandler {...props} />;
  if (profileKey === "forklift") return <TechProfileForklift {...props} />;
  if (profileKey === "skip_loader") return <TechProfileSkipLoader {...props} />;
  if (profileKey === "hydraulic_breaker") return <TechProfileHydraulicBreaker {...props} />;
  if (profileKey === "light_tower") return <TechProfileLightTower {...props} />;
  if (profileKey === "air_compressor") return <TechProfileAirCompressor {...props} />;
  if (profileKey === "surveillance_unit") return <TechProfileSurveillanceUnit {...props} />;
  if (profileKey === "welder") return <TechProfileWelder {...props} />;
  if (profileKey === "crawler_dozer") return <TechProfileCrawlerDozer {...props} />;
  if (profileKey === "aerial_lift") return <TechProfileAerialLift {...props} />;
  if (profileKey === "skid_steer_excavator_attachment") return <TechProfileSkidSteelExcavatorAttachment {...props} />;
  if (profileKey === "loader_attachment") return <TechProfileLoaderAttachment {...props} />;
  if (profileKey === "truck_commercial_vehicle") return <TechProfileTruckCommercialVehicle {...props} />;
  if (profileKey === "arrow_message_board") return <TechProfileArrowMessageBoard {...props} />;
  if (profileKey === "portable_fuel_fluid_system") return <TechProfilePortableFuelFluidSystem {...props} />;
  if (profileKey === "generator") return <TechProfileGenerator {...props} />;
  if (profileKey === "sweeper_scrubber") return <TechProfileSweeperScrubber {...props} />;
  if (profileKey === "truck_vehicle") return <TechProfileTruckVehicle {...props} />;
  if (profileKey === "crane") return <TechProfileCrane {...props} />;
  if (profileKey === "compactor") return <TechProfileCompactor {...props} />;
  if (profileKey === "dozer") return <TechProfileDozer {...props} />;
  if (profileKey === "parts_misc") return <TechProfilePartsMisc {...props} />;

  return (
    <div className="rounded border border-gray-200 overflow-hidden">
      <div className="px-4 py-2 rounded-t text-sm font-semibold text-white tracking-wide uppercase" style={{ backgroundColor: '#0D2137' }}>
        Technical Profile — {className}
      </div>
      <div className="bg-white p-6 text-center text-sm text-gray-400">
        Technical profile fields for <strong>{className}</strong> are coming soon.
      </div>
    </div>
  );
}