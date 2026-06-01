import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle, Loader2, QrCode } from "lucide-react";

export default function AdminQRAssign() {
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [totalAssigned, setTotalAssigned] = useState(0);
  const [totalSkipped, setTotalSkipped] = useState(0);
  const [currentSkip, setCurrentSkip] = useState(0);
  const [log, setLog] = useState([]);
  const [error, setError] = useState(null);

  const runBatch = async (skip, assigned, skipped) => {
    const res = await base44.functions.invoke("assignMissingQrCodes", { skip });
    const data = res.data;
    const newAssigned = assigned + (data.assigned || 0);
    const newSkipped = skipped + (data.skipped || 0);
    setTotalAssigned(newAssigned);
    setTotalSkipped(newSkipped);
    setCurrentSkip(data.nextSkip || skip + 50);
    setLog(l => [...l, `Batch at ${skip}: assigned ${data.assigned}, skipped ${data.skipped}`]);

    if (data.done) {
      setDone(true);
      setRunning(false);
    } else {
      // Wait 2 seconds between batches to avoid rate limits
      await new Promise(r => setTimeout(r, 2000));
      await runBatch(data.nextSkip, newAssigned, newSkipped);
    }
  };

  const handleStart = async () => {
    setRunning(true);
    setDone(false);
    setError(null);
    setLog([]);
    setTotalAssigned(0);
    setTotalSkipped(0);
    setCurrentSkip(0);
    try {
      await runBatch(0, 0, 0);
    } catch (e) {
      setError(e.message || "Something went wrong. Try again.");
      setRunning(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-12 px-4">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-2">
          <QrCode className="w-6 h-6 text-[#0D2137]" />
          <h1 className="text-lg font-bold text-gray-900">Assign QR Codes to Existing Units</h1>
        </div>
        <p className="text-sm text-gray-500 mb-6">
          This will assign a <code className="bg-gray-100 px-1 rounded text-xs">TR-&lt;stock_number&gt;</code> QR code to every unit that doesn't have one yet. Units that already have a QR code will be skipped.
        </p>

        {!running && !done && (
          <button
            onClick={handleStart}
            className="w-full py-2.5 text-sm font-semibold text-white rounded transition-colors"
            style={{ backgroundColor: "#C0392B" }}
          >
            Start Assigning QR Codes
          </button>
        )}

        {running && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Running... processed up to record {currentSkip}. Do not close this page.</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-green-50 border border-green-200 rounded p-3 text-center">
                <div className="text-2xl font-bold text-green-700">{totalAssigned}</div>
                <div className="text-xs text-green-600">QR Codes Assigned</div>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded p-3 text-center">
                <div className="text-2xl font-bold text-gray-500">{totalSkipped}</div>
                <div className="text-xs text-gray-500">Skipped (already had QR)</div>
              </div>
            </div>
          </div>
        )}

        {done && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded px-4 py-3">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>All done!</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-green-50 border border-green-200 rounded p-3 text-center">
                <div className="text-2xl font-bold text-green-700">{totalAssigned}</div>
                <div className="text-xs text-green-600">QR Codes Assigned</div>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded p-3 text-center">
                <div className="text-2xl font-bold text-gray-500">{totalSkipped}</div>
                <div className="text-xs text-gray-500">Already Had QR</div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-4 py-3">
            {error}
            <button
              onClick={handleStart}
              className="ml-3 underline text-red-700 font-medium"
            >
              Retry from where it left off (skip={currentSkip})
            </button>
          </div>
        )}

        {log.length > 0 && (
          <div className="mt-4 bg-gray-50 border border-gray-200 rounded p-3 max-h-48 overflow-y-auto">
            {log.map((l, i) => <div key={i} className="text-xs text-gray-500 font-mono">{l}</div>)}
          </div>
        )}
      </div>
    </div>
  );
}