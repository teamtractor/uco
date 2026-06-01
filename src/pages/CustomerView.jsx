import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, MapPin, Gauge, Fuel, Calendar, Tag, Star } from "lucide-react";

export default function CustomerView() {
  const params = new URLSearchParams(window.location.search);
  const unitId = params.get("id");
  const [unit, setUnit] = useState(null);
  const [classes, setClasses] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!unitId) return;
    Promise.all([
      base44.entities.UnitCard.filter({ id: unitId }),
      base44.entities.EquipmentClass.list(),
      base44.entities.UnitPhoto.filter({ unit_card_id: unitId }),
    ]).then(([units, cls, ph]) => {
      if (units.length > 0) setUnit(units[0]);
      setClasses(cls);
      setPhotos(ph);
      setLoading(false);
    });
  }, [unitId]);

  const className = classes.find(c => c.id === unit?.equipment_class_id)?.name || "";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!unit) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <p className="text-gray-500">Unit not found.</p>
      </div>
    );
  }

  const specs = [];
  if (unit.year) specs.push({ icon: Calendar, label: "Year", value: unit.year });
  if (unit.hours_mileage) specs.push({ icon: Gauge, label: "Hours / Mileage", value: unit.hours_mileage });
  if (unit.fuel_type) specs.push({ icon: Fuel, label: "Fuel", value: unit.fuel_type });
  if (unit.condition) specs.push({ icon: Star, label: "Condition", value: unit.condition });
  if (unit.location_lot_bay) specs.push({ icon: MapPin, label: "Location", value: unit.location_lot_bay });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div style={{ backgroundColor: '#0D2137' }} className="px-4 py-4 flex items-center gap-3">
        <div style={{ backgroundColor: '#C0392B' }} className="w-8 h-8 rounded flex items-center justify-center">
          <span className="text-white font-bold text-sm">TR</span>
        </div>
        <div>
          <span style={{ color: '#C0392B' }} className="font-bold text-base">TRACTOR RANCH</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Unit title */}
        <div className="mb-4">
          <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">{className}</div>
          <h1 className="text-2xl font-bold text-gray-900">
            {[unit.year, unit.make, unit.model].filter(Boolean).join(" ")}
          </h1>
          {unit.variant_trim && <p className="text-gray-500 text-sm mt-0.5">{unit.variant_trim}</p>}
          {unit.stock_number && (
            <div className="flex items-center gap-1.5 mt-2">
              <Tag className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-400 font-mono">Stock #{unit.stock_number}</span>
            </div>
          )}
        </div>

        {/* Photos */}
        {photos.length > 0 && (
          <div className="mb-6">
            <img
              src={photos[0].photo_url}
              alt="Unit"
              className="w-full h-64 object-cover rounded-xl mb-2 border border-gray-200"
            />
            {photos.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {photos.slice(1, 5).map((p, i) => (
                  <img
                    key={p.id}
                    src={p.photo_url}
                    alt={`Photo ${i + 2}`}
                    className="w-full h-16 object-cover rounded-lg border border-gray-200"
                  />
                ))}
              </div>
            )}
            {photos.length > 5 && (
              <p className="text-xs text-gray-400 mt-1 text-center">+{photos.length - 5} more photos</p>
            )}
          </div>
        )}

        {/* Key specs */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Key Details</h2>
          <div className="grid grid-cols-2 gap-3">
            {specs.map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-gray-400 shrink-0" />
                  <div>
                    <div className="text-xs text-gray-400">{s.label}</div>
                    <div className="text-sm font-medium text-gray-800">{s.value}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Price — only show if target_list_price is set */}
        {unit.target_list_price && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <div className="text-xs text-gray-400 mb-1">List Price</div>
            <div className="text-2xl font-bold text-gray-900">${parseFloat(unit.target_list_price).toLocaleString()}</div>
            {unit.finance_eligible === "Yes" && (
              <div className="text-xs text-green-600 mt-1 font-medium">✓ Financing Available</div>
            )}
          </div>
        )}

        {/* General notes — customer visible */}
        {unit.general_notes && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Notes</h2>
            <p className="text-sm text-gray-600 whitespace-pre-line">{unit.general_notes}</p>
          </div>
        )}

        {/* Warranty */}
        {unit.warranty_status && unit.warranty_status !== "None-As-Is" && unit.warranty_status !== "Expired" && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4 flex items-center gap-3">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <Star className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <div className="text-sm font-semibold text-green-800">{unit.warranty_status}</div>
              {unit.warranty_exp_date && (
                <div className="text-xs text-green-600">Expires: {unit.warranty_exp_date}</div>
              )}
            </div>
          </div>
        )}

        {/* Staff link back to full card */}
        <div className="mt-6 pt-4 border-t border-gray-100 text-center">
          <Link
            to={createPageUrl("UnitCard") + `?id=${unitId}`}
            className="text-xs text-gray-400 hover:text-gray-600 underline"
          >
            Staff: Open Full Unit Card
          </Link>
        </div>
      </div>
    </div>
  );
}