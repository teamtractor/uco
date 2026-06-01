import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { ROLES } from "@/lib/PageNotFound";
import QuickActionTiles from "../components/home/QuickActionTiles";
import AttentionNeeded from "../components/home/AttentionNeeded";
import PipelineSnapshot from "../components/home/PipelineSnapshot";
import RecentActivity from "../components/home/RecentActivity";
import InventoryByClass from "../components/home/InventoryByClass";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const formatDate = () => {
  const date = new Date();
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
};

export default function Home() {
  const [user, setUser] = useState(null);
  const [units, setUnits] = useState([]);
  const [classes, setClasses] = useState([]);
  const [scanLogs, setScanLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [userData, unitData, classData, logData] = await Promise.all([
          base44.auth.me(),
          base44.entities.UnitCard.list(),
          base44.entities.EquipmentClass.list(),
          base44.entities.ScanLog.list(),
        ]);
        setUser(userData);
        setUnits(unitData);
        setClasses(classData);
        setScanLogs(logData);
      } catch (e) {
        console.error("Error loading home data:", e);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      const [unitData, logData] = await Promise.all([
        base44.entities.UnitCard.list(),
        base44.entities.ScanLog.list(),
      ]);
      setUnits(unitData);
      setScanLogs(logData);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const firstName = user?.full_name?.split(" ")[0] || "there";
  const todayDate = formatDate();

  const stats = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const receivedToday = units.filter(u => u.acquisition_date === today && u.current_status === "Received").length;
    return {
      total: units.length,
      receivedToday,
      retailReady: units.filter(u => u.current_status === "Retail Ready").length,
    };
  }, [units]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-gray-400 text-sm">Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          {getGreeting()}, {firstName}
        </h1>
        <div className="text-sm text-gray-600">
          {todayDate} • <span className="font-semibold">{stats.total.toLocaleString()} units in inventory</span> | {stats.receivedToday} received today | {stats.retailReady} retail ready
        </div>
      </div>

      {/* Quick Actions */}
      <QuickActionTiles
        units={units}
        receivedCount={units.filter(u => u.current_status === "Received").length}
        missingStickerCount={units.filter(u => u.qr_code_id && !u.qr_sticker_printed).length}
        role={user?.role || ROLES.OWNER}
      />

      {/* Attention Needed */}
      <AttentionNeeded units={units} scanLogs={scanLogs} />

      {/* Pipeline Snapshot */}
      <PipelineSnapshot units={units} />

      {/* Recent Activity */}
      <RecentActivity scanLogs={scanLogs} units={units} />

      {/* Inventory by Class */}
      <InventoryByClass units={units} classes={classes} />
    </div>
  );
}