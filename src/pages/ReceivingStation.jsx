import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { X, Printer, Camera, Clipboard, CheckCircle } from "lucide-react";

export default function ReceivingStation() {
  const navigate = useNavigate();
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [unitData, photoData] = await Promise.all([
      base44.entities.UnitCard.filter({ current_status: "Received" }),
      base44.entities.UnitPhoto.list(),
    ]);
    setUnits(unitData);
    setPhotos(photoData);
    setLoading(false);
  };

  const photoCountMap = useMemo(() => {
    const map = {};
    photos.forEach(p => {
      if (!map[p.unit_card_id]) map[p.unit_card_id] = 0;
      map[p.unit_card_id]++;
    });
    return map;
  }, [photos]);

  const pendingUnits = useMemo(() => {
    return units.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
  }, [units]);

  const todayCount = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return units.filter(u => u.created_date?.startsWith(today)).length;
  }, [units]);

  const handleNewUnit = () => {
    navigate(createPageUrl("UnitCard") + "?mode=new");
  };

  const handlePrintQR = (unitId) => {
    base44.entities.UnitCard.filter({ id: unitId }).then(([unit]) => {
      if (unit) {
        // Trigger print modal via QRCodeDisplay
        navigate(createPageUrl("UnitCard") + `?id=${unitId}`);
      }
    });
  };

  const handleOpenPhotos = (unitId) => {
    navigate(createPageUrl("UnitCard") + `?id=${unitId}&scrollTo=photos`);
  };

  const handleOpenInspection = (unitId) => {
    navigate(createPageUrl("UnitCard") + `?id=${unitId}&scanMode=Inspection`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Loading receiving station...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-6">
      <div className="max-w-screen-lg mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Receiving Station</h1>
            <p className="text-sm text-gray-600 mt-1">Today's arrivals: {todayCount} units received</p>
          </div>
          <button
            onClick={() => navigate(createPageUrl("Dashboard"))}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* New unit button */}
        <button
          onClick={handleNewUnit}
          className="mb-6 px-4 py-2 text-sm font-semibold text-white rounded transition-colors"
          style={{ backgroundColor: '#C0392B' }}
        >
          + Receive New Unit
        </button>

        {/* Pending receiving list */}
        {pendingUnits.length === 0 ? (
          <div className="bg-white rounded border border-gray-200 p-8 text-center">
            <div className="text-gray-500 text-sm">No units pending in Received status</div>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingUnits.map(unit => {
              const photoCount = photoCountMap[unit.id] || 0;
              const year = unit.year || '';
              const make = unit.make || '';
              const model = unit.model || '';
              const desc = `${year} ${make} ${model}`.trim();

              return (
                <div
                  key={unit.id}
                  className="bg-white rounded border border-gray-200 p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="font-mono font-bold text-blue-900 text-base">
                          {unit.qr_code_id || "—"}
                        </div>
                        <div className="text-sm text-gray-700">{desc}</div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-600">
                        <span>Status: {unit.current_status}</span>
                        <span className="flex items-center gap-1">
                          QR: {unit.qr_sticker_printed ? (
                            <><CheckCircle className="w-3 h-3 text-green-600" /> Printed</>
                          ) : (
                            <span className="text-orange-600">⚠ Not Printed</span>
                          )}
                        </span>
                        <span>Photos: {photoCount}/20</span>
                        <span>Inspection: {unit.milestone_inspection_complete ? <><CheckCircle className="w-3 h-3 text-green-600" /> Complete</> : "Not Started"}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!unit.qr_sticker_printed && (
                        <button
                          onClick={() => handlePrintQR(unit.id)}
                          className="px-3 py-2 text-xs font-medium text-white rounded transition-colors flex items-center gap-1"
                          style={{ backgroundColor: '#C0392B' }}
                        >
                          <Printer className="w-3 h-3" /> Print QR
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenPhotos(unit.id)}
                        className="px-3 py-2 text-xs font-medium text-gray-700 border border-gray-300 rounded hover:bg-gray-50 transition-colors flex items-center gap-1"
                      >
                        <Camera className="w-3 h-3" /> Photos
                      </button>
                      <button
                        onClick={() => handleOpenInspection(unit.id)}
                        className="px-3 py-2 text-xs font-medium text-gray-700 border border-gray-300 rounded hover:bg-gray-50 transition-colors flex items-center gap-1"
                      >
                        <Clipboard className="w-3 h-3" /> Inspect
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}