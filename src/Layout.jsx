import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useState, useEffect } from "react";
import TopNavBar from "@/components/navigation/TopNavBar";
import { base44 } from "@/api/base44Client";
import {
  Home, LayoutDashboard, Search, Tag, Package, ClipboardCheck,
  FileSearch, FileText, CheckSquare, HardHat, ShieldCheck,
  BarChart3, Users, Settings, X, Menu, UserPlus, Truck, RefreshCw, Settings2,
  Gauge, ClipboardList, Wrench, Boxes, UserCheck, FolderOpen,
  AlertCircle, AlertTriangle, BadgeCheck
} from "lucide-react";

// role: "admin" | "manager" | "staff"
const NAV = [
  {
    section: "MAIN",
    items: [
      { label: "Home",            icon: Home,            path: "/Home",        roles: ["admin","manager","staff"] },
      { label: "Inventory List", icon: LayoutDashboard, path: "/Dashboard",   roles: ["admin","manager","staff"] },
      { label: "Inventory Units",   icon: Truck,           path: "/UsedInventory", roles: ["admin","manager","staff"] },
      { label: "Search",          icon: Search,          path: "/Search",      roles: ["admin","manager","staff"] },
      { label: "QR Labels",       icon: Tag,             path: "/QRLabels",    roles: ["admin","manager","staff"] },
    ],
  },
  {
    section: "RECON PIPELINE",
    items: [
      { label: "Receiving",  icon: Package,        path: "/ReceiveEquipment", roles: ["admin","manager","staff"] },
      { label: "Check-In",   icon: ClipboardCheck, path: "/Checkin",          roles: ["admin","manager","staff"] },
      { label: "Evaluation", icon: FileSearch,     path: "/Evaluation",       roles: ["admin","manager"] },
      { label: "Work Orders",  icon: FileText,       path: "/Workplans",        roles: ["admin","manager"] },
      { label: "Approvals",  icon: CheckSquare,    path: "/Approvals",        roles: ["admin","manager"] },
      { label: "Shop Floor", icon: HardHat,        path: "/ShopFloor",        roles: ["admin","manager"] },
      { label: "Final QA",   icon: ShieldCheck,    path: "/FinalQA",          roles: ["admin","manager"] },
    ],
  },
  {
    section: "USED EQUIPMENT RECON",
    items: [
      { label: "Recon Dashboard",  icon: Gauge,          path: "/ReconDashboard",    roles: ["admin","manager","staff"] },
      { label: "Unit Recon Plan",  icon: ClipboardList,  path: "/ReconPlanPage",     roles: ["admin","manager","staff"] },
      { label: "Issues",          icon: AlertCircle,    path: "/UnitIssues",        roles: ["admin","manager","staff"] },
      { label: "Work Board",       icon: Wrench,         path: "/WorkBoard",         roles: ["admin","manager","staff"] },
      { label: "Parts & Blockers", icon: AlertTriangle,  path: "/PartsAndBlockers",  roles: ["admin","manager","staff"] },
      { label: "My Jobs",          icon: UserCheck,      path: "/MyJobs",            roles: ["admin","manager","staff"] },
      { label: "Documents",        icon: FolderOpen,     path: "/UnitDocuments",     roles: ["admin","manager","staff"] },
      { label: "Recon Work Orders", icon: FileText,       path: "/ReconWorkOrders",   roles: ["admin","manager","staff"] },
    ],
  },
  {
    section: "TOOLS",
    items: [
      { label: "Reports",         icon: BarChart3, path: "/Analytics",      roles: ["admin","manager"] },
      { label: "Team Management", icon: Users,     path: "/TeamManagement", roles: ["admin"] },
      { label: "Invite Team",     icon: UserPlus,  path: "/InviteTeam",     roles: ["admin"] },
      { label: "Settings",        icon: Settings,  path: "/Settings",       roles: ["admin"] },
      { label: "Airtable Sync",    icon: RefreshCw, path: "/AirtableSync",   roles: ["admin"] },
      { label: "Unit Type Templates", icon: Settings2, path: "/EquipmentTypeTemplates", roles: ["admin"] },
      // EquipmentCategory and EquipmentClass entries removed — entities retired

    ],
  },
];

function SidebarContent({ currentPageName, onClose, mobile, userRole }) {
  const currentPath = window.location.pathname;

  const isActive = (path) => {
    if (currentPath === path) return true;
    const pageName = path.replace("/", "");
    return currentPageName === pageName;
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 shrink-0">
        <Link to="/Home" onClick={mobile ? onClose : undefined} className="flex items-center gap-2">
          <div className="w-7 h-7 rounded flex items-center justify-center shrink-0" style={{ backgroundColor: "#C0392B" }}>
            <span className="text-white font-black text-xs">UC</span>
          </div>
          <span className="font-black text-[#0D2137] text-sm tracking-tight">USED CO.</span>
        </Link>
        {mobile && (
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {NAV.map((group, gi) => (
          <div key={group.section} className={gi > 0 ? "mt-4 pt-3 border-t border-gray-100" : ""}>
            <div className="px-3 mb-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              {group.section}
            </div>
            <div className="space-y-0.5">
              {group.items.filter(item => !item.roles || item.roles.includes(userRole || "admin")).map(item => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={mobile ? onClose : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all ${
                      active
                        ? "bg-blue-50 text-[#0D2137] font-semibold border-l-[3px] border-[#0D2137] pl-[9px]"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#0D2137]" : "text-gray-400"}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userRole, setUserRole] = useState("admin");
  const navigate = useNavigate();

  useEffect(() => {
    base44.auth.me().then(u => {
      if (!u) return;
      const r = u.role === "admin" ? "admin" : (u.app_role || "staff");
      setUserRole(r.toLowerCase());
    }).catch(() => {});
  }, []);

  // Handle /unit/TR-xxx QR scan URLs
  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/^\/unit\/(TR-.+)$/);
    if (match) {

      navigate(createPageUrl("UnitScan") + `?qr=${encodeURIComponent(match[1])}`, { replace: true });
    }
  }, [navigate]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        e.preventDefault();
        navigate(createPageUrl("UnitCard") + "?mode=new");
      } else if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
      `}</style>

      {/* Top bar */}
      <TopNavBar
        onMenuToggle={() => setMobileOpen(o => !o)}
        currentPageName={currentPageName}
      />

      <div className="flex pt-14 md:pt-16 min-h-screen">
        {/* ── Desktop Sidebar (always visible ≥ md) ── */}
        <aside className="hidden md:flex flex-col w-60 shrink-0 fixed left-0 top-14 md:top-16 h-[calc(100vh-56px)] md:h-[calc(100vh-64px)] border-r border-gray-200 z-20">
          <SidebarContent currentPageName={currentPageName} mobile={false} userRole={userRole} />
        </aside>

        {/* ── Mobile Overlay ── */}
        {mobileOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/40 z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="fixed left-0 top-0 h-full w-64 z-50 md:hidden shadow-2xl">
              <SidebarContent
                currentPageName={currentPageName}
                mobile
                userRole={userRole}
                onClose={() => setMobileOpen(false)}
              />
            </aside>
          </>
        )}

        {/* ── Page Content ── */}
        <main className="flex-1 md:pl-60 min-h-screen bg-[#F8FAFC]">
          <div className="max-w-screen-2xl mx-auto px-4 py-4 min-w-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}