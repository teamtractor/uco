// Role utilities - exported at module level
export const ROLES = {
  OWNER: "owner",
  SALES: "sales",
  INVENTORY: "inventory",
  TECHNICIAN: "technician",
};

export const ROLE_LABELS = {
  owner: "Owner / Manager",
  sales: "Sales",
  inventory: "Inventory / Operations",
  technician: "Technician",
};

export const canViewCostFields = (role) => {
  return [ROLES.OWNER, ROLES.INVENTORY].includes(role);
};

export const canViewFinancialFields = (role) => {
  return [ROLES.OWNER, ROLES.INVENTORY, ROLES.SALES].includes(role);
};

export const canDeleteUnitCards = (role) => {
  return role === ROLES.OWNER;
};

export const canManageUsers = (role) => {
  return role === ROLES.OWNER;
};

export const canImportCSV = (role) => {
  return [ROLES.OWNER, ROLES.INVENTORY].includes(role);
};

export const getEditableUnitCardSections = (role) => {
  if (role === ROLES.TECHNICIAN) {
    return {
      identity: false,
      source: false,
      costBasis: false,
      pricing: false,
      readiness: false,
      documents: false,
      technical: true,
      photos: true,
      notes: true,
      inspection: true,
    };
  }

  return {
    identity: true,
    source: role !== ROLES.SALES,
    costBasis: role !== ROLES.SALES && role !== ROLES.TECHNICIAN,
    pricing: true,
    readiness: role !== ROLES.SALES,
    documents: role !== ROLES.SALES,
    technical: true,
    photos: true,
    notes: true,
    inspection: true,
  };
};

export const COST_FIELDS = [
  "purchase_trade_value",
  "est_recon_budget",
  "actual_recon_cost",
  "transport_cost",
  "other_costs",
  "total_cost_basis",
  "min_acceptable_price",
  "target_gross",
  "floorplan_lender",
];

// 404 Page Below
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home } from "lucide-react";

export default function PageNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">Page not found</p>
        <Link
          to={createPageUrl("Home")}
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}