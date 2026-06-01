import { AlertTriangle } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function UserNotRegisteredError() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-xl border border-[#E2E8F0] p-10 max-w-md text-center">
        <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-orange-500" />
        </div>
        <h1 className="text-xl font-bold text-[#1E293B] mb-2">Account Not Registered</h1>
        <p className="text-sm text-[#64748B] mb-6">
          Your account hasn't been set up in this app yet. Please contact your administrator to get access.
        </p>
        <button
          onClick={() => base44.auth.logout()}
          className="px-5 py-2.5 bg-[#0D2137] text-white text-sm font-bold rounded-lg hover:bg-[#1B3A5C]"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}