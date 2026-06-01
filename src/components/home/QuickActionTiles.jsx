import { useNavigate } from "react-router-dom";
import { Camera, Package, PlusCircle, LayoutDashboard, Tag, Settings, BarChart3, Users, Image, FileText, CheckSquare, HardHat, ShieldCheck } from "lucide-react";
const ROLES = {
  OWNER: "owner",
  SALES: "sales",
  INVENTORY: "inventory",
  TECHNICIAN: "technician",
};

const getTilesByRole = (role) => {
  const baseTiles = {
    camera: {
      title: "Scan Unit",
      subtitle: "Scan QR or search by stock#",
      icon: Camera,
      color: "text-navy",
      action: "scan",
    },
    receive: {
      title: "Receive",
      subtitle: "Process new arrivals",
      icon: Package,
      color: "text-navy",
      action: "receive",
      badgeKey: "receivedCount",
    },
    newcard: {
      title: "New Card",
      subtitle: "Create unit manually",
      icon: PlusCircle,
      color: "text-navy",
      action: "newcard",
    },
    dashboard: {
      title: "Dashboard",
      subtitle: "Full inventory table",
      icon: LayoutDashboard,
      color: "text-navy",
      action: "dashboard",
      badgeKey: "totalUnits",
    },
    scanunit: {
      title: "Scan Unit",
      subtitle: "Look up any unit by stock #",
      icon: Camera,
      color: "text-navy",
      action: "scan",
    },
    printqr: {
      title: "Print QR Labels",
      subtitle: "Print stickers",
      icon: Tag,
      color: "text-red-600",
      action: "printqr",
      badgeKey: "missingStickerCount",
      urgent: true,
    },
    analytics: {
      title: "Analytics",
      subtitle: "Reports & insights",
      icon: BarChart3,
      color: "text-navy",
      action: "analytics",
    },
    import: {
      title: "Import Units",
      subtitle: "Bulk CSV import",
      icon: Package,
      color: "text-navy",
      action: "import",
    },
    team: {
      title: "Team Management",
      subtitle: "Users & roles",
      icon: Users,
      color: "text-navy",
      action: "team",
    },
    photos: {
      title: "Photos Needed",
      subtitle: "Incomplete galleries",
      icon: Image,
      color: "text-orange-600",
      action: "photos",
      badgeKey: "missingPhotosCount",
      urgent: true,
    },
    inspections: {
      title: "My Inspection Queue",
      subtitle: "Units in progress",
      icon: LayoutDashboard,
      color: "text-navy",
      action: "inspections",
      badgeKey: "inspectionQueueCount",
    },
    workplans: {
      title: "Workplans",
      subtitle: "Build & manage work orders",
      icon: FileText,
      color: "text-navy",
      action: "workplans",
    },
    approvals: {
      title: "Approvals",
      subtitle: "Review pending workplans",
      icon: CheckSquare,
      color: "text-navy",
      action: "approvals",
      badgeKey: "pendingApprovalsCount",
      urgent: true,
    },
    shopfloor: {
      title: "Shop Floor",
      subtitle: "Kanban recon board",
      icon: HardHat,
      color: "text-navy",
      action: "shopfloor",
    },
    finalqa: {
      title: "Final QA",
      subtitle: "Quality assurance queue",
      icon: ShieldCheck,
      color: "text-navy",
      action: "finalqa",
    },
    settings: {
      title: "Settings",
      subtitle: "System configuration",
      icon: Settings,
      color: "text-navy",
      action: "settings",
    },
  };

  // Role-specific tile arrangements
  const arrangements = {
    [ROLES.OWNER]: [
      [baseTiles.camera, baseTiles.dashboard, baseTiles.analytics],
      [baseTiles.receive, baseTiles.scanunit, baseTiles.printqr],
      [baseTiles.newcard, baseTiles.workplans, baseTiles.approvals],
      [baseTiles.shopfloor, baseTiles.finalqa, baseTiles.settings],
    ],
    [ROLES.SALES]: [
      [baseTiles.camera, baseTiles.dashboard, baseTiles.newcard],
    ],
    [ROLES.INVENTORY]: [
      [baseTiles.receive, baseTiles.camera, baseTiles.printqr],
      [baseTiles.dashboard, baseTiles.scanunit, baseTiles.photos],
    ],
    [ROLES.TECHNICIAN]: [
      [baseTiles.camera, baseTiles.inspections, baseTiles.dashboard],
    ],
  };

  return arrangements[role] || arrangements[ROLES.OWNER];
};

export default function QuickActionTiles({ units, receivedCount, missingStickerCount, pendingApprovalsCount = 0, role = ROLES.OWNER }) {
  const navigate = useNavigate();

  const badges = {
    receivedCount,
    missingStickerCount,
    totalUnits: units.length,
    missingPhotosCount: units.filter(u => !u.milestone_photos_complete).length,
    inspectionQueueCount: units.filter(u => ["In Inspection", "In Recon"].includes(u.current_status)).length,
    pendingApprovalsCount,
  };

  const handleTileClick = (action) => {
    switch (action) {
      case "scan":        navigate("/Search"); break;
      case "receive":     navigate("/ReceiveEquipment"); break;
      case "newcard":     navigate("/CreateUnit"); break;
      case "dashboard":   navigate("/Dashboard"); break;
      case "lotwalk":     navigate("/Dashboard?lotwalk=1"); break;
      case "printqr":     navigate("/QRLabels"); break;
      case "analytics":   navigate("/Analytics"); break;
      case "import":      navigate("/Dashboard", { state: { showImportModal: true } }); break;
      case "team":        navigate("/TeamManagement"); break;
      case "photos":      navigate("/Dashboard?filterMissingPhotos=1"); break;
      case "inspections": navigate("/Dashboard?status=In+Inspection,In+Recon"); break;
      case "workplans":   navigate("/Workplans"); break;
      case "approvals":   navigate("/Approvals"); break;
      case "shopfloor":   navigate("/ShopFloor"); break;
      case "finalqa":     navigate("/FinalQA"); break;
      case "settings":    navigate("/Settings"); break;
    }
  };

  const tileRows = getTilesByRole(role);

  return (
    <div className="space-y-4">
      {tileRows.map((row, rowIdx) => (
        <div key={rowIdx} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {row.map((tile) => {
            const Icon = tile.icon;
            const badgeCount = tile.badgeKey ? badges[tile.badgeKey] : null;
            const isUrgent = tile.urgent && badgeCount > 0;

            return (
              <button
                key={tile.title}
                onClick={() => handleTileClick(tile.action)}
                className={`relative p-5 rounded-lg bg-white shadow-sm hover:shadow-md transition-all text-left border border-[#E2E8F0] min-h-[100px] flex flex-col ${
                  isUrgent ? "hover:border-l-4 hover:border-l-[#0D2137] hover:pl-[calc(20px-4px)]" : "hover:border-l-4 hover:border-l-[#0D2137] hover:pl-[calc(20px-4px)]"
                }`}
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                    isUrgent ? "bg-[#FFF7ED]" : "bg-[#EFF6FF]"
                  }`}>
                    <Icon className={`w-6 h-6 ${isUrgent ? "text-[#EA580C]" : "text-[#0D2137]"}`} />
                  </div>
                  <div className="flex-1 min-w-0 pt-1">
                    <h3 className="font-semibold text-sm text-[#1E293B]">{tile.title}</h3>
                    <p className="text-xs text-[#64748B] mt-0.5">{tile.subtitle}</p>
                  </div>
                </div>
                {badgeCount !== null && badgeCount > 0 && (
                  <div
                    className={`absolute top-3 right-3 shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                      isUrgent ? "bg-[#EF4444]" : "bg-[#94A3B8]"
                    }`}
                  >
                    {badgeCount}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}