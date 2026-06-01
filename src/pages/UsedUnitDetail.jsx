import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getInventoryUnit, updateInventoryUnit } from "@/api/recon";
import { ArrowLeft, ArrowRight, Edit3, Save, X, AlertCircle, Loader2, Package, CheckCircle, ChevronLeft, ChevronRight, Plus, FileText, ExternalLink } from "lucide-react";

function PhotoItem({ url, index, stockNumber }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="shrink-0">
      <img
        src={url}
        alt={`Unit photo ${index + 1}`}
        className="h-40 w-56 object-cover rounded-lg border border-gray-200"
        onError={() => {
          console.log(`[Photo] STK#${stockNumber} photo[${index}] failed: ${url?.substring(0, 60)}`);
          setFailed(true);
        }}
      />
    </a>
  );
}

function PhotoCarousel({ photos, stockNumber }) {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: dir * 240, behavior: "smooth" });
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); scroll(1); }
    if (e.key === "ArrowLeft")  { e.preventDefault(); scroll(-1); }
  };

  if (!photos || photos.length === 0) return (
    <div className="flex items-center justify-center h-32 bg-gray-100 rounded-lg border border-gray-200 gap-2 text-gray-400">
      <Package className="w-6 h-6" />
      <span className="text-sm">No photos available</span>
    </div>
  );

  return (
    <div className="relative">
      {photos.length > 2 && (
        <button
          onClick={() => scroll(-1)}
          aria-label="Scroll photos left"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 border border-gray-200 rounded-full shadow p-1 hover:bg-white -ml-3"
        >
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        </button>
      )}
      <div
        ref={scrollRef}
        role="region"
        aria-label={`Unit photos — ${photos.length} image${photos.length !== 1 ? "s" : ""}`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="flex gap-3 overflow-x-auto pb-1 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-1 rounded-lg scroll-smooth"
      >
        {photos.map((url, i) => (
          <PhotoItem key={`${url}-${i}`} url={url} index={i} stockNumber={stockNumber} />
        ))}
      </div>
      {photos.length > 2 && (
        <button
          onClick={() => scroll(1)}
          aria-label="Scroll photos right"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 border border-gray-200 rounded-full shadow p-1 hover:bg-white -mr-3"
        >
          <ChevronRight className="w-4 h-4 text-gray-600" />
        </button>
      )}
    </div>
  );
}
import TechnicalProfileSection from "@/components/unitdetail/TechnicalProfileSection";

const EDITABLE_FIELDS = [
  { key: "current_status",  label: "Status" },
  { key: "sub_status",      label: "Sub-Status" },
  { key: "location_lot_bay", label: "Location / Bay / Position" },
  { key: "current_hours",   label: "Current Hours" },
  { key: "condition",       label: "Overall Condition" },
  { key: "est_recon_budget", label: "Est. Recon Budget" },
  { key: "general_notes",   label: "Notes" },
];

function DetailRow({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-0.5 sm:gap-4 py-2 border-b border-gray-100 last:border-0">
      <div className="text-xs text-gray-500 uppercase tracking-wide sm:w-48 shrink-0">{label}</div>
      <div className="text-sm text-gray-800 font-medium">{String(value)}</div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">{title}</h3>
      </div>
      <div className="px-4 py-2">{children}</div>
    </div>
  );
}

function EditField({ label, fieldKey, value, onChange }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500 uppercase tracking-wide">{label}</label>
      <input
        type="text"
        value={value || ""}
        onChange={e => onChange(fieldKey, e.target.value)}
        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
      />
    </div>
  );
}

export default function UsedUnitDetail() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const unitId = params.get("id");

  const [unit, setUnit]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const [editing, setEditing] = useState(false);
  const [editFields, setEditFields] = useState({});
  const [specData, setSpecData] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [activeTab, setActiveTab] = useState("details");
  const [workplans, setWorkplans] = useState([]);
  const [loadingWOs, setLoadingWOs] = useState(false);
  const [creatingWO, setCreatingWO] = useState(false);

  const loadWorkOrders = async (unitCardId) => {
    if (!unitCardId) return;
    setLoadingWOs(true);
    try {
      const wps = await base44.entities.Workplan.filter({ unit_card_id: unitCardId });
      setWorkplans(wps || []);
    } catch (e) { /* non-blocking */ }
    finally { setLoadingWOs(false); }
  };

  const createNewWorkOrder = async () => {
    if (!unit?.unit_card_id) return;
    setCreatingWO(true);
    try {
      const user = await base44.auth.me().catch(() => null);
      const count = await base44.entities.Workplan.list().then(r => r.length).catch(() => 0);
      const wp = await base44.entities.Workplan.create({
        unit_card_id: unit.unit_card_id,
        status: "Draft",
        tier: "Standard",
        line_items: [],
        wo_number: `WO-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`,
        submitted_by: user?.email,
      });
      navigate(`/ReconWorkOrderCanvas/${wp.id}`);
    } catch (e) {
      alert("Failed to create work order: " + e.message);
    } finally {
      setCreatingWO(false);
    }
  };

  useEffect(() => {
    if (!unitId) { setError("No unit ID provided."); setLoading(false); return; }
    loadUnit();
  }, [unitId]);

  useEffect(() => {
    if (activeTab === "workorders" && unit?.unit_card_id) {
      loadWorkOrders(unit.unit_card_id);
    }
  }, [activeTab, unit?.unit_card_id]);

  async function loadUnit() {
    setLoading(true);
    setError(null);
    try {
      const u = await getInventoryUnit(unitId);
      if (!u) { setError("Unit not found."); return; }
      setUnit(u);
      const init = {};
      EDITABLE_FIELDS.forEach(({ key }) => { init[key] = u?.[key] ?? ""; });
      setEditFields(init);
      setSpecData(u?.spec_data || {});
    } catch (e) {
      setError(e.message || "Failed to load unit.");
    } finally {
      setLoading(false);
    }
  }

  const handleFieldChange = (key, val) => setEditFields(prev => ({ ...prev, [key]: val }));

  const handleSpecChange = (key, val) => setSpecData(prev => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = {};
      EDITABLE_FIELDS.forEach(({ key }) => {
        if (editFields[key] !== undefined) payload[key] = editFields[key];
      });
      payload.spec_data = specData;
      await updateInventoryUnit(unitId, payload);
      await loadUnit();
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setError(e.message || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-24 gap-3 text-gray-400">
      <Loader2 className="w-6 h-6 animate-spin" />
      <span className="text-sm">Loading unit...</span>
    </div>
  );

  if (error && !unit) return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <button onClick={() => navigate("/UsedInventory")} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Inventory
      </button>
      <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span className="text-sm">{error}</span>
      </div>
    </div>
  );

  const title = [unit?.year, unit?.make, unit?.model].filter(Boolean).join(" ") || "Unknown Unit";
  const photos = unit?.photo_urls || [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <button onClick={() => navigate("/UsedInventory")} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-2">
            <ArrowLeft className="w-4 h-4" /> Inventory Units
          </button>
          <h1 className="text-xl font-bold text-gray-900">{title}</h1>
          {unit?.stock_number && (
            <div className="text-sm text-gray-500 font-mono mt-0.5">Stock # {unit.stock_number}</div>
          )}
          <div className="text-xs text-gray-400 mt-0.5">Source: Supabase public.inventory_units</div>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="flex items-center gap-1 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              <CheckCircle className="w-4 h-4" /> Saved
            </span>
          )}
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-blue-900"
            >
              <Edit3 className="w-4 h-4" /> Edit Unit
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setEditing(false); setError(null); }}
                className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50"
              >
                <X className="w-4 h-4" /> Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {editing && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
          <strong>Edit Mode:</strong> Operational fields only. Identity fields (Stock #, Make, Model, Serial) are managed in Airtable.
        </div>
      )}

      {/* Tab pills */}
      <div className="flex gap-1 border-b border-gray-200">
        {[{ key: "details", label: "Unit Details" }, { key: "workorders", label: "Recon Work Orders" }].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key ? "border-[#0D2137] text-[#0D2137]" : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Photos */}
      <PhotoCarousel photos={photos} stockNumber={unit?.stock_number} />

      {/* Work Orders Tab */}
      {activeTab === "workorders" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              {unit?.unit_card_id
                ? `${workplans.length} work order(s) for this unit`
                : <span className="text-orange-600">No linked UnitCard — work orders require a Base44 unit card link.</span>}
            </div>
            {unit?.unit_card_id && (
              <button
                onClick={createNewWorkOrder}
                disabled={creatingWO}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#C0392B] text-white text-sm font-semibold rounded-lg hover:bg-red-700 disabled:opacity-60"
              >
                {creatingWO ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {creatingWO ? "Creating..." : "+ New Recon Work Order"}
              </button>
            )}
          </div>
          {loadingWOs ? (
            <div className="flex items-center gap-2 py-6 text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Loading work orders...</span>
            </div>
          ) : workplans.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center gap-2">
              <FileText className="w-10 h-10 text-gray-200" />
              <div className="text-sm text-gray-500">No work orders yet.</div>
              {unit?.unit_card_id && (
                <button onClick={createNewWorkOrder} disabled={creatingWO}
                  className="text-sm text-blue-600 hover:underline">
                  Create the first Recon Work Order →
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <table className="min-w-full text-sm">
                <thead style={{ backgroundColor: "#0D2137" }}>
                  <tr>
                    {["WO #", "Status", "Est Cost", "Created", ""].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {workplans.map(wp => (
                    <tr key={wp.id} className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => navigate(`/ReconWorkOrderCanvas/${wp.id}`)}>
                      <td className="px-4 py-3 font-mono font-bold text-[#0D2137]">{wp.wo_number || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          wp.status === "Approved" ? "bg-green-100 text-green-700" :
                          wp.status === "In Progress" ? "bg-blue-100 text-blue-700" :
                          wp.status === "Complete" ? "bg-indigo-100 text-indigo-700" :
                          wp.status === "Rejected" ? "bg-red-100 text-red-700" :
                          "bg-gray-100 text-gray-600"
                        }`}>{wp.status || "Draft"}</span>
                      </td>
                      <td className="px-4 py-3 font-mono">{wp.est_total_cost ? `$${Number(wp.est_total_cost).toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{wp.created_date ? new Date(wp.created_date).toLocaleDateString() : "—"}</td>
                      <td className="px-4 py-3 text-right text-xs text-blue-600 font-medium flex items-center gap-1 justify-end">
                        <ExternalLink className="w-3 h-3" /> Open Canvas
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "details" && (
        !editing ? (
        // READ MODE
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Section title="Identification">
            <DetailRow label="Stock #"           value={unit?.stock_number} />
            <DetailRow label="Make"              value={unit?.make} />
            <DetailRow label="Model"             value={unit?.model} />
            <DetailRow label="Year"              value={unit?.year} />
            <DetailRow label="Serial / PIN / VIN" value={unit?.serial_pin_vin} />
            <DetailRow label="Product Type"      value={unit?.equipment_type_name} />
            <DetailRow label="Product Category"  value={unit?.equipment_family} />
          </Section>

          <Section title="Status & Location">
            <DetailRow label="Status"             value={unit?.current_status} />
            <DetailRow label="Sub-Status"         value={unit?.sub_status} />
            <DetailRow label="Location"           value={unit?.location_lot_bay} />
            <DetailRow label="Airtable Sync"      value={unit?.airtable_sync_status} />
          </Section>

          <Section title="Condition">
            <DetailRow label="Overall Condition"  value={unit?.condition} />
            <DetailRow label="Current Hours"      value={unit?.current_hours} />
          </Section>

          <Section title="Acquisition">
            <DetailRow label="Source Type"        value={unit?.source_type} />
            <DetailRow label="Source Name"        value={unit?.source_name} />
            <DetailRow label="Acquisition Date"   value={unit?.acquisition_date} />
            <DetailRow label="Purchase Cost"      value={unit?.purchase_trade_value ? `$${Number(unit.purchase_trade_value).toLocaleString()}` : null} />
            <DetailRow label="Transport Cost"     value={unit?.transport_cost ? `$${Number(unit.transport_cost).toLocaleString()}` : null} />
          </Section>

          <Section title="Recon">
            <DetailRow label="Est. Recon Budget"  value={unit?.est_recon_budget ? `$${Number(unit.est_recon_budget).toLocaleString()}` : null} />
            <DetailRow label="Target List Price"  value={unit?.target_list_price ? `$${Number(unit.target_list_price).toLocaleString()}` : null} />
          </Section>

          {unit?.general_notes && (
            <Section title="Notes">
              <p className="text-sm text-gray-700 whitespace-pre-wrap py-2">{unit.general_notes}</p>
            </Section>
          )}
          <div className="md:col-span-2">
            <TechnicalProfileSection
              unit={unit}
              editing={false}
              specData={unit?.spec_data || {}}
              onSpecDataChange={() => {}}
            />
          </div>
        </div>
        ) : (
        // EDIT MODE
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {EDITABLE_FIELDS.map(({ key, label }) => (
              <EditField key={key} label={label} fieldKey={key} value={editFields[key]} onChange={handleFieldChange} />
            ))}
          </div>
          <TechnicalProfileSection
            unit={unit}
            editing={true}
            specData={specData}
            onSpecDataChange={handleSpecChange}
          />
        </div>
        )
      )}
    </div>
  );
}