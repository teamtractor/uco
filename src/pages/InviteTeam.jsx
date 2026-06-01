import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { UserPlus, CheckCircle, XCircle, Mail } from "lucide-react";

const PRESET_TEAM = [
  { name: "Sean Raimbeault",  email: "sean@tractorranch.com",  role: "admin",  label: "Admin" },
  { name: "Scott",            email: "",                        role: "user",   label: "Sales Director" },
  { name: "Mark Perea",       email: "",                        role: "user",   label: "Used Equipment Manager" },
  { name: "Andi",             email: "",                        role: "user",   label: "Inventory Manager" },
  { name: "Ana",              email: "",                        role: "user",   label: "Sales Representative" },
  { name: "Luz",              email: "",                        role: "user",   label: "Operations Coordinator" },
];

export default function InviteTeam() {
  const [team, setTeam] = useState(PRESET_TEAM.map(m => ({ ...m, status: null, error: null })));
  const [single, setSingle] = useState({ email: "", role: "user" });
  const [inviting, setInviting] = useState({});

  const updateMember = (i, field, val) =>
    setTeam(t => t.map((m, idx) => idx === i ? { ...m, [field]: val, status: null, error: null } : m));

  const inviteOne = async (i) => {
    const m = team[i];
    if (!m.email?.trim()) return;
    setInviting(v => ({ ...v, [i]: true }));
    try {
      await base44.users.inviteUser(m.email.trim(), m.role);
      setTeam(t => t.map((x, idx) => idx === i ? { ...x, status: "sent" } : x));
    } catch (e) {
      setTeam(t => t.map((x, idx) => idx === i ? { ...x, status: "error", error: e.message } : x));
    }
    setInviting(v => ({ ...v, [i]: false }));
  };

  const inviteAll = async () => {
    for (let i = 0; i < team.length; i++) {
      if (team[i].email?.trim() && team[i].status !== "sent") {
        await inviteOne(i);
      }
    }
  };

  const inviteSingle = async () => {
    if (!single.email.trim()) return;
    try {
      await base44.users.inviteUser(single.email.trim(), single.role);
      setSingle({ email: "", role: "user" });
      alert("Invite sent to " + single.email);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1E293B] mb-1">Invite Team Members</h1>
        <p className="text-sm text-[#64748B]">Send login invitations to your team. Each person will receive an email to set their password and access the app.</p>
      </div>

      {/* Pre-set team */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm mb-6">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h2 className="font-bold text-[#1E293B] text-sm">Tractor Ranch Team</h2>
            <p className="text-xs text-[#64748B] mt-0.5">Enter email addresses then send invites</p>
          </div>
          <button onClick={inviteAll} className="px-4 py-2 bg-[#0D2137] text-white text-xs font-bold rounded-lg hover:bg-[#1B3A5C]">
            Invite All
          </button>
        </div>
        <div className="divide-y divide-[#F1F5F9]">
          {team.map((m, i) => (
            <div key={i} className="px-5 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#EFF6FF] flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-[#0D2137]">{m.name.charAt(0)}</span>
              </div>
              <div className="w-32 shrink-0">
                <div className="text-sm font-semibold text-[#1E293B]">{m.name}</div>
                <div className="text-xs text-[#64748B]">{m.label}</div>
              </div>
              <input
                value={m.email}
                onChange={e => updateMember(i, "email", e.target.value)}
                placeholder="email@tractorranch.com"
                className="flex-1 min-w-0 px-3 py-1.5 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none focus:border-[#0D2137]"
              />
              <select
                value={m.role}
                onChange={e => updateMember(i, "role", e.target.value)}
                className="px-2 py-1.5 border border-[#E2E8F0] rounded-lg text-xs focus:outline-none"
              >
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
              <button
                onClick={() => inviteOne(i)}
                disabled={!m.email?.trim() || inviting[i] || m.status === "sent"}
                className="px-3 py-1.5 bg-[#EFF6FF] text-[#0D2137] text-xs font-semibold rounded-lg hover:bg-blue-100 disabled:opacity-50 shrink-0"
              >
                {inviting[i] ? "…" : m.status === "sent" ? "Sent ✓" : "Invite"}
              </button>
              {m.status === "sent" && <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />}
              {m.status === "error" && (
                <div title={m.error}>
                  <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Invite anyone */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <h2 className="font-bold text-[#1E293B] text-sm mb-3 flex items-center gap-2">
          <Mail className="w-4 h-4" /> Invite Anyone
        </h2>
        <div className="flex gap-3">
          <input
            value={single.email}
            onChange={e => setSingle(s => ({ ...s, email: e.target.value }))}
            placeholder="email@example.com"
            className="flex-1 px-3 py-2 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none focus:border-[#0D2137]"
          />
          <select
            value={single.role}
            onChange={e => setSingle(s => ({ ...s, role: e.target.value }))}
            className="px-3 py-2 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none"
          >
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
          <button onClick={inviteSingle} disabled={!single.email.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-[#0D2137] text-white text-sm font-bold rounded-lg hover:bg-[#1B3A5C] disabled:opacity-60">
            <UserPlus className="w-4 h-4" /> Send Invite
          </button>
        </div>
      </div>

      <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <strong>Note:</strong> Invited users will receive an email with a link to set their password. They must use that link before they can log in. Only Admin users can manage settings and team.
      </div>
    </div>
  );
}