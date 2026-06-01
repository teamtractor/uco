import { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { Users, Plus, X, User, Phone, Mail, Briefcase, Shield, ChevronDown, MoreVertical, Trash2 } from "lucide-react";

const DEPARTMENTS = ["Management", "Sales", "Inventory", "Operations", "Shop", "Admin"];
const ROLES = ["Admin", "Sales Director", "Used Equipment Manager", "Inventory Manager", "Sales Rep", "Operations Coordinator", "Technician", "Lot Attendant"];
const ACCESS_LEVELS = ["Admin", "Manager", "Staff", "Read-Only"];

const DEPT_COLORS = {
  Management:  "bg-purple-100 text-purple-700",
  Sales:       "bg-blue-100 text-blue-700",
  Inventory:   "bg-yellow-100 text-yellow-700",
  Operations:  "bg-teal-100 text-teal-700",
  Shop:        "bg-orange-100 text-orange-700",
  Admin:       "bg-gray-100 text-gray-600",
};

const ACCESS_COLORS = {
  Admin:       "bg-red-100 text-red-700",
  Manager:     "bg-orange-100 text-orange-700",
  Staff:       "bg-blue-100 text-blue-700",
  "Read-Only": "bg-gray-100 text-gray-500",
};

const SEED_TEAM = [
  { name: "Sean",       email: "sean@tractorranch.com",  phone: "", role: "Admin",                    department: "Management",  access_level: "Admin",    status: "Active" },
  { name: "Scott",      email: "scott@tractorranch.com", phone: "", role: "Sales Director",           department: "Sales",       access_level: "Manager",  status: "Active" },
  { name: "Mark Perea", email: "mark@tractorranch.com",  phone: "", role: "Used Equipment Manager",   department: "Inventory",   access_level: "Manager",  status: "Active" },
  { name: "Andi",       email: "andi@tractorranch.com",  phone: "", role: "Inventory Manager",        department: "Inventory",   access_level: "Manager",  status: "Active" },
  { name: "Ana",        email: "ana@tractorranch.com",   phone: "", role: "Sales Rep",                department: "Sales",       access_level: "Staff",    status: "Active" },
  { name: "Luz",        email: "luz@tractorranch.com",   phone: "", role: "Operations Coordinator",   department: "Operations",  access_level: "Staff",    status: "Active" },
];

const PERMISSIONS = [
  { key: "can_receive",     label: "Receive Equipment" },
  { key: "can_inspect",     label: "Inspect / Evaluate" },
  { key: "can_build_wp",    label: "Build Workplans" },
  { key: "can_approve",     label: "Approve Workplans" },
  { key: "can_qa",          label: "Final QA Sign-Off" },
  { key: "can_manage_team", label: "Manage Team" },
  { key: "can_settings",    label: "Access Settings" },
  { key: "can_export",      label: "Export Data" },
];

const BLANK_MEMBER = { name: "", email: "", phone: "", role: "", department: "Sales", access_level: "Staff", status: "Active", permissions: {} };

// ─── Add / Edit Member Modal ──────────────────────────────────────
function MemberModal({ member, onSave, onClose }) {
  const [form, setForm] = useState(member ? { name: "", email: "", phone: "", role: "", department: "Sales", access_level: "Staff", status: "Active", permissions: {}, ...member } : { ...BLANK_MEMBER });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const togglePerm = (k) => setForm(f => ({ ...f, permissions: { ...(f.permissions || {}), [k]: !f.permissions?.[k] } }));

  const handleSave = async () => {
    if (!form.name?.trim()) return;
    setSaving(true);
    if (form.id) {
      await base44.entities.TeamMember.update(form.id, form);
    } else {
      await base44.entities.TeamMember.create(form);
    }
    setSaving(false);
    onSave();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
          <h2 className="font-bold text-[#1E293B]">{form.id ? "Edit Team Member" : "Add Team Member"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="input-label">Full Name *</label>
              <input value={form.name} onChange={e => set("name", e.target.value)} className="input-field" placeholder="Full name" />
            </div>
            <div>
              <label className="input-label">Email</label>
              <input value={form.email} onChange={e => set("email", e.target.value)} className="input-field" placeholder="email@company.com" />
            </div>
            <div>
              <label className="input-label">Phone</label>
              <input value={form.phone} onChange={e => set("phone", e.target.value)} className="input-field" placeholder="(555) 000-0000" />
            </div>
            <div>
              <label className="input-label">Role / Title</label>
              <select value={form.role} onChange={e => set("role", e.target.value)} className="input-field">
                <option value="">Select role…</option>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Department</label>
              <select value={form.department} onChange={e => set("department", e.target.value)} className="input-field">
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Access Level</label>
              <select value={form.access_level} onChange={e => set("access_level", e.target.value)} className="input-field">
                {ACCESS_LEVELS.map(a => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Status</label>
              <select value={form.status} onChange={e => set("status", e.target.value)} className="input-field">
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-[#0D2137] uppercase tracking-wider mb-2">Permissions</div>
            <div className="grid grid-cols-2 gap-2">
              {PERMISSIONS.map(p => (
                <label key={p.key} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={!!form.permissions?.[p.key]} onChange={() => togglePerm(p.key)}
                    className="w-3.5 h-3.5 accent-[#0D2137]" />
                  <span className="text-xs text-[#334155]">{p.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#E2E8F0]">
          <button onClick={onClose} className="px-4 py-2 border border-[#E2E8F0] text-sm font-semibold rounded-lg text-[#334155] hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.name?.trim()}
            className="px-5 py-2 bg-[#0D2137] text-white text-sm font-bold rounded-lg hover:bg-[#1B3A5C] disabled:opacity-60">
            {saving ? "Saving…" : form.id ? "Save Changes" : "Add Member"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function TeamManagement() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [modal, setModal] = useState(null); // null | member object (empty = new)
  const [units, setUnits] = useState([]);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      base44.entities.TeamMember.list(),
      base44.entities.UnitCard.list(),
    ]).then(([m, u]) => {
      setMembers(m);
      setUnits(u);
      setLoading(false);
    });
  };

  useEffect(() => { loadData(); }, []);

  const handleSeedTeam = async () => {
    setSeeding(true);
    await base44.entities.TeamMember.bulkCreate(SEED_TEAM);
    await loadData();
    setSeeding(false);
  };

  const handleDeactivate = async (memberId, currentStatus) => {
    if (!confirm(`${currentStatus === "Active" ? "Deactivate" : "Reactivate"} this member?`)) return;
    await base44.entities.TeamMember.update(memberId, { status: currentStatus === "Active" ? "Inactive" : "Active" });
    await loadData();
  };

  // Active assignments = units assigned to this person's name
  const assignmentCount = (name) =>
    units.filter(u => u.assigned_tech === name && ["In Inspection", "In Recon"].includes(u.current_status)).length;

  const activeMembers = members.filter(m => m.status !== "Inactive");
  const inactiveMembers = members.filter(m => m.status === "Inactive");

  const renderRow = (m) => (
    <tr key={m.id} className="hover:bg-[#F8FAFC] transition-colors cursor-pointer" onClick={() => setModal(m)}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#EFF6FF] flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-[#0D2137]">{m.name?.charAt(0) || "?"}</span>
          </div>
          <div>
            <div className="font-semibold text-sm text-[#1E293B]">{m.name}</div>
            <div className="text-xs text-[#64748B]">{m.email}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-[#334155]">{m.role || "—"}</td>
      <td className="px-4 py-3">
        {m.department && <span className={`px-2 py-0.5 text-xs rounded font-medium ${DEPT_COLORS[m.department] || "bg-gray-100 text-gray-600"}`}>{m.department}</span>}
      </td>
      <td className="px-4 py-3">
        <span className={`px-2 py-0.5 text-xs rounded font-medium ${m.status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{m.status || "Active"}</span>
      </td>
      <td className="px-4 py-3">
        {m.access_level && <span className={`px-2 py-0.5 text-xs rounded font-medium ${ACCESS_COLORS[m.access_level] || "bg-gray-100 text-gray-500"}`}>{m.access_level}</span>}
      </td>
      <td className="px-4 py-3 text-sm text-[#334155]">
        {assignmentCount(m.name) > 0
          ? <span className="font-semibold text-blue-700">{assignmentCount(m.name)} active</span>
          : <span className="text-[#94A3B8]">—</span>
        }
      </td>
      <td className="px-4 py-3">
        <button onClick={(e) => { e.stopPropagation(); handleDeactivate(m.id, m.status); }} title={m.status === "Active" ? "Deactivate" : "Reactivate"}
          className="text-[#94A3B8] hover:text-red-600 transition-colors p-1">
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B] mb-1">Team Management</h1>
          <p className="text-sm text-[#64748B]">{members.length} team member{members.length !== 1 ? "s" : ""} · {activeMembers.length} active</p>
        </div>
        <button onClick={() => setModal({})} className="flex items-center gap-2 px-4 py-2.5 bg-[#0D2137] text-white text-sm font-bold rounded-lg hover:bg-[#1B3A5C]">
          <Plus className="w-4 h-4" /> Add Team Member
        </button>
      </div>

      {/* Roster table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm mb-6">
        {loading ? (
          <div className="p-12 text-center text-[#94A3B8] text-sm">Loading team…</div>
        ) : members.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-[#E2E8F0] mx-auto mb-3" />
            <p className="text-sm text-[#94A3B8] mb-4">No team members yet.</p>
            <button onClick={handleSeedTeam} disabled={seeding}
              className="px-5 py-2.5 bg-[#0D2137] text-white text-sm font-bold rounded-lg hover:bg-[#1B3A5C] disabled:opacity-60">
              {seeding ? "Adding…" : "Pre-populate Tractor Ranch Team"}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm divide-y divide-[#E2E8F0]">
              <thead style={{ backgroundColor: "#0D2137" }}>
                <tr>
                  {["Name", "Role", "Department", "Status", "Access Level", "Active Assignments", "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {activeMembers.map(renderRow)}
                {inactiveMembers.length > 0 && inactiveMembers.map(renderRow)}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Workload section */}
      {members.length > 0 && units.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-[#0D2137] uppercase tracking-wider mb-3">Workload Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeMembers.map(m => {
              const assigned = units.filter(u => u.assigned_tech === m.name);
              const active = assigned.filter(u => ["In Inspection", "In Recon"].includes(u.current_status));
              return (
                <div key={m.id} className="bg-white rounded-xl border border-[#E2E8F0] p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full bg-[#EFF6FF] flex items-center justify-center shrink-0">
                      <span className="text-sm font-bold text-[#0D2137]">{m.name?.charAt(0)}</span>
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-[#1E293B]">{m.name}</div>
                      <div className="text-xs text-[#64748B]">{m.role}</div>
                    </div>
                  </div>
                  {active.length === 0 ? (
                    <p className="text-xs text-[#94A3B8]">No active assignments</p>
                  ) : (
                    <div className="space-y-1">
                      {active.slice(0, 4).map(u => (
                        <div key={u.id} className="flex items-center justify-between">
                          <span className="text-xs font-mono text-[#0D2137]">{u.stock_number || "—"}</span>
                          <span className="text-xs text-[#64748B]">{u.current_status}</span>
                        </div>
                      ))}
                      {active.length > 4 && <p className="text-xs text-[#94A3B8]">+{active.length - 4} more</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {modal !== null && (
        <MemberModal
          member={Object.keys(modal).length ? modal : null}
          onSave={() => { setModal(null); loadData(); }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}