import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";
import UserPreferencesModal from "./UserPreferencesModal";

export default function UserMenu() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {
        // User not logged in or error
      }
    };
    loadUser();
  }, []);

  const handleLogout = () => {
    setOpen(false);
    base44.auth.logout();
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = user ? (user.full_name || user.email || "User") : "…";
  const initials = user
    ? (user.full_name || user.email || "?").split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";
  const roleLabel = user?.role === "admin" ? "Admin" : (user?.app_role || user?.role || "user");

  return (
    <>
      <UserPreferencesModal user={user} isOpen={showPrefs} onClose={() => setShowPrefs(false)} />
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 px-2 py-1.5 text-white hover:bg-white/10 rounded transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-[#C0392B] flex items-center justify-center text-xs font-bold shrink-0">
            {initials}
          </div>
          <span className="hidden sm:block text-sm font-medium text-white max-w-[120px] truncate">{displayName}</span>
          <ChevronDown className="w-3.5 h-3.5 text-white/70" />
        </button>

        {open && (
          <div className="absolute right-0 mt-1 w-52 bg-white rounded-lg shadow-lg border border-gray-200 z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <div className="text-sm font-bold text-gray-900 truncate">{displayName}</div>
              <div className="text-xs text-gray-500 mt-0.5 truncate">{user?.email || ""}</div>
              <div className="text-xs text-[#0D2137] font-semibold mt-0.5 capitalize">{roleLabel}</div>
            </div>
            <button
              onClick={() => { setShowPrefs(true); setOpen(false); }}
              className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 border-b border-gray-100"
            >
              <Settings className="w-4 h-4 text-gray-400" /> My Preferences
            </button>
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        )}
      </div>
    </>
  );
}