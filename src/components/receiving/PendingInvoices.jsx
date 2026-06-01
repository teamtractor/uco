import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { differenceInDays, parseISO } from "date-fns";
import { FileText, X } from "lucide-react";

function InvoiceModal({ record, onClose, onSaved }) {
  const [form, setForm] = useState({
    invoice_number: "",
    invoice_received_date: new Date().toISOString().split("T")[0],
    invoice_amount: "",
    invoice_verified_by: "",
  });
  const [saving, setSaving] = useState(false);

  const inputCls = "w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500";

  const handleSave = async () => {
    if (!form.invoice_number) return alert("Invoice number is required.");
    setSaving(true);
    await base44.entities.ReceivingRecord.update(record.id, {
      invoice_number: form.invoice_number,
      invoice_received_date: form.invoice_received_date,
      invoice_amount: form.invoice_amount ? parseFloat(form.invoice_amount) : null,
      invoice_verified_by: form.invoice_verified_by,
    });
    setSaving(false);
    onSaved();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-900">Enter Invoice</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {record.receiving_id} · STK# {record.stock_number || "—"}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Invoice # *</label>
            <input className={inputCls} value={form.invoice_number} onChange={e => setForm(f => ({ ...f, invoice_number: e.target.value }))} placeholder="INV-XXXXX" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Invoice Date</label>
            <input type="date" className={inputCls} value={form.invoice_received_date} onChange={e => setForm(f => ({ ...f, invoice_received_date: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Invoice Amount</label>
            <input className={inputCls} value={form.invoice_amount} onChange={e => setForm(f => ({ ...f, invoice_amount: e.target.value }))} placeholder="$0.00" type="number" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Verified By</label>
            <input className={inputCls} value={form.invoice_verified_by} onChange={e => setForm(f => ({ ...f, invoice_verified_by: e.target.value }))} placeholder="Name of person verifying" />
          </div>
        </div>
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded text-gray-600 hover:bg-gray-50">Cancel</button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 text-sm font-semibold text-white rounded disabled:opacity-60"
            style={{ backgroundColor: "#0D2137" }}
          >
            {saving ? "Saving..." : "Save Invoice"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PendingInvoices() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalRecord, setModalRecord] = useState(null);

  const load = () => {
    base44.entities.ReceivingRecord.list("-receiving_date", 500).then(all => {
      setRecords(all.filter(r => !r.invoice_number && r.status !== "Pending Arrival"));
      setLoading(false);
    });
  };

  useEffect(load, []);

  const handleSaved = () => {
    setModalRecord(null);
    load();
  };

  if (loading) return <div className="text-sm text-gray-400 py-12 text-center">Loading...</div>;

  if (records.length === 0) {
    return (
      <div className="text-center py-16">
        <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 text-sm font-medium">No pending invoices.</p>
        <p className="text-gray-400 text-xs mt-1">All received units have invoices on file.</p>
      </div>
    );
  }

  return (
    <>
      {modalRecord && (
        <InvoiceModal record={modalRecord} onClose={() => setModalRecord(null)} onSaved={handleSaved} />
      )}
      <div className="overflow-x-auto rounded border border-gray-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Receiving ID</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Stock #</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Make / Model</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">PO #</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Acq. Cost</th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Days Since Received</th>
              <th className="px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {records.map(r => {
              const days = r.receiving_date ? differenceInDays(new Date(), parseISO(r.receiving_date)) : "—";
              const stale = typeof days === "number" && days > 14;
              return (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-mono text-xs font-semibold text-blue-800">{r.receiving_id || "—"}</td>
                  <td className="px-3 py-3">
                    {r.stock_number
                      ? <span className="font-mono font-semibold text-xs bg-blue-50 text-blue-800 px-2 py-0.5 rounded">{r.stock_number}</span>
                      : "—"}
                  </td>
                  <td className="px-3 py-3 font-medium text-gray-900 whitespace-nowrap">
                    {[r.make, r.model].filter(Boolean).join(" ") || "—"}
                  </td>
                  <td className="px-3 py-3 text-gray-600 font-mono text-xs">{r.po_number || "—"}</td>
                  <td className="px-3 py-3 text-gray-700">
                    {r.acquisition_cost ? `$${Number(r.acquisition_cost).toLocaleString()}` : "—"}
                  </td>
                  <td className="px-3 py-3">
                    <span className={`text-xs font-semibold ${stale ? "text-red-600" : "text-gray-600"}`}>
                      {typeof days === "number" ? `${days}d` : "—"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      onClick={() => setModalRecord(r)}
                      className="px-3 py-1.5 rounded text-xs font-bold text-white whitespace-nowrap"
                      style={{ backgroundColor: "#0D2137" }}
                    >
                      Enter Invoice
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}