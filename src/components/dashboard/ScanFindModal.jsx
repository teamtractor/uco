import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { X, Camera, Keyboard, Wifi, Search, AlertCircle, CheckCircle } from "lucide-react";

export default function ScanFindModal({ onClose }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState("manual"); // manual | camera
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);
  const jsQRRef = useRef(null);

  // Load jsQR dynamically
  useEffect(() => {
    if (tab === "camera") {
      import("https://esm.sh/jsqr@1.4.0").then(m => {
        jsQRRef.current = m.default;
      }).catch(() => setCameraError("Could not load QR scanner library."));
    }
  }, [tab]);

  useEffect(() => {
    if (tab === "camera") {
      startCamera();
    }
    return () => stopCamera();
  }, [tab]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
        scanFrame();
      }
    } catch (err) {
      setCameraError("Camera access denied. Please allow camera permission and try again.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    setCameraActive(false);
  };

  const scanFrame = () => {
    if (!videoRef.current || !canvasRef.current || !jsQRRef.current) {
      animFrameRef.current = requestAnimationFrame(scanFrame);
      return;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video.readyState !== video.HAVE_ENOUGH_DATA) {
      animFrameRef.current = requestAnimationFrame(scanFrame);
      return;
    }
    canvas.height = video.videoHeight;
    canvas.width = video.videoWidth;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQRRef.current(imageData.data, imageData.width, imageData.height);
    if (code && code.data) {
      stopCamera();
      handleQrDetected(code.data);
      return;
    }
    animFrameRef.current = requestAnimationFrame(scanFrame);
  };

  const handleQrDetected = (url) => {
    // Extract the /unit/TR-xxx path from the URL
    try {
      const parsed = new URL(url);
      const match = parsed.pathname.match(/^\/unit\/(TR-.+)$/);
      if (match) {
        navigate(createPageUrl("UnitScan") + `?qr=${encodeURIComponent(match[1])}`);
        onClose();
      } else {
        setCameraError("This QR code is not a Tractor Ranch unit code.");
      }
    } catch {
      setCameraError("This QR code is not a Tractor Ranch unit code.");
    }
  };

  const handleManualSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchError(null);

    const q = query.trim().toUpperCase();
    // Try exact qr_code_id match, then stock_number match
    const qrMatch = q.startsWith("TR-") ? q : `TR-${q}`;

    let units = await base44.entities.UnitCard.filter({ qr_code_id: qrMatch });
    if (!units || units.length === 0) {
      units = await base44.entities.UnitCard.filter({ stock_number: q });
    }
    if (!units || units.length === 0) {
      units = await base44.entities.UnitCard.filter({ stock_number: query.trim() });
    }

    setSearching(false);

    if (!units || units.length === 0) {
      setSearchError(`No unit found matching "${query}"`);
      return;
    }

    navigate(createPageUrl("UnitCard") + `?id=${units[0].id}&from_scan=1`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">Scan / Find Unit</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-gray-100">
          {[
            { id: "manual", icon: Keyboard, label: "Manual Entry" },
            { id: "camera", icon: Camera, label: "Camera Scan" },
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); setSearchError(null); setCameraError(null); }}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  tab === t.id ? "border-blue-600 text-blue-600 bg-blue-50" : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="p-5">
          {/* Manual Entry */}
          {tab === "manual" && (
            <form onSubmit={handleManualSearch} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Stock Number or QR Code ID
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="e.g. TR-24-0147 or STK-2024-001"
                    autoFocus
                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {searchError && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                    <AlertCircle className="w-3.5 h-3.5" /> {searchError}
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={searching || !query.trim()}
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-50 transition-colors"
                style={{ backgroundColor: '#C0392B' }}
              >
                {searching ? "Searching..." : "Find Unit →"}
              </button>
            </form>
          )}

          {/* Camera Scan */}
          {tab === "camera" && (
            <div className="space-y-3">
              {cameraError ? (
                <div className="flex flex-col items-center gap-3 py-6">
                  <AlertCircle className="w-10 h-10 text-orange-400" />
                  <p className="text-sm text-gray-600 text-center">{cameraError}</p>
                  <button
                    onClick={() => { setCameraError(null); startCamera(); }}
                    className="text-sm text-blue-600 underline"
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative bg-black rounded-xl overflow-hidden" style={{ height: 280 }}>
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                    <canvas ref={canvasRef} className="hidden" />
                    {/* Scanner overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-48 h-48 border-2 border-white/80 rounded-xl relative">
                        <div className="absolute top-0 left-0 w-5 h-5 border-t-4 border-l-4 border-white rounded-tl-lg" />
                        <div className="absolute top-0 right-0 w-5 h-5 border-t-4 border-r-4 border-white rounded-tr-lg" />
                        <div className="absolute bottom-0 left-0 w-5 h-5 border-b-4 border-l-4 border-white rounded-bl-lg" />
                        <div className="absolute bottom-0 right-0 w-5 h-5 border-b-4 border-r-4 border-white rounded-br-lg" />
                      </div>
                    </div>
                    {!cameraActive && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                        <div className="text-white text-sm animate-pulse">Starting camera...</div>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 text-center">Point camera at the QR code sticker on the unit</p>
                </>
              )}
            </div>
          )}

          {/* NFC - Coming Soon */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3 opacity-50">
            <Wifi className="w-4 h-4 text-gray-400" />
            <div>
              <span className="text-sm text-gray-500 font-medium">NFC Tap</span>
              <span className="text-xs text-gray-400 ml-2">Coming soon</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}