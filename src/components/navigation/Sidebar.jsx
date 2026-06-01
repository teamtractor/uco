import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import {
  Home, LayoutDashboard, Search, Tag, Package, ClipboardCheck,
  Wrench, FileText, CheckSquare, HardHat, ShieldCheck,
  BarChart3, Users, Settings, X, Menu
} from "lucide-react";

const NAV = [
  {
    section: "MAIN",
    items: [
      { label: "Home",            icon: Home,          path: "/Home" },
      { label: "Unit Data Cards", icon: LayoutDashboard, path: "/Dashboard" },
      { label: "Search",          icon: Search,        path: "/Search" },
      { label: "QR Labels",       icon: Tag,           path: "/QRLabels" },
    ],
  },
  {
    section: "RECON PIPELINE",
    items: [
      { label: "Receiving",   icon: Package,       path: "/ReceiveEquipment" },
      { label: "Check-In",    icon: ClipboardCheck, path: "/Checkin" },
      { label: "Evaluation",  icon: Search,        path: "/Evaluation" },
      { label: "Workplans",   icon: FileText,      path: "/Workplans" },
      { label: "Approvals",   icon: CheckSquare,   path: "/Approvals" },
      { label: "Shop Floor",  icon: HardHat,       path: "/ShopFloor" },
      { label: "Final QA",    icon: ShieldCheck,   path: "/FinalQA" },
    ],
  },
  {
    section: "TOOLS",
    items: [
      { label: "Reports",         icon: BarChart3, path: "/Analytics" },
      { label: "Team Management", icon: Users,     path: "/TeamManagement" },
      { label: "Settings",        icon: Settings,  path: "/Settings" },
    ],
  },
];

export default function Sidebar({ isOpen, onClose, currentPageName, onPinToggle }) {
  const location = useLocation();
  const [isPinned, setIsPinned] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sidebarPinned")) ?? false; } catch { return false; }
  });

  useEffect(() => {
    localStorage.setItem("sidebarPinned", JSON.stringify(isPinned));
    onPinToggle?.(isPinned);
  }, [isPinned]);

  const isActive = (path) => {
    // Match by path or by currentPageName
    const pageName = path.replace("/", "");
    return location.pathname === path || currentPageName === pageName;
  };

  const isVisible = isOpen || isPinned;

  const navContent = (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-[#E2E8F0] shrink-0">
        <span className="text-[#0D2137] font-black text-lg tracking-tight leading-none">TRACTOR RANCH</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {NAV.map((group, gi) => (
          <div key={group.section} className={gi > 0 ? "mt-5 pt-4 border-t border-[#E2E8F0]" : ""}>
            <div className="px-3 mb-1.5 text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">
              {group.section}
            </div>
            <div className="space-y-0.5">
              {group.items.map(item => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => { if (!isPinned) onClose(); }}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-150 ${
                      active
                        ? "bg-[#EFF6FF] text-[#0D2137] font-semibold border-l-[3px] border-[#0D2137]"
                        : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B]"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#0D2137]" : "text-[#94A3B8]"}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Pin toggle — desktop only */}
      <div className="hidden md:block border-t border-[#E2E8F0] p-3 shrink-0">
        <button
          onClick={() => setIsPinned(p => !p)}
          className="w-full px-3 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] rounded transition-colors"
        >
          {isPinned ? "📌 Unpin Sidebar" : "📍 Pin Sidebar"}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Overlay */}
      {isOpen && !isPinned && (
        <div className="fixed inset-0 bg-black/30 z-30" onClick={onClose} />
      )}

      {/* Sidebar panel */}
      <aside
        className={`fixed left-0 top-14 md:top-16 h-[calc(100vh-56px)] md:h-[calc(100vh-64px)] w-60 bg-white border-r border-[#E2E8F0] transition-transform duration-300 ${
          isVisible ? "translate-x-0" : "-translate-x-full"
        } ${isPinned ? "z-20" : "z-40"}`}
      >
        {/* Mobile close button */}
        {isOpen && !isPinned && (
          <button
            onClick={onClose}
            className="absolute top-3 right-3 md:hidden text-gray-400 hover:text-gray-600 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        {navContent}
      </aside>
    </>
  );
}