import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Package, ClipboardList, FileText, CheckCircle } from "lucide-react";
import ExpectedArrivals from "../components/receiving/ExpectedArrivals";
import ReceivingLog from "../components/receiving/ReceivingLog";
import PendingInvoices from "../components/receiving/PendingInvoices";
import ReceivingForm from "../components/receiving/ReceivingForm";

const TABS = [
{ id: "arrivals", label: "Expected Arrivals", icon: Package },
{ id: "log", label: "Receiving Log", icon: ClipboardList },
{ id: "invoices", label: "Pending Invoices", icon: FileText }];


function SuccessBanner({ receivingId, onReset }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
        <CheckCircle className="w-8 h-8 text-green-600" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-1">Unit Received</h2>
      <p className="text-sm text-gray-500 mb-1">Receiving record saved successfully.</p>
      {receivingId &&
      <p className="font-mono font-bold text-blue-800 text-base mb-6">{receivingId}</p>
      }
      <div className="flex gap-3">
        <button
          onClick={() => onReset("arrivals")}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white"
          style={{ backgroundColor: "#C0392B" }}>
          
          Back to Expected Arrivals
        </button>
        <button
          onClick={() => onReset("log")}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50">
          
          View Receiving Log
        </button>
      </div>
    </div>);

}

export default function ReceiveEquipment() {
  const params = new URLSearchParams(window.location.search);
  const initialTab = params.get("tab") || "arrivals";
  const [tab, setTab] = useState(initialTab);
  const [pendingInvoiceCount, setPendingInvoiceCount] = useState(null);
  const [receivingUnit, setReceivingUnit] = useState(null);
  const [successId, setSuccessId] = useState(null);

  useEffect(() => {
    base44.entities.ReceivingRecord.list("-receiving_date", 500).then((all) => {
      const pending = all.filter((r) => !r.invoice_number && r.status !== "Pending Arrival").length;
      setPendingInvoiceCount(pending);
    });
  }, []);

  const handleReceiveUnit = (unit) => {
    setReceivingUnit(unit);
    setSuccessId(null);
  };

  const handleFormSuccess = (rcvId) => {
    setReceivingUnit(null);
    setSuccessId(rcvId);
  };

  const handleSuccessReset = (goTo) => {
    setSuccessId(null);
    setTab(goTo || "arrivals");
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center gap-3 mb-5">
        <Link to={createPageUrl("Dashboard")} className="text-gray-400 hover:text-gray-700 flex items-center gap-1 text-sm">
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </Link>
        <span className="text-gray-300">›</span>
        <h1 className="text-lg font-bold text-gray-900">Receive</h1>
        {receivingUnit &&
        <>
            <span className="text-gray-300">›</span>
            <span className="text-sm text-gray-600">
              Receive {receivingUnit.stock_number ? `STK# ${receivingUnit.stock_number}` : "Unit"}
            </span>
          </>
        }
      </div>

      {/* Receiving form overlay */}
      {receivingUnit && !successId &&
      <ReceivingForm
        unit={receivingUnit}
        onSuccess={handleFormSuccess}
        onCancel={() => setReceivingUnit(null)} />

      }

      {/* Success screen */}
      {successId &&
      <SuccessBanner receivingId={successId} onReset={handleSuccessReset} />
      }

      {/* Main tabs view */}
      {!receivingUnit && !successId &&
      <>
          {/* Tab bar */}
          <div className="flex gap-1 mb-5 bg-gray-100 rounded-lg p-1">
            {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition-colors ${active ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.label}</span>
                  <span className="sm:hidden">{t.label.split(" ")[0]}</span>
                  {t.id === "invoices" && pendingInvoiceCount > 0 &&
                <span className="bg-orange-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
                      {pendingInvoiceCount > 99 ? "99+" : pendingInvoiceCount}
                    </span>
                }
                </button>);

          })}
          </div>

          {/* Tab content */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            {tab === "arrivals" && <ExpectedArrivals onReceiveUnit={handleReceiveUnit} />}
            {tab === "log" && <ReceivingLog />}
            {tab === "invoices" && <PendingInvoices />}
          </div>
        </>
      }
    </div>);

}