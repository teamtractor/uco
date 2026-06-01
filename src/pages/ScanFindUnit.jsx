import { useState, useEffect } from "react";
import { Search, Camera } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ScanFindModal from "../components/dashboard/ScanFindModal";

export default function ScanFindUnit() {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showScanModal, setShowScanModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUnits = async () => {
      try {
        const unitData = await base44.entities.UnitCard.list();
        setUnits(unitData);
      } catch (e) {
        console.error("Error loading units:", e);
      }
      setLoading(false);
    };
    loadUnits();
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const lowerQuery = query.toLowerCase();
    const filtered = units.filter(u => 
      (u.stock_number?.toLowerCase().includes(lowerQuery)) ||
      (u.make?.toLowerCase().includes(lowerQuery)) ||
      (u.model?.toLowerCase().includes(lowerQuery)) ||
      (u.internal_unit_id?.toLowerCase().includes(lowerQuery))
    ).slice(0, 10);

    setResults(filtered);
  };

  const handleSelectUnit = (unit) => {
    navigate(createPageUrl("UnitCard") + `?id=${unit.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[#1E293B] mb-2">Scan / Find Unit</h1>
        <p className="text-sm text-[#64748B]">Scan a QR code or search by stock number to jump directly to a unit card.</p>
      </div>

      <div className="space-y-6">
        {/* Search Section */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
          <label className="block text-xs uppercase font-semibold text-[#64748B] mb-3">Search Units</label>
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Enter stock number, make, model, or serial..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E2E8F0] rounded-md text-sm text-[#1E293B] placeholder-[#94A3B8] focus:outline-none focus:border-[#0D2137] focus:ring-1 focus:ring-[#0D2137] transition-colors"
            />
          </div>

          {/* Results */}
          {searchQuery && (
            <div className="mt-4">
              {loading ? (
                <div className="text-sm text-[#64748B]">Loading...</div>
              ) : results.length > 0 ? (
                <div className="space-y-2">
                  {results.map(unit => (
                    <button
                      key={unit.id}
                      onClick={() => handleSelectUnit(unit)}
                      className="w-full text-left p-3 rounded-md bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#0D2137] transition-colors"
                    >
                      <div className="font-semibold text-[#1E293B] text-sm">{unit.stock_number || unit.internal_unit_id}</div>
                      <div className="text-xs text-[#64748B] mt-0.5">
                        {unit.year} {unit.make} {unit.model} {unit.hours_mileage && `• ${unit.hours_mileage}`}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-[#94A3B8]">No units found</div>
              )}
            </div>
          )}
        </div>

        {/* QR Scan Section */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
          <label className="block text-xs uppercase font-semibold text-[#64748B] mb-3">Scan QR Code</label>
          <button 
            onClick={() => setShowScanModal(true)}
            className="w-full h-32 border-2 border-dashed border-[#E2E8F0] rounded-md flex items-center justify-center gap-3 hover:bg-[#F8FAFC] transition-colors"
          >
            <Camera className="w-6 h-6 text-[#94A3B8]" />
            <span className="text-sm text-[#64748B]">Open Camera to Scan QR Code</span>
          </button>
          <p className="text-xs text-[#94A3B8] mt-3">Point your device's camera at a unit's QR code sticker to scan it directly.</p>
        </div>
      </div>

      {showScanModal && (
        <ScanFindModal onClose={() => setShowScanModal(false)} />
      )}
    </div>
  );
}