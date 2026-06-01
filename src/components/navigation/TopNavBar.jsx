import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Menu, ChevronRight } from "lucide-react";
import SearchBar from "./SearchBar";
import UserMenu from "./UserMenu";
import NotificationBell from "./NotificationBell";

const breadcrumbs = {
  Dashboard: ["Home", "Inventory Dashboard"],
  UnitCard: ["Home", "Unit Card"],
  ReceivingStation: ["Home", "Receiving Station"],
  LotWalk: ["Home", "Lot Walk"],
};

export default function TopNavBar({ onMenuToggle, currentPageName }) {
  const location = useLocation();
  const breadcrumb = breadcrumbs[currentPageName] || ["Home", currentPageName];

  return (
    <header style={{ backgroundColor: '#0D2137' }} className="fixed top-0 left-0 right-0 h-14 md:h-16 z-40 shadow-lg">
      <div className="h-full flex items-center px-3 md:px-4 gap-3 md:gap-4">
        {/* Hamburger + Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onMenuToggle}
            className="text-gray-300 hover:text-white p-1 md:hidden"
            title="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to={createPageUrl("Dashboard")} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div style={{ backgroundColor: '#C0392B' }} className="w-7 h-7 md:w-8 md:h-8 rounded flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-xs md:text-sm">TR</span>
            </div>
            <span className="text-white font-medium text-sm hidden sm:block">U Command</span>
          </Link>
        </div>

        {/* Breadcrumb (hidden on mobile) */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-white/60">
          {breadcrumb.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              {idx > 0 && <ChevronRight className="w-3 h-3" />}
              <span>{item}</span>
            </div>
          ))}
        </div>

        {/* Search Bar */}
        <div className="flex-1 min-w-0 max-w-2xl">
          <SearchBar onMobileOpen={onMenuToggle} />
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2 shrink-0">
          <NotificationBell />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}