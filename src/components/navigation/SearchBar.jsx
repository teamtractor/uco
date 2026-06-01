import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Search, QrCode, X } from "lucide-react";
import ScanFindModal from "../dashboard/ScanFindModal";

export default function SearchBar({ onMobileOpen }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }

    const search = async () => {
      setLoading(true);
      const units = await base44.entities.UnitCard.list();
      const q = query.toLowerCase();
      const matches = units.filter(u =>
        (u.stock_number && u.stock_number.toLowerCase().includes(q)) ||
        (u.make && u.make.toLowerCase().includes(q)) ||
        (u.model && u.model.toLowerCase().includes(q)) ||
        (u.serial_data?.vin && u.serial_data.vin.toLowerCase().includes(q)) ||
        (u.serial_data?.primary_serial && u.serial_data.primary_serial.toLowerCase().includes(q))
      ).slice(0, 5);
      setResults(matches);
      setShowResults(matches.length > 0);
      setLoading(false);
    };

    const timer = setTimeout(search, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectResult = (unit) => {
    navigate(createPageUrl("UnitCard") + `?id=${unit.id}`);
    setQuery("");
    setShowResults(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && query.trim()) {
      const stockNum = query.trim();
      navigate(createPageUrl("UnitCard") + `?stock=${stockNum}`);
      setQuery("");
      setShowResults(false);
    } else if (e.key === "Escape") {
      setShowResults(false);
    }
  };

  const handleOpenCamera = () => {
    setShowCamera(true);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative flex-1 mx-4 max-w-xl" ref={searchRef}>
      <div className="flex items-center gap-2 px-3 py-2 rounded border border-gray-600 bg-[#1B3A5C]">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by stock#, make, model, serial..."
          className="flex-1 bg-transparent text-white placeholder-gray-400 focus:outline-none text-sm"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query && setShowResults(true)}
        />
        {query && (
          <button onClick={() => { setQuery(""); setShowResults(false); }} className="text-gray-400 hover:text-white p-1">
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          onClick={handleOpenCamera}
          className="text-gray-400 hover:text-white p-1"
          title="Scan QR code"
        >
          <QrCode className="w-4 h-4" />
        </button>
      </div>

      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded shadow-lg border border-gray-200 z-50 max-h-60 overflow-y-auto">
          {loading ? (
            <div className="px-3 py-2 text-sm text-gray-500">Searching...</div>
          ) : results.length === 0 ? (
            <div className="px-3 py-2 text-sm text-gray-500">No units found</div>
          ) : (
            results.map(unit => (
              <button
                key={unit.id}
                onClick={() => handleSelectResult(unit)}
                className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
              >
                <div className="text-sm font-semibold text-blue-900">{unit.stock_number}</div>
                <div className="text-xs text-gray-600">{unit.year} {unit.make} {unit.model}</div>
              </button>
            ))
          )}
        </div>
      )}

      {showCamera && (
        <ScanFindModal onClose={() => setShowCamera(false)} />
      )}
    </div>
  );
}