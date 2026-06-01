import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { X, Save } from "lucide-react";
import { ROLE_LABELS } from "@/lib/PageNotFound";

export default function UserPreferencesModal({ user, isOpen, onClose }) {
  const [prefs, setPrefs] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      loadPreferences();
    }
  }, [isOpen, user]);

  const loadPreferences = async () => {
    setLoading(true);
    try {
      const existingPrefs = await base44.entities.UserPreferences.filter({ user_email: user.email });
      if (existingPrefs.length > 0) {
        setPrefs(existingPrefs[0]);
      } else {
        setPrefs({
          user_email: user.email,
          default_landing_page: "Home",
          dashboard_default_sort: "stock_number",
          dashboard_default_filter: "All",
          items_per_page: 50,
          show_stale_alerts: true,
          show_receiving_alerts: true,
          show_lotwalk_alerts: true,
          stale_threshold_days: 30,
          default_scan_action: "Quick View",
        });
      }
    } catch (e) {
      console.error("Error loading preferences:", e);
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!prefs) return;
    setSaving(true);
    try {
      if (prefs.id) {
        await base44.entities.UserPreferences.update(prefs.id, prefs);
      } else {
        await base44.entities.UserPreferences.create(prefs);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      console.error("Error saving preferences:", e);
    }
    setSaving(false);
  };

  if (!isOpen) return null;
  if (loading || !prefs) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl">
          <div className="text-gray-400">Loading preferences...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">My Preferences</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Role display */}
          <div className="p-4 bg-gray-50 rounded border border-gray-200">
            <label className="text-xs font-bold text-gray-500 uppercase">Your Role</label>
            <div className="mt-1 text-base font-semibold text-gray-900">{ROLE_LABELS[user?.role] || user?.role}</div>
            <p className="text-xs text-gray-600 mt-2">(Role is set by an administrator)</p>
          </div>

          {/* Display preferences */}
          <div className="border-t pt-6">
            <h3 className="font-bold text-gray-900 mb-4">Display Preferences</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Default Landing Page</label>
                <select
                  value={prefs.default_landing_page}
                  onChange={e => setPrefs({ ...prefs, default_landing_page: e.target.value })}
                  className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Home">Home</option>
                  <option value="Dashboard">Dashboard</option>
                  <option value="ReceivingStation">Receiving Station</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Dashboard Default Sort</label>
                  <select
                    value={prefs.dashboard_default_sort}
                    onChange={e => setPrefs({ ...prefs, dashboard_default_sort: e.target.value })}
                    className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="stock_number">Stock Number</option>
                    <option value="days_in_stock">Days in Stock</option>
                    <option value="current_status">Status</option>
                    <option value="equipment_class">Equipment Class</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Items Per Page</label>
                  <select
                    value={prefs.items_per_page}
                    onChange={e => setPrefs({ ...prefs, items_per_page: parseInt(e.target.value) })}
                    className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                    <option value="9999">All</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Notification preferences */}
          <div className="border-t pt-6">
            <h3 className="font-bold text-gray-900 mb-4">Alert Preferences</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.show_stale_alerts}
                  onChange={e => setPrefs({ ...prefs, show_stale_alerts: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">Show stale unit alerts (not scanned in N days)</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.show_receiving_alerts}
                  onChange={e => setPrefs({ ...prefs, show_receiving_alerts: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">Show receiving backlog alerts</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.show_lotwalk_alerts}
                  onChange={e => setPrefs({ ...prefs, show_lotwalk_alerts: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">Show lot walk overdue alerts</span>
              </label>

              <div className="pt-2">
                <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Stale Unit Threshold (days)</label>
                <input
                  type="number"
                  min="1"
                  value={prefs.stale_threshold_days}
                  onChange={e => setPrefs({ ...prefs, stale_threshold_days: parseInt(e.target.value) })}
                  className="w-full text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* QR Scan preferences */}
          <div className="border-t pt-6">
            <h3 className="font-bold text-gray-900 mb-4">QR Scan Preferences</h3>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Default Scan Action</label>
              <select
                value={prefs.default_scan_action}
                onChange={e => setPrefs({ ...prefs, default_scan_action: e.target.value })}
                className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Quick View">Quick View (read-only)</option>
                <option value="Edit">Edit</option>
                <option value="Photos">Photos</option>
                <option value="Inspect">Inspect</option>
              </select>
              <p className="text-xs text-gray-600 mt-2">When you scan a QR code, the unit will open in this view by default.</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded transition-colors ${
              saved ? "bg-green-600" : "bg-blue-600 hover:bg-blue-700"
            } disabled:opacity-60`}
          >
            {saved ? <>✓ Saved</> : <><Save className="w-4 h-4" /> Save Preferences</>}
          </button>
        </div>
      </div>
    </div>
  );
}