import { useState, useEffect, useMemo, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { differenceInDays, parseISO } from "date-fns";
import { Save, Trash2, ArrowLeft, CheckCircle, AlertCircle, Printer, QrCode, Plus, FileText } from "lucide-react";
import { printUnitCard } from "../components/unitcard/PrintUnitCard";
import { exportCardXLSX } from "../components/unitcard/ExportCardXLSX";
import SectionHeader from "../components/unitcard/SectionHeader";
import FieldGroup from "../components/unitcard/FieldGroup";
import { FInput, FSelect, FTextarea, FCurrency, FCheckbox } from "../components/unitcard/FormInput";
import TechnicalProfile from "../components/unitcard/TechnicalProfile";
import InspectionQuickCheck from "../components/unitcard/InspectionQuickCheck";
import EquipmentClassSelector from "../components/unitcard/EquipmentClassSelector";
import PhotoGallery from "../components/unitcard/PhotoGallery";
import QRCodeDisplay from "../components/unitcard/QRCodeDisplay";
import ScanModeBar from "../components/unitcard/ScanModeBar";
import ActivityLog from "../components/unitcard/ActivityLog";
import PostCreationModal from "../components/unitcard/PostCreationModal";
import DeleteUnitConfirmModal from "../components/unitcard/DeleteUnitConfirmModal";
import MakeModelLookup from "../components/unitcard/MakeModelLookup";

function UnitHeaderThumbnail({ unitId }) {
  const [photoUrl, setPhotoUrl] = useState(null);
  useEffect(() => {
    if (!unitId) return;
    base44.entities.UnitPhoto.filter({ unit_card_id: unitId }, "created_date", 1).then(photos => {
      if (photos.length > 0) setPhotoUrl(photos[0].photo_url);
    });
  }, [unitId]);
  if (!photoUrl) return null;
  return <img src={photoUrl} alt="" className="w-14 h-10 object-cover rounded border border-gray-200 shrink-0" />;
}

const CONDITIONS = ["New", "Used", "CPO", "Demo", "As-Is"];
const FUEL_TYPES = ["Diesel", "Gas", "Electric", "Propane", "N/A"];
const SOURCE_TYPES = ["Trade-In", "Auction", "Wholesale Purchase", "Consignment", "Customer Direct", "Dealer Trade", "Repo", "Other"];
const STATUSES = ["Received", "In Inspection", "In Recon", "Retail Ready", "Listed-Active", "Under Contract", "Sold", "Wholesale"];
const FINANCE_OPTIONS = ["Yes", "No", "Conditional"];
const TITLE_STATUSES = ["Clean", "Salvage", "Branded", "Pending", "Bonded"];
const WARRANTY_STATUSES = ["Factory Active", "Extended Active", "Expired", "Transferable", "None-As-Is"];

const MILESTONES = [
  { key: "milestone_received", label: "Received" },
  { key: "milestone_inspection_complete", label: "Inspection Complete" },
  { key: "milestone_recon_complete", label: "Recon Complete" },
  { key: "milestone_cleaned_detailed", label: "Cleaned / Detailed" },
  { key: "milestone_photos_complete", label: "Photos Complete" },
  { key: "milestone_listings_active", label: "Listings Active" },
  { key: "milestone_title_mso_verified", label: "Title / MSO Verified" },
  { key: "milestone_retail_ready", label: "Retail Ready" },
];

const today = () => new Date().toISOString().split("T")[0];

const empty = () => ({
  internal_unit_id: "", stock_number: "", equipment_class_id: "", make: "", model: "",
  variant_trim: "", year: "", hours_mileage: "", condition: "Used", fuel_type: "Diesel",
  location_lot_bay: "", source_type: "", source_name: "", acquisition_date: today(),
  key_count: "", current_status: "Received",
  purchase_trade_value: "", est_recon_budget: "", actual_recon_cost: "",
  transport_cost: "", other_costs: "", floorplan_lender: "",
  target_list_price: "", min_acceptable_price: "", target_gross: "", finance_eligible: "",
  milestone_received: false, milestone_inspection_complete: false, milestone_recon_complete: false,
  milestone_cleaned_detailed: false, milestone_photos_complete: false, milestone_listings_active: false,
  milestone_title_mso_verified: false, milestone_retail_ready: false,
  photo_folder: "", service_file: "", title_mso_location: "", inspection_report: "",
  title_status: "", title_state: "", warranty_status: "", warranty_exp_date: "",
  serial_data: {}, spec_data: {}, config_data: {},
  inspection_checks: {}, inspection_notes: "",
  general_notes: "", prepared_by: "", prepared_date: today(),
});

export default function UnitCard() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const unitId = params.get("id");
  const isNew = !unitId;
  const fromScan = params.get("from_scan") === "1";

  // Redirect unauthenticated users to login, then back here after login
  useEffect(() => {
    base44.auth.isAuthenticated().then(authenticated => {
      if (!authenticated) {
        base44.auth.redirectToLogin(window.location.href);
      }
    });
  }, []);

  const [form, setForm] = useState(empty());
  const [classes, setClasses] = useState([]); // legacy
  const [categories, setCategories] = useState([]);
  const [equipTypes, setEquipTypes] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const [scanMode, setScanMode] = useState(fromScan ? "Quick View" : null);
  const [scanToast, setScanToast] = useState(fromScan);
  const [scanLogUpdated, setScanLogUpdated] = useState(false);
  const [showPostCreationModal, setShowPostCreationModal] = useState(false);
  const [createdUnit, setCreatedUnit] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [autoClassified, setAutoClassified] = useState(false);
  const [showManualClassify, setShowManualClassify] = useState(false);
  const [activeTab, setActiveTab] = useState("card");
  const [unitWorkplans, setUnitWorkplans] = useState([]);
  const [loadingWOs, setLoadingWOs] = useState(false);
  const [creatingWO, setCreatingWO] = useState(false);
  const photoGalleryRef = useRef(null);

  const loadWorkOrders = async () => {
    if (!unitId) return;
    setLoadingWOs(true);
    try {
      const wps = await base44.entities.Workplan.filter({ unit_card_id: unitId });
      setUnitWorkplans(wps || []);
    } catch(e) { /* non-blocking */ }
    finally { setLoadingWOs(false); }
  };

  const createWorkOrder = async () => {
    setCreatingWO(true);
    try {
      const [user, count] = await Promise.all([
        base44.auth.me().catch(() => null),
        base44.entities.Workplan.list().then(r => r.length).catch(() => 0),
      ]);
      const wp = await base44.entities.Workplan.create({
        unit_card_id: unitId,
        status: "Draft",
        tier: "Standard",
        line_items: [],
        wo_number: `WO-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`,
        submitted_by: user?.email,
      });
      navigate(`/ReconWorkOrderCanvas?id=${wp.id}`);
    } catch(e) {
      alert("Failed: " + e.message);
    } finally { setCreatingWO(false); }
  };
  const techProfileRef = useRef(null);

  // Auto-hide scan toast after 2s
  useEffect(() => {
    if (scanToast) {
      const t = setTimeout(() => setScanToast(false), 2500);
      return () => clearTimeout(t);
    }
  }, [scanToast]);

  // Scroll to photo gallery if state indicates it
  useEffect(() => {
    const state = window.history.state;
    if (state?.expandPhotoGallery && photoGalleryRef.current) {
      setTimeout(() => photoGalleryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 500);
    }
  }, [unitId]);

  // Update scan log type when mode changes (only for scan-originated visits)
  const handleScanModeChange = (mode) => {
    setScanMode(mode);
    if (mode === "Customer Demo" && unitId) {
      navigate(createPageUrl("CustomerView") + `?id=${unitId}`);
      return;
    }
    if (mode === "Photos" && photoGalleryRef.current) {
      setTimeout(() => photoGalleryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    }
    if (mode === "Inspection" && techProfileRef.current) {
      setTimeout(() => techProfileRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    }
    // Update the most recent scan log for this unit with new type
    if (unitId) {
      base44.entities.ScanLog.filter({ unit_card_id: unitId }, "-scanned_at", 1).then(logs => {
        if (logs.length > 0) {
          const scanTypeMap = {
            "Quick View": "Quick View",
            "Edit": "Edit",
            "Photo Capture": "Photo Capture",
            "Inspection": "Inspection",
            "Customer Demo": "Customer Demo",
          };
          base44.entities.ScanLog.update(logs[0].id, { scan_type: scanTypeMap[mode] || mode });
        }
      });
    }
  };

  useEffect(() => {
    base44.auth.me().then(user => {
      setUserRole(user?.role);
    });
  }, []);

  useEffect(() => {
    const loadAll = Promise.all([
      base44.entities.EquipmentClass.list(),
      base44.entities.EquipmentCategory.list(),
      base44.entities.EquipmentType.list(),
    ]);
    if (isNew) {
      loadAll.then(([cls, cats, types]) => {
        setClasses(cls);
        setCategories(cats);
        setEquipTypes(types);
        const isDuplicate = params.get("duplicate") === "1";
        if (isDuplicate) {
          const stored = sessionStorage.getItem("duplicateCard");
          if (stored) {
            sessionStorage.removeItem("duplicateCard");
            setForm({ ...empty(), ...JSON.parse(stored) });
          }
        }
      });
    } else {
      Promise.all([loadAll, base44.entities.UnitCard.filter({ id: unitId })]).then(([[cls, cats, types], units]) => {
        setClasses(cls);
        setCategories(cats);
        setEquipTypes(types);
        if (units && units.length > 0) setForm({ ...empty(), ...units[0] });
        setLoading(false);
      });
    }
    if (isNew) setLoading(false);
  }, [unitId]);

  const set = (field) => (value) => setForm(f => ({ ...f, [field]: value }));

  const totalCostBasis = useMemo(() => {
    const p = parseFloat(form.purchase_trade_value) || 0;
    const r = parseFloat(form.actual_recon_cost) || 0;
    const t = parseFloat(form.transport_cost) || 0;
    const o = parseFloat(form.other_costs) || 0;
    return p + r + t + o;
  }, [form.purchase_trade_value, form.actual_recon_cost, form.transport_cost, form.other_costs]);

  const daysInStock = useMemo(() => {
    if (!form.acquisition_date) return null;
    return differenceInDays(new Date(), parseISO(form.acquisition_date));
  }, [form.acquisition_date]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    // Validation warnings
    const warnings = [];
    const currentYear = new Date().getFullYear();
    if (form.year && (Number(form.year) < 1960 || Number(form.year) > currentYear + 1)) {
      warnings.push(`Year "${form.year}" is outside expected range (1960–${currentYear + 1}).`);
    }
    const typeName = getTypeName(form.equipment_type_id).toLowerCase();
    const catName = getCategoryName(form.equipment_category_id).toLowerCase();
    const needsVIN = typeName.includes("truck") || typeName.includes("vehicle") || typeName.includes("trailer") || catName.includes("trailer");
    if (needsVIN && !form.serial_data?.vin && !form.serial_data?.primary_serial) {
      warnings.push("VIN is recommended for Truck/Vehicle/Trailer class units.");
    }
    const hp = parseFloat(form.spec_data?.engineHP || form.spec_data?.engine_hp);
    if (!isNaN(hp) && hp > 500) {
      warnings.push(`Engine HP of ${hp} seems unusually high — please verify.`);
    }
    if (warnings.length > 0) {
      const proceed = window.confirm("Save with warnings?\n\n• " + warnings.join("\n• "));
      if (!proceed) { setSaving(false); return; }
    }

    // Auto-assign qr_code_id on first save
    const qrBase = form.stock_number || form.internal_unit_id;
    const newQrId = qrBase ? `TR-${qrBase}` : null;
    
    // Convert string numeric fields to numbers
    const numericFields = [
      'year', 'purchase_trade_value', 'est_recon_budget', 'actual_recon_cost',
      'transport_cost', 'other_costs', 'target_list_price', 'min_acceptable_price'
    ];
    const data = {
      ...form,
      ...numericFields.reduce((acc, field) => {
        const val = form[field];
        acc[field] = (val === '' || val === null || val === undefined) ? null : parseFloat(val);
        return acc;
      }, {}),
      total_cost_basis: totalCostBasis,
      ...(isNew && newQrId && !form.qr_code_id ? { qr_code_id: newQrId, qr_generated_date: new Date().toISOString() } : {}),
    };
    if (isNew) {
      const created = await base44.entities.UnitCard.create(data);
      setCreatedUnit(created);
      setShowPostCreationModal(true);
      setSaving(false);
      setSaved(true);
    } else {
      await base44.entities.UnitCard.update(unitId, data);
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleDeleteConfirm = async () => {
    await base44.entities.UnitCard.delete(unitId);
    setShowDeleteModal(false);
    window.alert(`Unit card ${form.stock_number} deleted.`);
    navigate(createPageUrl("Dashboard"));
  };



  const handleDuplicate = () => {
    const duped = {
      ...form,
      stock_number: "",
      current_status: "Received",
      acquisition_date: today(),
      prepared_date: today(),
      serial_data: {},
      spec_data: {},
      config_data: {},
      inspection_checks: {},
      inspection_notes: "",
    };
    // Store in sessionStorage so new card page can pick it up
    sessionStorage.setItem("duplicateCard", JSON.stringify(duped));
    navigate(createPageUrl("UnitCard") + "?mode=new&duplicate=1");
  };

  // Helpers for 2-tier system
  const getTypeObj = (typeId) => equipTypes.find(t => t.id === typeId) || null;
  const getTypeName = (typeId) => getTypeObj(typeId)?.name || "";
  const getHasCustomTemplate = (typeId) => getTypeObj(typeId)?.has_custom_template ?? true;
  const getCategoryName = (catId) => categories.find(c => c.id === catId)?.name || "";

  const isPartsMisc2 = (catId, typeId) => {
    const catName = getCategoryName(catId).toLowerCase();
    const typeName = getTypeName(typeId).toLowerCase();
    return catName.includes("parts") || typeName.includes("parts") || typeName.includes("misc");
  };

  const handleCategoryChange = (newCatId) => {
    const hasData = Object.keys(form.serial_data || {}).length > 0 || Object.keys(form.spec_data || {}).length > 0;
    if (!isNew && form.equipment_type_id && hasData) {
      const confirmed = window.confirm("Changing category will reset the Technical Profile fields. Continue?");
      if (!confirmed) return;
    }
    setAutoClassified(false);
    setForm(f => ({ ...f, equipment_category_id: newCatId, equipment_type_id: "", equipment_type_name: "", equipment_family: "", serial_data: {}, spec_data: {}, config_data: {}, inspection_checks: {} }));
  };

  const handleTypeChange = (newTypeId) => {
    if (!isNew && form.equipment_type_id && newTypeId !== form.equipment_type_id) {
      const hasData = Object.keys(form.serial_data || {}).length > 0 || Object.keys(form.spec_data || {}).length > 0;
      if (hasData) {
        const confirmed = window.confirm("Changing type will reset the Technical Profile fields. Continue?");
        if (!confirmed) return;
      }
    }
    setAutoClassified(false);
    setForm(f => ({ ...f, equipment_type_id: newTypeId, equipment_type_name: "", equipment_family: "", serial_data: {}, spec_data: {}, config_data: {}, inspection_checks: {} }));
  };

  // Called when user selects a model from the Supabase lookup
  const handleAutoClassify = (familyOrCategory, typeName, _metadata) => {
    // Try exact category name match first
    let cat = categories.find(c => c.name === familyOrCategory);

    // If not found, map from equipment_family string to a known category name
    if (!cat && familyOrCategory) {
      const fam = familyOrCategory.toUpperCase();
      let catName = "Other";
      if (fam.includes("AGRICULTURAL") || fam.includes("TRACTOR") || fam.includes("EXCAVAT") ||
          fam.includes("AERIAL") || fam.includes("FORKLIFT") || fam.includes("COMPACTION") ||
          fam.includes("CRANE") || fam.includes("GENERATOR") || fam.includes("SWEEPER") ||
          fam.includes("LANDSCAPE") || fam.includes("LIGHTING") || fam.includes("WELDING") ||
          fam.includes("AGGREGATE") || fam.includes("ASPHALT") || fam.includes("CONCRETE") ||
          fam.includes("DRILLING") || fam.includes("AIR EQUIP") || fam.includes("MARINE") ||
          fam.includes("OIL FIELD") || fam.includes("TANK")) {
        catName = "Equipment";
      } else if (fam.includes("ATTACHMENT") || fam.includes("IMPLEMENT")) {
        catName = "Attachments & Implements";
      } else if (fam.includes("TRUCK") || fam.includes("TRAILER") || fam.includes("VEHICLE")) {
        catName = "Transport & Vehicles";
      } else if (fam.includes("ENGINE") || fam.includes("TOOL")) {
        catName = "Parts & Components";
      }
      cat = categories.find(c => c.name === catName);
    }

    // Try to match type — exact first, then case-insensitive, then fuzzy
    let type = null;
    if (typeName) {
      const tn = typeName.toUpperCase().trim();
      type = equipTypes.find(t => t.name.toUpperCase().trim() === tn);
      if (!type) {
        type = equipTypes.find(t => {
          const en = t.name.toUpperCase().trim();
          return tn.includes(en) || en.includes(tn);
        });
      }
      if (!type) {
        const words = tn.split(/\s+/).filter(w => w.length > 3);
        type = equipTypes.find(t => {
          const tWords = t.name.toUpperCase().split(/\s+/);
          return words.some(w => tWords.some(tw => tw.includes(w) || w.includes(tw)));
        });
      }
    }

    setForm(f => ({
      ...f,
      equipment_type_name: typeName || "",
      equipment_family: familyOrCategory || "",
      ...(cat ? { equipment_category_id: cat.id } : {}),
      ...(type ? { equipment_type_id: type.id } : {}),
      serial_data: {},
      spec_data: {},
      config_data: {},
      inspection_checks: {},
    }));
    setAutoClassified(true);
    setShowManualClassify(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-gray-400 text-sm">Loading unit card...</div>
      </div>
    );
  }

  const readOnly = scanMode === "Quick View";

  const handlePostCreationPrintAndContinue = () => {
    setShowPostCreationModal(false);
    navigate(createPageUrl("UnitCard") + `?id=${createdUnit.id}`, { state: { expandPhotoGallery: true } });
  };

  const handlePostCreationSkip = () => {
    setShowPostCreationModal(false);
    navigate(createPageUrl("Dashboard"));
  };

  return (
    <div className="max-w-screen-xl mx-auto">
      {/* Post-creation modal */}
      {showPostCreationModal && createdUnit && (
        <PostCreationModal
          unit={createdUnit}
          categories={categories}
          equipTypes={equipTypes}
          onPrintAndContinue={handlePostCreationPrintAndContinue}
          onSkip={handlePostCreationSkip}
        />
      )}

      {/* Delete confirmation modal */}
      {showDeleteModal && !isNew && (
        <DeleteUnitConfirmModal
          unit={form}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}

      {/* Scan toast */}
      {scanToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-full shadow-lg transition-all">
          <CheckCircle className="w-4 h-4" /> Scan logged
        </div>
      )}
      {/* Top bar */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Link to={createPageUrl("Dashboard")} className="text-gray-400 hover:text-gray-700 flex items-center gap-1 text-sm">
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          <span className="text-gray-300">›</span>
          {!isNew && <UnitHeaderThumbnail unitId={unitId} />}
          <h1 className="text-base font-bold text-gray-900">
            {isNew
              ? (isPartsMisc2(form.equipment_category_id, form.equipment_type_id) ? "New Item Data Card" : "New Unit Card")
              : (form.stock_number ? `${isPartsMisc2(form.equipment_category_id, form.equipment_type_id) ? "Item" : "Unit"}: ${form.stock_number}` : "Unit Card")}
          </h1>
          {form.current_status && !isNew && (
            <span className="text-xs px-2 py-0.5 rounded font-medium bg-blue-50 text-blue-700 border border-blue-200">
              {form.current_status}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!isNew && (
            <button
              onClick={() => window.alert("QR label printing coming soon.")}
              className="flex items-center gap-1.5 px-4 py-1.5 text-sm text-gray-600 hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded transition-colors"
            >
              <QrCode className="w-4 h-4" /> Print QR Label
            </button>
          )}
          {!isNew && (
            <button
              onClick={() => printUnitCard(form, categories, equipTypes, totalCostBasis, unitId)}
              className="flex items-center gap-1.5 px-4 py-1.5 text-sm text-gray-600 hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded transition-colors"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-semibold text-white rounded transition-colors disabled:opacity-60"
            style={{ backgroundColor: saved ? '#16a34a' : '#C0392B' }}
          >
            {saved ? <><CheckCircle className="w-4 h-4" /> Saved!</> : saving ? "Saving..." : <><Save className="w-3.5 h-3.5" /> Save Unit Card</>}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-4 py-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Tab bar (only on existing units) */}
      {!isNew && (
        <div className="flex gap-1 border-b border-gray-200 mb-4">
          {[{key:"card",label:"Unit Card"},{key:"workorders",label:"Recon Work Orders"}].map(tab => (
            <button key={tab.key}
              onClick={() => { setActiveTab(tab.key); if (tab.key === "workorders") loadWorkOrders(); }}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? "border-[#0D2137] text-[#0D2137]" : "border-transparent text-gray-500 hover:text-gray-800"}`}>
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Scan mode bar */}
      {fromScan && (
        <ScanModeBar scanMode={scanMode} onModeChange={handleScanModeChange} />
      )}
      {readOnly && (
        <div className="mb-3 flex items-center gap-2 text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded px-3 py-2">
          <span>👁</span> <strong>Quick View mode</strong> — fields are read-only. Switch to "Edit" to make changes.
        </div>
      )}

      {/* Recon Work Orders tab */}
      {!isNew && activeTab === "workorders" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-800">Recon Work Orders</h2>
            <button onClick={createWorkOrder} disabled={creatingWO}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#C0392B] text-white text-sm font-semibold rounded-lg hover:bg-red-700 disabled:opacity-60">
              {creatingWO ? "Creating..." : <><Plus className="w-4 h-4" /> New Recon Work Order</>}
            </button>
          </div>
          {loadingWOs ? (
            <div className="flex items-center gap-2 py-6 text-gray-400"><div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" /><span className="text-sm">Loading...</span></div>
          ) : unitWorkplans.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center gap-3 bg-white border border-gray-200 rounded-lg">
              <FileText className="w-10 h-10 text-gray-200" />
              <div className="text-sm text-gray-500">No work orders yet for this unit.</div>
              <button onClick={createWorkOrder} disabled={creatingWO} className="text-sm text-blue-600 hover:underline">Create first Recon Work Order →</button>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <table className="min-w-full text-sm">
                <thead style={{ backgroundColor: "#0D2137" }}>
                  <tr>{["WO #","Status","Tier","Est Cost","Approved","Submitted",""].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase">{h}</th>
                  ))}</tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {unitWorkplans.map(wp => (
                    <tr key={wp.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/ReconWorkOrderCanvas?id=${wp.id}`)}>
                      <td className="px-4 py-3 font-mono font-bold text-[#0D2137]">{wp.wo_number || "—"}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${wp.status==="Approved"?"bg-green-100 text-green-700":wp.status==="In Progress"?"bg-blue-100 text-blue-700":wp.status==="Rejected"?"bg-red-100 text-red-700":wp.status==="Pending Approval"?"bg-yellow-100 text-yellow-800":"bg-gray-100 text-gray-600"}`}>{wp.status||"Draft"}</span></td>
                      <td className="px-4 py-3 text-gray-600">{wp.tier||"—"}</td>
                      <td className="px-4 py-3 font-mono">{wp.est_total_cost?`$${Number(wp.est_total_cost).toLocaleString()}`:"—"}</td>
                      <td className="px-4 py-3 font-mono">{wp.approved_cost?`$${Number(wp.approved_cost).toLocaleString()}`:"—"}</td>
                      <td className="px-4 py-3 text-xs text-gray-400">{wp.submitted_date?new Date(wp.submitted_date).toLocaleDateString():"—"}</td>
                      <td className="px-4 py-3 text-right text-xs text-blue-600 font-medium">Open Canvas →</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4" style={{ display: (!isNew && activeTab !== "card") ? "none" : "" }}>
        {/* ─── Section 1: Unit Identity & Classification ─── */}
        <div className="rounded border border-gray-200 overflow-visible">
          <SectionHeader title={isPartsMisc2(form.equipment_category_id, form.equipment_type_id) ? "Item Identity & Classification" : "Unit Identity & Classification"} />
          <div className="bg-white p-4 flex flex-col lg:flex-row lg:gap-4">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FieldGroup label="Internal Unit ID">
              <FInput value={form.internal_unit_id} onChange={set("internal_unit_id")} placeholder="TR-001" />
            </FieldGroup>
            <FieldGroup label="Stock Number">
              <div className="w-full bg-gray-50 border-2 border-blue-200 rounded px-2.5 py-1.5 text-base font-bold text-blue-900 font-mono tracking-wider flex items-center gap-2 min-h-[36px]">
                {form.stock_number
                  ? <><span className="text-xs text-blue-400 font-normal font-sans mr-1">STK#</span>{form.stock_number}</>
                  : <span className="text-gray-400 text-xs font-normal font-sans">Auto-assigned on create</span>
                }
              </div>
            </FieldGroup>
            <FieldGroup label="Category / Type" span={2}>
              <div style={{ display: showManualClassify ? "block" : "none" }}>
                <EquipmentClassSelector
                  categories={categories}
                  types={equipTypes}
                  categoryId={form.equipment_category_id}
                  typeId={form.equipment_type_id}
                  onCategoryChange={handleCategoryChange}
                  onTypeChange={handleTypeChange}
                  disabled={readOnly}
                />
              </div>
              {!readOnly && (
                <div className="mt-1">
                  {autoClassified && (form.equipment_type_id || form.equipment_type_name) && !showManualClassify ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded-full px-2.5 py-0.5">
                        ✓ Classified: {equipTypes.find(t => t.id === form.equipment_type_id)?.name || form.equipment_type_name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowManualClassify(true)}
                        className="text-xs text-blue-500 hover:underline"
                      >
                        Change
                      </button>
                    </div>
                  ) : !showManualClassify ? (
                    <button
                      type="button"
                      onClick={() => setShowManualClassify(true)}
                      className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      Classify manually →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowManualClassify(false)}
                      className="text-xs text-gray-400 hover:text-gray-600 hover:underline mt-1 block"
                    >
                      ← Hide
                    </button>
                  )}
                </div>
              )}
            </FieldGroup>
            <FieldGroup label="Condition">
              <FSelect value={form.condition} onChange={set("condition")} options={CONDITIONS} />
            </FieldGroup>

            <FieldGroup label="Year">
              <FInput value={form.year} onChange={set("year")} placeholder="2021" type="number" />
            </FieldGroup>
            <MakeModelLookup
              make={form.make}
              model={form.model}
              onMakeChange={val => { set("make")(val); setAutoClassified(false); setShowManualClassify(false); }}
              onModelChange={val => { set("model")(val); }}
              onAutoClassify={handleAutoClassify}
              autoClassified={autoClassified}
            />
            <FieldGroup label="Variant / Trim">
              <FInput value={form.variant_trim} onChange={set("variant_trim")} placeholder="e.g. ROPS, Cab" />
            </FieldGroup>

            <FieldGroup label="Hours / Mileage">
              <FInput value={form.hours_mileage} onChange={set("hours_mileage")} placeholder="1,240 hrs" />
            </FieldGroup>
            <FieldGroup label="Fuel Type">
              <FSelect value={form.fuel_type} onChange={set("fuel_type")} options={FUEL_TYPES} />
            </FieldGroup>
            <FieldGroup label="Location / Lot / Bay">
              <FInput value={form.location_lot_bay} onChange={set("location_lot_bay")} placeholder="Lot A - Bay 3" />
            </FieldGroup>
            <FieldGroup label="Key Count">
              <FInput value={form.key_count} onChange={set("key_count")} placeholder="2" />
            </FieldGroup>
            </div>
            {/* QR Code panel — right side */}
            <div className="shrink-0 w-full lg:w-auto mt-4 lg:mt-0">
              <QRCodeDisplay
                unitId={isNew ? null : unitId}
                form={form}
                onQrGenerated={(updates) => setForm(f => ({ ...f, ...updates }))}
              />
            </div>
          </div>
        </div>

        {/* ─── Section 2: Source & Current Status ─── */}
        <div className="rounded border border-gray-200 overflow-hidden">
          <SectionHeader title="Source & Current Status" />
          <div className="bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FieldGroup label="Source Type">
              <FSelect value={form.source_type} onChange={set("source_type")} options={SOURCE_TYPES} />
            </FieldGroup>
            <FieldGroup label="Source Name">
              <FInput value={form.source_name} onChange={set("source_name")} placeholder="Customer / Auction name" />
            </FieldGroup>
            <FieldGroup label="Current Status">
              <FSelect value={form.current_status} onChange={set("current_status")} options={STATUSES} />
            </FieldGroup>
            <FieldGroup label="Days in Stock">
              <div className="w-full text-sm bg-gray-50 border border-gray-200 rounded px-2.5 py-1.5 text-gray-700 font-semibold">
                {daysInStock != null ? `${daysInStock} days` : "—"}
                <span className="text-gray-400 font-normal text-xs ml-1">(from acquisition date)</span>
              </div>
            </FieldGroup>
          </div>
        </div>

        {/* ─── Section 3: Acquisition & Cost Basis ─── */}
        <div className="rounded border border-gray-200 overflow-hidden">
          <SectionHeader title="Acquisition & Cost Basis" />
          <div className="bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FieldGroup label="Acquisition Date">
              <FInput value={form.acquisition_date} onChange={set("acquisition_date")} type="date" />
            </FieldGroup>
            <FieldGroup label="Purchase / Trade Value">
              <FCurrency value={form.purchase_trade_value} onChange={set("purchase_trade_value")} />
            </FieldGroup>
            <FieldGroup label="Est. Recon Budget">
              <FCurrency value={form.est_recon_budget} onChange={set("est_recon_budget")} />
            </FieldGroup>
            <FieldGroup label="Actual Recon Cost">
              <FCurrency value={form.actual_recon_cost} onChange={set("actual_recon_cost")} />
            </FieldGroup>

            <FieldGroup label="Transport Cost">
              <FCurrency value={form.transport_cost} onChange={set("transport_cost")} />
            </FieldGroup>
            <FieldGroup label="Other Costs">
              <FCurrency value={form.other_costs} onChange={set("other_costs")} />
            </FieldGroup>
            <FieldGroup label="Floorplan Lender">
              <FInput value={form.floorplan_lender} onChange={set("floorplan_lender")} placeholder="AFC / NextGear / None" />
            </FieldGroup>
            <FieldGroup label="Total Cost Basis (Auto)">
              <FCurrency value={totalCostBasis} onChange={() => {}} readOnly />
            </FieldGroup>
          </div>
        </div>

        {/* ─── Section 4: Pricing & Margin Target ─── */}
        {!isPartsMisc2(form.equipment_category_id, form.equipment_type_id) && (
          <div className="rounded border border-gray-200 overflow-hidden">
            <SectionHeader title="Pricing & Margin Target" />
            <div className="bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <FieldGroup label="Target List Price">
                <FCurrency value={form.target_list_price} onChange={set("target_list_price")} />
              </FieldGroup>
              <FieldGroup label="Min Acceptable Price">
                <FCurrency value={form.min_acceptable_price} onChange={set("min_acceptable_price")} />
              </FieldGroup>
              <FieldGroup label="Target Gross">
                <FInput value={form.target_gross} onChange={set("target_gross")} placeholder="e.g. $3,500" />
              </FieldGroup>
              <FieldGroup label="Finance Eligible">
                <FSelect value={form.finance_eligible} onChange={set("finance_eligible")} options={FINANCE_OPTIONS} />
              </FieldGroup>
            </div>
          </div>
        )}

        {/* ─── Section 5: Retail Readiness Tracking (hidden for Parts/Misc) ─── */}
        {!isPartsMisc2(form.equipment_category_id, form.equipment_type_id) && (
          <div className="rounded border border-gray-200 overflow-hidden">
            <SectionHeader title="Retail Readiness Tracking" />
            <div className="bg-white p-4">
              <div className="grid grid-cols-2 lg:grid-cols-8 gap-2 lg:gap-3">
                {MILESTONES.map(m => (
                  <div key={m.key} className={`border rounded p-3 flex flex-col items-center gap-2 cursor-pointer transition-colors ${form[m.key] ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
                    onClick={() => set(m.key)(!form[m.key])}>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${form[m.key] ? 'border-green-500 bg-green-500' : 'border-gray-300'}`}>
                      {form[m.key] && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                    </div>
                    <span className={`text-xs text-center leading-tight ${form[m.key] ? 'text-green-700 font-medium' : 'text-gray-600'}`}>{m.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${(MILESTONES.filter(m => form[m.key]).length / MILESTONES.length) * 100}%` }}
                />
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {MILESTONES.filter(m => form[m.key]).length} of {MILESTONES.length} milestones complete
              </div>
            </div>
          </div>
        )}

        {/* ─── Section 6: File & Document References ─── */}
        <div className="rounded border border-gray-200 overflow-hidden">
          <SectionHeader title="File & Document References" />
          <div className="bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FieldGroup label="Photo Folder / Link">
              <FInput value={form.photo_folder} onChange={set("photo_folder")} placeholder="Google Drive link or path" />
            </FieldGroup>
            <FieldGroup label="Service File">
              <FInput value={form.service_file} onChange={set("service_file")} placeholder="File reference or path" />
            </FieldGroup>
            <FieldGroup label="Title / MSO Location">
              <FInput value={form.title_mso_location} onChange={set("title_mso_location")} placeholder="Safe / Filing location" />
            </FieldGroup>
            <FieldGroup label="Inspection Report">
              <FInput value={form.inspection_report} onChange={set("inspection_report")} placeholder="File reference or link" />
            </FieldGroup>

            <FieldGroup label="Title Status">
              <FSelect value={form.title_status} onChange={set("title_status")} options={TITLE_STATUSES} />
            </FieldGroup>
            <FieldGroup label="Title State">
              <FInput value={form.title_state} onChange={set("title_state")} placeholder="AZ" />
            </FieldGroup>
            <FieldGroup label="Warranty Status">
              <FSelect value={form.warranty_status} onChange={set("warranty_status")} options={WARRANTY_STATUSES} />
            </FieldGroup>
            <FieldGroup label="Warranty Exp. Date">
              <FInput value={form.warranty_exp_date} onChange={set("warranty_exp_date")} type="date" />
            </FieldGroup>
          </div>
        </div>

        {/* ─── Section 7: Technical Profile (dynamic by type) ─── */}
        <TechnicalProfile
          equipmentTypeName={form.equipment_type_name || getTypeName(form.equipment_type_id)}
          hasCustomTemplate={getHasCustomTemplate(form.equipment_type_id)}
          serialData={form.serial_data}
          specData={form.spec_data}
          configData={form.config_data}
          onSerialChange={set("serial_data")}
          onSpecChange={set("spec_data")}
          onConfigChange={set("config_data")}
        />

        {/* ─── Inspection Quick Check (shown when type is selected or supabase type known) ─── */}
        {(form.equipment_type_id || form.equipment_type_name) && (
          <InspectionQuickCheck
            inspectionChecks={form.inspection_checks}
            inspectionNotes={form.inspection_notes}
            onChecksChange={set("inspection_checks")}
            onNotesChange={set("inspection_notes")}
            showAppliesNote={!getHasCustomTemplate(form.equipment_type_id)}
          />
        )}

        {/* ─── Section 7: Technical Profile anchor ─── */}
        <div ref={techProfileRef} />

        {/* ─── Section 8: General Notes ─── */}
        <div className="rounded border border-gray-200 overflow-hidden">
          <SectionHeader title="General Notes" />
          <div className="bg-white p-4">
            <FTextarea value={form.general_notes} onChange={readOnly ? () => {} : set("general_notes")} placeholder="Additional notes, observations, history..." rows={4} />
          </div>
        </div>

        {/* ─── Photo Gallery anchor ─── */}
        <div ref={photoGalleryRef} />

        {/* ─── Photo Gallery ─── */}
        <PhotoGallery
          unitCardId={isNew ? null : unitId}
          equipmentTypeName={getTypeName(form.equipment_type_id)}
          hasCustomTemplate={getHasCustomTemplate(form.equipment_type_id)}
          onPhotoCompletion={(complete) => setForm(f => ({ ...f, milestone_photos_complete: complete }))}
        />

        {/* ─── Activity Log ─── */}
        {!isNew && (
          <ActivityLog unitCardId={unitId} />
        )}

        {/* ─── Prepared By ─── */}
        {!readOnly && (
          <div className="rounded border border-gray-200 overflow-hidden">
            <SectionHeader title="Card Prepared By" />
            <div className="bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <FieldGroup label="Prepared By">
                <FInput value={form.prepared_by} onChange={set("prepared_by")} placeholder="Staff name" />
              </FieldGroup>
              <FieldGroup label="Prepared Date">
                <FInput value={form.prepared_date} onChange={set("prepared_date")} type="date" />
              </FieldGroup>
            </div>
          </div>
        )}

        {/* ─── Delete Zone ─── */}
        {!isNew && (userRole === "admin" || userRole === "owner" || userRole === "manager") && (
          <>
            <div className="border-t-2 border-gray-200 mt-8 pt-8">
              <button
                onClick={() => setShowDeleteModal(true)}
                className="flex items-center gap-2 text-sm hover:opacity-70 transition-opacity"
                style={{ color: "#EF4444" }}
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete this unit card</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Bottom save bar */}
      <div className="mt-6 pb-8 flex justify-end gap-3">
        <Link to={createPageUrl("Dashboard")} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded">
          Cancel
        </Link>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2 text-sm font-semibold text-white rounded transition-colors disabled:opacity-60"
          style={{ backgroundColor: saved ? '#16a34a' : '#C0392B' }}
        >
          {saved ? <><CheckCircle className="w-4 h-4" /> Saved!</> : saving ? "Saving..." : <><Save className="w-4 h-4" /> Save Unit Card</>}
        </button>
      </div>
    </div>
  );
}