import { useState, useEffect, useRef, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Camera, Keyboard, Flag, MapPin, Check, X, AlertTriangle, ChevronDown } from "lucide-react";

const AREAS = ["Main Lot", "Overflow", "Shop", "Storage Yard", "Customer Pickup", "Unknown"];

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

export default function LotWalkScanner({ session, units, onEnd, onSessionUpdate }) {
  const [elapsed, setElapsed] = useState(0);
  const [scanLog, setScanLog] = useState([]); // local list of scans this session
  const [scannerOpen, setScannerOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualInput, setManualInput] = useState("");
  const [actionCard, setActionCard] = useState(null); // { unit, scanEntry } — the quick-action popup
  const [dismissTimer, setDismissTimer] = useState(null);
  const [flagOpen, setFlagOpen] = useState(false);
  const [flagNote, setFlagNote] = useState("");
  const [locationOpen, setLocationOpen] = useState(false);
  const [newLocation, setNewLocation] = useState("");
  const [endConfirm, setEndConfirm] = useState(false);
  const [ending, setEnding] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [sessionData, setSessionData] = useState(session);

  // Camera refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);
  const jsQRRef = useRef(null);
  const processingRef = useRef(false);
  const scanLogRef = useRef([]);
  scanLogRef.current = scanLog;

  // Timer
  useEffect(() => {
    const start = new Date(session.start_time).getTime();
    const iv = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  // Load jsQR
  useEffect(() => {
    if (!jsQRRef.current) {
      import("jsqr").then(m => {
        jsQRRef.current = m.default;
      });
    }
  }, []);

  // Camera management
  const startCamera = useCallback(async () => {
    setCameraError(null);
    processingRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
        scanFrame();
      }
    } catch {
      setCameraError("Camera access denied.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setCameraActive(false);
  }, []);

  useEffect(() => {
    if (scannerOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [scannerOpen]);

  const scanFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !jsQRRef.current || processingRef.current) {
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
    if (code?.data) {
      processingRef.current = true;
      handleQrDetected(code.data);
      // Resume scanning after 1.5s
      setTimeout(() => { processingRef.current = false; }, 1500);
    }
    animFrameRef.current = requestAnimationFrame(scanFrame);
  }, []);

  // Re-run scanFrame loop when camera activates
  useEffect(() => {
    if (cameraActive) scanFrame();
  }, [cameraActive]);

  const handleQrDetected = async (raw) => {
    let qrId = null;
    try {
      const parsed = new URL(raw);
      const match = parsed.pathname.match(/^\/unit\/(TR-.+)$/);
      if (match) qrId = match[1];
    } catch {
      if (raw.match(/^TR-/)) qrId = raw;
    }
    await processQrId(qrId, raw);
  };

  const processQrId = async (qrId, rawValue) => {
    const now = new Date().toISOString();
    const matchedUnit = qrId ? units.find(u => u.qr_code_id === qrId) : null;

    // Check duplicate
    const prev = scanLogRef.current.find(s => s.unitId === matchedUnit?.id);
    if (prev) {
      setActionCard({
        unit: matchedUnit,
        scanEntry: { time: now, qrId, matched: true, duplicate: true, prevTime: prev.time },
        isDuplicate: true,
        prevTime: prev.time,
      });
      return;
    }

    const entry = {
      id: Date.now(),
      time: now,
      qrId: qrId || rawValue,
      unitId: matchedUnit?.id || null,
      matched: !!matchedUnit,
      unit: matchedUnit || null,
      flagged: false,
      locationUpdated: false,
      flagNote: "",
    };

    setScanLog(prev => [entry, ...prev]);

    // Log to ScanLog entity
    if (matchedUnit) {
      base44.entities.ScanLog.create({
        unit_card_id: matchedUnit.id,
        scanned_at: now,
        scan_type: "Lot Walk",
        scan_source: "Camera",
        notes: `Lot Walk Session: ${session.id} | Zone: ${session.area_zone}`,
      });
    }

    // Update session counts
    const updatedCounts = {
      total_scanned: (sessionData.total_scanned || 0) + 1,
      total_matched: (sessionData.total_matched || 0) + (matchedUnit ? 1 : 0),
      total_unknown: (sessionData.total_unknown || 0) + (!matchedUnit ? 1 : 0),
      scanned_unit_ids: [...(sessionData.scanned_unit_ids || []), ...(matchedUnit ? [matchedUnit.id] : [])],
    };
    const updated = { ...sessionData, ...updatedCounts };
    setSessionData(updated);
    onSessionUpdate(updated);
    base44.entities.LotWalkSession.update(session.id, updatedCounts);

    // Show action card
    setActionCard({ unit: matchedUnit, scanEntry: entry, isDuplicate: false });
    // Auto-dismiss after 3s
    const t = setTimeout(() => dismissAction(entry.id), 3000);
    setDismissTimer(t);
  };

  const dismissAction = (entryId) => {
    setActionCard(null);
    setFlagOpen(false);
    setLocationOpen(false);
    setFlagNote("");
    setNewLocation("");
    if (dismissTimer) clearTimeout(dismissTimer);
  };

  const handleFlag = async () => {
    if (!actionCard?.unit || !flagNote.trim()) return;
    const unit = actionCard.unit;
    const prefix = "[LOT WALK FLAG]";
    const existingNotes = unit.general_notes || "";
    const newNotes = existingNotes
      ? `${existingNotes}\n\n${prefix} ${new Date().toLocaleDateString()} — ${flagNote}`
      : `${prefix} ${new Date().toLocaleDateString()} — ${flagNote}`;
    await base44.entities.UnitCard.update(unit.id, { general_notes: newNotes });

    // Update scan log entry
    setScanLog(prev => prev.map(e =>
      e.id === actionCard.scanEntry.id ? { ...e, flagged: true, flagNote } : e
    ));

    // Update session
    const updatedFlagged = {
      total_flagged: (sessionData.total_flagged || 0) + 1,
      flagged_unit_ids: [...(sessionData.flagged_unit_ids || []), unit.id],
    };
    const updated = { ...sessionData, ...updatedFlagged };
    setSessionData(updated);
    onSessionUpdate(updated);
    base44.entities.LotWalkSession.update(session.id, updatedFlagged);

    setFlagOpen(false);
    setFlagNote("");
    dismissAction(actionCard.scanEntry.id);
  };

  const handleLocationUpdate = async () => {
    if (!actionCard?.unit || !newLocation.trim()) return;
    await base44.entities.UnitCard.update(actionCard.unit.id, { location_lot_bay: newLocation });

    setScanLog(prev => prev.map(e =>
      e.id === actionCard.scanEntry.id ? { ...e, locationUpdated: true } : e
    ));

    const updatedLoc = { total_location_updated: (sessionData.total_location_updated || 0) + 1 };
    const updated = { ...sessionData, ...updatedLoc };
    setSessionData(updated);
    onSessionUpdate(updated);
    base44.entities.LotWalkSession.update(session.id, updatedLoc);

    setLocationOpen(false);
    setNewLocation("");
    dismissAction(actionCard.scanEntry.id);
  };

  const handleManualEntry = async (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    const q = manualInput.trim().toUpperCase();
    const qrId = q.startsWith("TR-") ? q : null;
    const unit = units.find(u => u.qr_code_id === qrId || u.stock_number?.toUpperCase() === q);
    await processQrId(unit?.qr_code_id || null, q);
    setManualInput("");
    setManualOpen(false);
  };

  const handleEnd = async () => {
    setEnding(true);
    const endTime = new Date().toISOString();

    // Calculate missing: units in system for zone that weren't scanned
    const scannedIds = new Set(sessionData.scanned_unit_ids || []);
    let relevantUnits = units.filter(u => u.current_status !== "Sold" && u.current_status !== "Wholesale");
    if (sessionData.area_zone !== "All Areas") {
      relevantUnits = relevantUnits.filter(u => {
        const loc = (u.location_lot_bay || "").toLowerCase();
        const zone = sessionData.area_zone.toLowerCase();
        return loc.includes(zone.split(" ")[0]);
      });
    }
    const missingIds = relevantUnits.filter(u => !scannedIds.has(u.id)).map(u => u.id);

    const finalData = {
      end_time: endTime,
      status: "Completed",
      total_missing: missingIds.length,
      missing_unit_ids: missingIds,
    };

    await base44.entities.LotWalkSession.update(session.id, finalData);
    const finalSession = { ...sessionData, ...finalData };
    onEnd(finalSession);
  };

  const totalUnits = units.filter(u => u.current_status !== "Sold" && u.current_status !== "Wholesale").length;

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col" style={{ userSelect: "none" }}>
      {/* TOP BAR */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-gray-900 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-2">
            <span className="text-orange-400 text-sm font-bold">🚶 Lot Walk</span>
            <span className="text-gray-500 text-xs">|</span>
            <span className="text-gray-300 text-xs">
              Scanned: <span className="text-white font-bold">{sessionData.total_scanned || 0}</span>
              <span className="text-gray-500"> / {totalUnits}</span>
            </span>
          </div>
          <div className="text-gray-400 text-xs font-mono">{formatDuration(elapsed)}</div>
        </div>
        <div className="flex gap-3 mt-1.5 text-xs max-w-lg mx-auto">
          <span className="text-green-400">✓ {sessionData.total_matched || 0} matched</span>
          <span className="text-yellow-400">⚑ {sessionData.total_flagged || 0} flagged</span>
          <span className="text-red-400">? {sessionData.total_unknown || 0} unknown</span>
          <span className="text-gray-500 ml-auto">{session.area_zone}</span>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 pt-20 pb-28 px-4 max-w-lg mx-auto w-full">
        {/* Camera view */}
        {scannerOpen && (
          <div className="mb-4 rounded-2xl overflow-hidden bg-black relative" style={{ height: 300 }}>
            <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
            <canvas ref={canvasRef} className="hidden" />
            {/* Scanner overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-56 h-56 border-2 border-white/60 rounded-xl relative">
                <div className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-orange-400 rounded-tl-xl" />
                <div className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-orange-400 rounded-tr-xl" />
                <div className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-orange-400 rounded-bl-xl" />
                <div className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-orange-400 rounded-br-xl" />
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-orange-400/50 animate-pulse" />
              </div>
            </div>
            {cameraError && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                <div className="text-center px-4">
                  <AlertTriangle className="w-8 h-8 text-orange-400 mx-auto mb-2" />
                  <p className="text-white text-sm mb-3">{cameraError}</p>
                  <button onClick={startCamera} className="text-orange-400 text-sm underline">Retry</button>
                </div>
              </div>
            )}
            <button
              onClick={() => setScannerOpen(false)}
              className="absolute top-3 right-3 bg-black/50 rounded-full p-1.5"
            >
              <X className="w-4 h-4 text-white" />
            </button>
            <div className="absolute bottom-3 left-0 right-0 text-center">
              <span className="text-white/70 text-xs">Point at QR sticker — stays live between scans</span>
            </div>
          </div>
        )}

        {/* Manual Entry */}
        {manualOpen && (
          <form onSubmit={handleManualEntry} className="mb-4 bg-gray-800 rounded-2xl p-4">
            <label className="block text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider">Enter Stock # or QR ID</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualInput}
                onChange={e => setManualInput(e.target.value)}
                placeholder="e.g. TR-24-0147 or STK001"
                autoFocus
                className="flex-1 bg-gray-700 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-500"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-xl active:scale-95"
              >Go</button>
            </div>
            <button
              type="button"
              onClick={() => { setManualOpen(false); setManualInput(""); }}
              className="mt-2 text-xs text-gray-500 hover:text-gray-300"
            >Cancel</button>
          </form>
        )}

        {/* Action card — quick unit info popup */}
        {actionCard && (
          <div className={`mb-4 rounded-2xl p-4 border ${actionCard.isDuplicate ? "bg-yellow-900/40 border-yellow-600" : actionCard.unit ? "bg-green-900/40 border-green-600" : "bg-red-900/40 border-red-600"}`}>
            {actionCard.isDuplicate ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  <span className="text-yellow-300 font-semibold text-sm">Already scanned at {formatTime(actionCard.prevTime)}</span>
                </div>
                <p className="text-gray-300 text-xs">{actionCard.unit?.year} {actionCard.unit?.make} {actionCard.unit?.model}</p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => {
                      // Force re-scan
                      const entry = { id: Date.now(), time: new Date().toISOString(), qrId: actionCard.scanEntry.qrId, unitId: actionCard.unit?.id, matched: true, unit: actionCard.unit, flagged: false, locationUpdated: false };
                      setScanLog(prev => [entry, ...prev]);
                      dismissAction(null);
                    }}
                    className="flex-1 py-2 bg-yellow-600/40 border border-yellow-500 text-yellow-300 text-xs font-semibold rounded-xl"
                  >Scan Again</button>
                  <button onClick={() => dismissAction(null)} className="flex-1 py-2 bg-gray-700 text-gray-300 text-xs font-semibold rounded-xl">Skip</button>
                </div>
              </div>
            ) : actionCard.unit ? (
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Check className="w-5 h-5 text-green-400" />
                  <span className="text-green-300 font-semibold text-sm">Found: {actionCard.unit.year} {actionCard.unit.make} {actionCard.unit.model}</span>
                </div>
                <div className="text-xs text-gray-300 space-y-0.5 mb-3">
                  <div>Stock#: <span className="font-mono font-semibold text-white">{actionCard.unit.stock_number}</span> | Status: <span className="text-blue-300">{actionCard.unit.current_status}</span></div>
                  {actionCard.unit.location_lot_bay && <div>Location: {actionCard.unit.location_lot_bay}</div>}
                  {actionCard.unit.target_list_price && <div>List Price: ${parseFloat(actionCard.unit.target_list_price).toLocaleString()}</div>}
                </div>

                {/* Flag issue */}
                {flagOpen ? (
                  <div className="mb-3">
                    <div className="flex flex-wrap gap-1 mb-2">
                      {["Flat tire", "Key missing", "Needs wash", "Wrong location", "Damage noted", "Other"].map(n => (
                        <button
                          key={n}
                          onClick={() => setFlagNote(n)}
                          className={`px-2 py-1 rounded-lg text-xs border ${flagNote === n ? "bg-orange-500 border-orange-400 text-white" : "border-gray-600 text-gray-300 bg-gray-700"}`}
                        >{n}</button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={flagNote}
                      onChange={e => setFlagNote(e.target.value)}
                      placeholder="Custom note..."
                      className="w-full bg-gray-700 text-white text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-orange-500 mb-2"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleFlag} disabled={!flagNote.trim()} className="flex-1 py-2 bg-orange-600 text-white text-xs font-semibold rounded-xl disabled:opacity-40">Save Flag</button>
                      <button onClick={() => { setFlagOpen(false); setFlagNote(""); }} className="py-2 px-3 bg-gray-700 text-gray-300 text-xs rounded-xl">Cancel</button>
                    </div>
                  </div>
                ) : locationOpen ? (
                  <div className="mb-3">
                    <label className="block text-xs text-gray-400 mb-1">New location:</label>
                    <select
                      value={newLocation}
                      onChange={e => setNewLocation(e.target.value)}
                      className="w-full bg-gray-700 text-white text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 mb-2"
                    >
                      <option value="">Select area...</option>
                      {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                    <input
                      type="text"
                      value={newLocation}
                      onChange={e => setNewLocation(e.target.value)}
                      placeholder="e.g. Main Lot - Row 4"
                      className="w-full bg-gray-700 text-white text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 mb-2"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleLocationUpdate} disabled={!newLocation.trim()} className="flex-1 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl disabled:opacity-40">Update</button>
                      <button onClick={() => { setLocationOpen(false); setNewLocation(""); }} className="py-2 px-3 bg-gray-700 text-gray-300 text-xs rounded-xl">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => { setFlagOpen(true); if (dismissTimer) clearTimeout(dismissTimer); }} className="flex-1 py-2.5 bg-orange-600/30 border border-orange-500 text-orange-300 text-xs font-semibold rounded-xl flex items-center justify-center gap-1">
                      <Flag className="w-3.5 h-3.5" /> Flag Issue
                    </button>
                    <button onClick={() => { setLocationOpen(true); if (dismissTimer) clearTimeout(dismissTimer); }} className="flex-1 py-2.5 bg-blue-600/30 border border-blue-500 text-blue-300 text-xs font-semibold rounded-xl flex items-center justify-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> Location
                    </button>
                    <button onClick={() => dismissAction(actionCard.scanEntry.id)} className="flex-1 py-2.5 bg-gray-700 text-gray-300 text-xs font-semibold rounded-xl">Skip</button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  <span className="text-red-300 font-semibold text-sm">Unknown QR Code</span>
                </div>
                <p className="text-xs text-gray-400 font-mono mb-3">{actionCard.scanEntry?.qrId}</p>
                <button onClick={() => dismissAction(actionCard.scanEntry.id)} className="w-full py-2.5 bg-gray-700 text-gray-300 text-xs font-semibold rounded-xl">Dismiss</button>
              </div>
            )}
          </div>
        )}

        {/* Scan log */}
        <div className="space-y-1.5">
          {scanLog.length === 0 && (
            <div className="text-center py-12 text-gray-600">
              <div className="text-5xl mb-3">📋</div>
              <p className="text-sm">No scans yet.</p>
              <p className="text-xs mt-1">Tap "Scan Next Unit" to begin.</p>
            </div>
          )}
          {scanLog.map(entry => (
            <div key={entry.id} className={`flex items-start gap-3 px-3 py-2.5 rounded-xl text-xs ${entry.matched ? "bg-gray-800" : "bg-red-950/40"}`}>
              <div className={`mt-0.5 w-4 h-4 flex-shrink-0 rounded-full flex items-center justify-center ${entry.matched ? "bg-green-500" : "bg-yellow-500"}`}>
                {entry.matched
                  ? <Check className="w-2.5 h-2.5 text-white" />
                  : <AlertTriangle className="w-2.5 h-2.5 text-white" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-gray-500">{formatTime(entry.time)} — </span>
                <span className="font-mono text-gray-300 font-semibold">{entry.qrId}</span>
                {entry.unit && (
                  <span className="text-gray-400"> — {entry.unit.year} {entry.unit.make} {entry.unit.model}</span>
                )}
                {!entry.matched && <span className="text-yellow-500 ml-1">UNKNOWN QR</span>}
                {entry.flagged && <span className="ml-1 text-orange-400">⚑ flagged</span>}
                {entry.locationUpdated && <span className="ml-1 text-blue-400">📍 updated</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-gray-900 border-t border-gray-700 px-4 py-3">
        {endConfirm ? (
          <div className="max-w-lg mx-auto">
            <p className="text-white text-sm text-center mb-3 font-semibold">End this lot walk?</p>
            <div className="flex gap-3">
              <button
                onClick={handleEnd}
                disabled={ending}
                className="flex-1 py-3 rounded-2xl bg-red-600 text-white font-bold text-sm active:scale-95 disabled:opacity-60"
              >
                {ending ? "Finishing..." : "Yes, End Walk"}
              </button>
              <button
                onClick={() => setEndConfirm(false)}
                className="flex-1 py-3 rounded-2xl bg-gray-700 text-gray-200 font-semibold text-sm"
              >Continue Walking</button>
            </div>
          </div>
        ) : (
          <div className="flex gap-2 max-w-lg mx-auto">
            <button
              onClick={() => { setScannerOpen(s => !s); setManualOpen(false); }}
              className="flex-1 py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 active:scale-95 transition-transform"
              style={{ backgroundColor: scannerOpen ? '#374151' : '#C0392B', color: 'white' }}
            >
              <Camera className="w-5 h-5" />
              {scannerOpen ? "Close Camera" : "Scan Next Unit"}
            </button>
            <button
              onClick={() => { setManualOpen(m => !m); setScannerOpen(false); }}
              className="px-4 py-4 rounded-2xl bg-gray-700 text-gray-200 font-semibold text-sm flex items-center gap-1.5 active:scale-95"
            >
              <Keyboard className="w-4 h-4" /> Type
            </button>
            <button
              onClick={() => setEndConfirm(true)}
              className="px-4 py-4 rounded-2xl bg-gray-700 text-gray-200 font-semibold text-sm active:scale-95"
            >End</button>
          </div>
        )}
      </div>
    </div>
  );
}