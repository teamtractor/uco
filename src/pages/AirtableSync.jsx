import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import {
  RefreshCw, Download, Upload, RotateCcw, CheckCircle2,
  AlertCircle, Clock, Link2, Database, Loader2, ChevronDown, ChevronRight
} from "lucide-react";

function StatCard({ label, value, color = "text-gray-800", icon: IconComp }) {
  const Icon = IconComp;
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-4">
      <div className="p-2 rounded-lg bg-gray-100">
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div>
        <div className={`text-2xl font-bold ${color}`}>{value ?? "—"}</div>
        <div className="text-xs text-gray-500 mt-0.5">{label}</div>
      </div>
    </div>
  );
}

function ActionResult({ result }) {
  // Hook must be called unconditionally — before any early return
  const [showErrors, setShowErrors] = useState(false);

  if (!result) return null;

  const isError = result.error;
  return (
    <div className="space-y-2">
      <div className={`flex items-start gap-2 px-4 py-3 rounded-lg border text-sm ${
        isError ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700"
      }`}>
        {isError ? <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> : <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />}
        <div className="flex-1">
          {isError ? (
            <span>Error: {result.error}</span>
          ) : result.created !== undefined ? (
            <span>
              Import complete — <strong>{result.created}</strong> created, <strong>{result.updated}</strong> updated,{" "}
              <strong>{result.duplicates}</strong> duplicates linked, <strong>{result.skipped}</strong> skipped,{" "}
              <strong>{result.errorCount}</strong> errors (of {result.total} Airtable records scanned)
            </span>
          ) : (
            <span>Done — {result.synced} synced, {result.errors} errors (of {result.total} total)</span>
          )}
          {result.storage && (
            <div className="text-xs mt-1 text-green-600">📦 Stored in: {result.storage}</div>
          )}
        </div>
      </div>

      {result.errors?.length > 0 && (
        <div className="border border-red-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setShowErrors(v => !v)}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-red-50 text-sm text-red-700 font-medium hover:bg-red-100"
          >
            <span>{result.errors.length} record{result.errors.length !== 1 ? "s" : ""} could not be imported</span>
            {showErrors ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          {showErrors && (
            <div className="divide-y divide-red-100 max-h-64 overflow-y-auto">
              {result.errors.map((e, i) => (
                <div key={i} className="px-4 py-2.5">
                  <div className="text-xs font-semibold text-gray-800">{e.label || e.atRecordId}</div>
                  <div className="text-xs text-gray-500">STK# {e.stockNo} · SN: {e.serial}</div>
                  <div className="text-xs text-red-600 mt-0.5">{e.reason}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ConflictCard({ record, onResolve, resolving }) {
  const [expanded, setExpanded] = useState(false);
  const label = [record.stock_number, record.make, record.model].filter(Boolean).join(" · ");

  return (
    <div className="border border-yellow-300 bg-yellow-50 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-yellow-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-yellow-600 shrink-0" />
          <span className="text-sm font-medium text-yellow-900">{label || record.id}</span>
        </div>
        {expanded ? <ChevronDown className="w-4 h-4 text-yellow-600" /> : <ChevronRight className="w-4 h-4 text-yellow-600" />}
      </button>
      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-yellow-200">
          <p className="text-xs text-yellow-800 mt-3">
            <strong>Conflict:</strong> {record.airtable_sync_error || "Both Airtable and U-Command have changes since last sync."}
          </p>
          <div className="flex gap-2 flex-wrap">
            <button
              disabled={resolving}
              onClick={() => onResolve(record.id, "ucommand")}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0D2137] text-white rounded-lg hover:bg-blue-900 disabled:opacity-60"
            >
              {resolving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Database className="w-3 h-3" />}
              Keep U-Command → Push to Airtable
            </button>
            <button
              disabled={resolving}
              onClick={() => onResolve(record.id, "airtable")}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-yellow-400 text-yellow-800 rounded-lg hover:bg-yellow-100 disabled:opacity-60"
            >
              {resolving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
              Keep Airtable → Overwrite U-Command
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ErrorRow({ record }) {
  const label = [record.stock_number, record.make, record.model].filter(Boolean).join(" · ");
  return (
    <div className="flex items-start gap-3 px-4 py-3 border-b border-gray-100 last:border-0">
      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-gray-800">{label || record.id}</div>
        <div className="text-xs text-red-600 mt-0.5 break-words">{record.airtable_sync_error || "Unknown error"}</div>
      </div>
    </div>
  );
}

export default function AirtableSync() {
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [running, setRunning] = useState(null);
  const [result, setResult] = useState(null);
  const [resolvingId, setResolvingId] = useState(null);
  // Supabase migration panel
  const [sbStats, setSbStats] = useState(null);
  const [sbRunning, setSbRunning] = useState(null);
  const [sbResult, setSbResult] = useState(null);
  const [showSql, setShowSql] = useState(false);
  const [setupSql, setSetupSql] = useState("");
  const [copied, setCopied] = useState(false);

  const loadStats = async () => {
    setLoadingStats(true);
    setStatsError(null);
    try {
      const res = await base44.functions.invoke("airtableSync", { action: "getStats" });
      setStats(res.data);
    } catch (e) {
      setStatsError(e.message || "Failed to load sync stats.");
    } finally {
      setLoadingStats(false);
    }
  };

  const loadSbStats = async () => {
    try {
      const res = await base44.functions.invoke("supabaseInventory", { action: "getStats" });
      setSbStats(res.data);
    } catch (e) {
      // non-blocking
    }
  };

  useEffect(() => { loadStats(); loadSbStats(); }, []);

  const runAction = async (action, label) => {
    setRunning(label);
    setResult(null);
    try {
      const res = await base44.functions.invoke("airtableSync", { action });
      setResult(res.data);
      await loadStats();
    } catch (e) {
      setResult({ error: e.message });
    } finally {
      setRunning(null);
    }
  };

  const resolveConflict = async (unitCardId, winner) => {
    setResolvingId(unitCardId);
    try {
      await base44.functions.invoke("airtableSync", { action: "resolveConflict", unitCardId, winner });
      await loadStats();
    } catch (e) {
      alert("Failed to resolve conflict: " + e.message);
    } finally {
      setResolvingId(null);
    }
  };

  const lastSyncLabel = stats?.lastSync
    ? new Date(stats.lastSync).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
    : "Never";

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Airtable Sync</h1>
          <p className="text-xs text-gray-500 mt-0.5">Syncing UnitCard ↔ Airtable TR_Units (appKKT1k6D0ztTkc3)</p>
        </div>
        <button
          onClick={loadStats}
          disabled={loadingStats}
          className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${loadingStats ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {statsError && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" /> {statsError}
        </div>
      )}

      {loadingStats && !stats && (
        <div className="flex items-center justify-center py-12 gap-2 text-gray-400">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading stats...
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <StatCard label="Total UnitCard Records" value={stats.total} icon={Database} color="text-blue-700" />
          <StatCard label="Linked to Airtable" value={stats.linked} icon={Link2} color="text-green-600" />
          <StatCard label="Synced" value={stats.synced} icon={CheckCircle2} color="text-green-600" />
          <StatCard label="Pending Sync" value={stats.pending} icon={Clock} color="text-orange-500" />
          <StatCard label="Sync Errors" value={stats.errors} icon={AlertCircle} color="text-red-600" />
          <StatCard label="Conflicts" value={stats.conflicts} icon={AlertCircle} color="text-yellow-600" />
          <StatCard label="Not Synced" value={stats.notSynced} icon={Database} color="text-gray-500" />
          <div className="border border-gray-200 rounded-lg p-4 bg-white flex flex-col justify-center">
            <div className="text-xs text-gray-500 mb-1">Last Successful Sync</div>
            <div className="text-sm font-semibold text-gray-800">{lastSyncLabel}</div>
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600 border-b border-gray-100 pb-2">Sync Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <button
              disabled={!!running}
              onClick={() => runAction("importFromAirtable", "import")}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-blue-900 disabled:opacity-60"
            >
              {running === "import" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Import from Airtable
            </button>
            <p className="text-xs text-gray-400 text-center">Pull AT → UnitCard (create / update)</p>
          </div>
          <div className="flex flex-col gap-1">
            <button
              disabled={!!running}
              onClick={() => runAction("syncToAirtable", "sync")}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-60"
            >
              {running === "sync" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Sync Pending to Airtable
            </button>
            <p className="text-xs text-gray-400 text-center">Push "Pending Sync" UnitCards → AT</p>
          </div>
          <div className="flex flex-col gap-1">
            <button
              disabled={!!running}
              onClick={() => runAction("retryFailed", "retry")}
              className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50 disabled:opacity-60"
            >
              {running === "retry" ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
              Retry Failed Syncs
            </button>
            <p className="text-xs text-gray-400 text-center">Re-attempt all Sync Error records</p>
          </div>
        </div>
        {result && <ActionResult result={result} />}
      </div>

      {stats?.conflictRecords?.length > 0 && (
        <div className="bg-white border border-yellow-300 rounded-lg overflow-hidden">
          <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-600" />
            <h2 className="text-sm font-bold text-yellow-800">
              {stats.conflictRecords.length} Conflict{stats.conflictRecords.length !== 1 ? "s" : ""} Require Resolution
            </h2>
          </div>
          <div className="p-4 space-y-3">
            <p className="text-xs text-gray-500">
              These records changed in both Airtable and U-Command since the last sync. Choose which version wins.
            </p>
            {stats.conflictRecords.map(r => (
              <ConflictCard key={r.id} record={r} onResolve={resolveConflict} resolving={resolvingId === r.id} />
            ))}
          </div>
        </div>
      )}

      {stats?.errorRecords?.length > 0 && (
        <div className="bg-white border border-red-200 rounded-lg overflow-hidden">
          <div className="bg-red-50 border-b border-red-200 px-4 py-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <h2 className="text-sm font-bold text-red-800">
              {stats.errorRecords.length} Sync Error{stats.errorRecords.length !== 1 ? "s" : ""}
            </h2>
          </div>
          <div>
            {stats.errorRecords.map(r => <ErrorRow key={r.id} record={r} />)}
          </div>
        </div>
      )}

      {/* ── Supabase Inventory Migration Panel ── */}
      <div className="bg-white border border-indigo-200 rounded-lg overflow-hidden">
        <div className="bg-indigo-50 border-b border-indigo-200 px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-indigo-900">Supabase Inventory Database (primary source of truth)</h2>
          </div>
          <button onClick={loadSbStats} className="text-xs text-indigo-600 hover:underline">Refresh</button>
        </div>
        <div className="p-4 space-y-4">
          {sbStats && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <div className="text-xl font-bold text-indigo-700">{sbStats.supabase?.total ?? "—"}</div>
                <div className="text-xs text-gray-500">inventory_units rows</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <div className="text-xl font-bold text-green-600">{sbStats.supabase?.linked ?? "—"}</div>
                <div className="text-xs text-gray-500">Linked to Airtable</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <div className="text-xl font-bold text-blue-600">{sbStats.unitCard?.total ?? "—"}</div>
                <div className="text-xs text-gray-500">UnitCard records (Base44)</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Setup Schema */}
            <div className="flex flex-col gap-1">
              <button
                onClick={async () => {
                  try {
                    const res = await base44.functions.invoke("supabaseInventory", { action: "setupSchema" });
                    setSetupSql(res.data?.sql || "");
                    setShowSql(true);
                  } catch (e) { alert("Error: " + e.message); }
                }}
                className="flex items-center justify-center gap-2 px-4 py-3 border border-indigo-300 text-indigo-700 text-sm font-semibold rounded-lg hover:bg-indigo-50"
              >
                <Database className="w-4 h-4" /> Show Schema SQL
              </button>
              <p className="text-xs text-gray-400 text-center">Generate ALTER TABLE SQL to run in Supabase</p>
            </div>

            {/* Migrate UnitCard → Supabase */}
            <div className="flex flex-col gap-1">
              <button
                disabled={!!sbRunning}
                onClick={async () => {
                  setSbRunning("migrate"); setSbResult(null);
                  try {
                    const res = await base44.functions.invoke("supabaseInventory", { action: "migrateFromUnitCard" });
                    setSbResult(res.data);
                    await loadSbStats();
                  } catch (e) { setSbResult({ error: e.message }); }
                  finally { setSbRunning(null); }
                }}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-60"
              >
                {sbRunning === "migrate" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                Migrate UnitCard → Supabase
              </button>
              <p className="text-xs text-gray-400 text-center">Copy Base44 UnitCard records → inventory_units</p>
            </div>

            {/* Import AT → Supabase */}
            <div className="flex flex-col gap-1">
              <button
                disabled={!!sbRunning}
                onClick={async () => {
                  setSbRunning("atimport"); setSbResult(null);
                  try {
                    const res = await base44.functions.invoke("supabaseInventory", { action: "importFromAirtable" });
                    setSbResult(res.data);
                    await loadSbStats();
                  } catch (e) { setSbResult({ error: e.message }); }
                  finally { setSbRunning(null); }
                }}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-blue-900 disabled:opacity-60"
              >
                {sbRunning === "atimport" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Import AT → Supabase
              </button>
              <p className="text-xs text-gray-400 text-center">Pull all Airtable records → inventory_units</p>
            </div>

            {/* Refresh Photo URLs */}
            <div className="flex flex-col gap-1 sm:col-span-3">
              <button
                disabled={!!sbRunning}
                onClick={async () => {
                  setSbRunning("photos"); setSbResult(null);
                  try {
                    const res = await base44.functions.invoke("supabaseInventory", { action: "refreshPhotoUrls" });
                    setSbResult({ ...res.data, _type: "photos" });
                  } catch (e) { setSbResult({ error: e.message }); }
                  finally { setSbRunning(null); }
                }}
                className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-blue-400 bg-blue-50 text-blue-900 text-sm font-semibold rounded-lg hover:bg-blue-100 disabled:opacity-60"
              >
                {sbRunning === "photos" ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                Refresh Unit Photo URLs
              </button>
              <p className="text-xs text-gray-400 text-center">Re-fetches fresh Airtable attachment URLs for all inventory_units — fixes expired/broken photos</p>
            </div>

            {/* Backfill missing fields */}
            <div className="flex flex-col gap-1 sm:col-span-3">
              <button
                disabled={!!sbRunning}
                onClick={async () => {
                  setSbRunning("backfill"); setSbResult(null);
                  try {
                    const res = await base44.functions.invoke("supabaseInventory", { action: "backfillFields" });
                    setSbResult({ ...res.data, _type: "backfill" });
                    await loadSbStats();
                  } catch (e) { setSbResult({ error: e.message }); }
                  finally { setSbRunning(null); }
                }}
                className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-amber-400 bg-amber-50 text-amber-900 text-sm font-semibold rounded-lg hover:bg-amber-100 disabled:opacity-60"
              >
                {sbRunning === "backfill" ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                Backfill Year / Location / Date (existing records only)
              </button>
              <p className="text-xs text-gray-400 text-center">Patches null Year, Location, and Acquisition Date on existing inventory_units rows from Airtable — does not create new records</p>
            </div>
          </div>

          {/* Schema SQL display */}
          {showSql && setupSql && (
            <div className="border border-indigo-200 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 bg-indigo-50 border-b border-indigo-200">
                <span className="text-xs font-bold text-indigo-800">Schema Migration SQL — run in Supabase SQL Editor</span>
                <button
                  onClick={() => { navigator.clipboard.writeText(setupSql); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  {copied ? "Copied!" : "Copy SQL"}
                </button>
              </div>
              <pre className="text-xs p-4 overflow-auto max-h-64 bg-gray-900 text-green-300 font-mono">{setupSql}</pre>
            </div>
          )}

          {/* Migration result */}
          {sbResult && (
            <div className="space-y-2">
              <div className={`flex items-start gap-2 px-4 py-3 rounded-lg border text-sm ${
                sbResult.error ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700"
              }`}>
                {sbResult.error
                  ? <><AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>Error: {sbResult.error}</span></>
                  : <><CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /><div>
                      <span>
                        {sbResult.migrated !== undefined
                          ? `Migration — ${sbResult.migrated} migrated, ${sbResult.skipped} skipped, ${sbResult.errors} errors (of ${sbResult.total} total)`
                          : sbResult._type === "backfill"
                            ? `Backfill — ${sbResult.checked} updated | Year: ${sbResult.year_updated} | Location: ${sbResult.location_updated} | Acq Date: ${sbResult.acq_date_updated} | Skipped: ${sbResult.skipped} | Errors: ${sbResult.errors}`
                          : sbResult._type === "photos"
                            ? `Photo Refresh — ${sbResult.refreshed} refreshed, ${sbResult.skipped} skipped (no photos), ${sbResult.failed} failed (of ${sbResult.total} Airtable records)`
                          : `Import — ${sbResult.created} upserted, ${sbResult.errors} errors (of ${sbResult.total} Airtable records)`
                        }
                      </span>
                      {sbResult.storage && <div className="text-xs mt-1 text-green-600">📦 {sbResult.storage}</div>}
                    </div></>
                }
              </div>

              {/* Error details — first 10 */}
              {sbResult.errorList?.length > 0 && (
                <div className="border border-red-200 rounded-lg overflow-hidden">
                  <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-xs font-bold text-red-800">
                    {sbResult.errorList.length} record{sbResult.errorList.length !== 1 ? "s" : ""} failed — first {Math.min(10, sbResult.errorList.length)} shown
                  </div>
                  <div className="divide-y divide-red-100 max-h-72 overflow-y-auto">
                    {sbResult.errorList.slice(0, 10).map((e, i) => (
                      <div key={i} className="px-4 py-2.5 text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-gray-800">{e.label || "Unknown"}</span>
                          {e.stock && <span className="font-mono text-gray-500">STK#{e.stock}</span>}
                          {e.airtable_id && <span className="font-mono text-gray-400">{e.airtable_id}</span>}
                          {e.code && <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-mono">{e.code}</span>}
                          {e.http_status && <span className="text-gray-400">HTTP {e.http_status}</span>}
                        </div>
                        <div className="text-red-600 mt-0.5 font-medium">{e.error}</div>
                        {e.details && <div className="text-gray-500 mt-0.5">Details: {e.details}</div>}
                        {e.hint && <div className="text-blue-600 mt-0.5">Hint: {e.hint}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sample mapped row (diagnostic) */}
              {sbResult.sampleRow && sbResult.errors > 0 && (
                <details className="border border-gray-200 rounded-lg text-xs">
                  <summary className="px-4 py-2 cursor-pointer text-gray-500 hover:bg-gray-50">View first mapped row (diagnostic)</summary>
                  <pre className="px-4 pb-3 overflow-auto max-h-48 text-gray-600 font-mono">{JSON.stringify(sbResult.sampleRow, null, 2)}</pre>
                </details>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="text-xs text-gray-400 space-y-1 border-t border-gray-100 pt-4">
        <p>• <strong>Supabase public.inventory_units</strong> is the primary operational database. The Inventory Units page reads from here.</p>
        <p>• <strong>Base44 UnitCard</strong> remains the source for the recon pipeline (Dashboard, Check-in, Evaluation, Work Orders). It is NOT removed.</p>
        <p>• <strong>Airtable TR_Units</strong> is the external inventory hub. Formula fields (Stock #, Days in Stock) are read-only.</p>
        <p>• Run "Show Schema SQL" once → copy → paste into Supabase SQL Editor → then run imports.</p>
      </div>
    </div>
  );
}