import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Search, Filter } from "lucide-react";
import { format, parseISO } from "date-fns";

const INVOICE_STATUS = (r) => {
  if (r.invoice_verified_by) return { label: "Verified", cls: "bg-green-100 text-green-700" };
  if (r.invoice_number) return { label: "Received", cls: "bg-blue-100 text-blue-700" };
  return { label: "Pending", cls: "bg-yellow-100 text-yellow-700" };
};

export default function ReceivingLog() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterInvoice, setFilterInvoice] = useState("All");
  const [filterSource, setFilterSource] = useState("All");
  const [sortField, setSortField] = useState("receiving_date");
  const [sortDir, setSortDir] = useState("desc");

  useEffect(() => {
    base44.entities.ReceivingRecord.list("-receiving_date", 500).then(r => {
      setRecords(r);
      setLoading(false);
    });
  }, []);

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  const sourceTypes = [...new Set(records.map(r => r.source_type).filter(Boolean))];

  const filtered = records
    .filter(r => {
      const q = search.toLowerCase();
      if (q && !`${r.receiving_id} ${r.stock_number} ${r.make} ${r.model} ${r.po_number} ${r.order_number} ${r.invoice_number}`.toLowerCase().includes(q)) return false;
      if (filterInvoice !== "All") {
        const inv = INVOICE_STATUS(r);
        if (inv.label !== filterInvoice) return false;
      }
      if (filterSource !== "All" && r.source_type !== filterSource) return false;
      return true;
    })
    .sort((a, b) => {
      let av = a[sortField] || "";
      let bv = b[sortField] || "";
      if (typeof av === "string") av = av.toLowerCase();
      if (typeof bv === "string") bv = bv.toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  const Th = ({ field, label }) => (
    <th
      className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-800 select-none whitespace-nowrap"
      onClick={() => handleSort(field)}
    >
      {label} {sortField === field ? (sortDir === "asc" ? "↑" : "↓") : ""}
    </th>
  );

  if (loading) return <div className="text-sm text-gray-400 py-12 text-center">Loading receiving log...</div>;

  return (
    <div className="space-y-3">
      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Search RCV #, Stock #, PO #, Invoice #..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="border border-gray-200 rounded px-3 py-2 text-sm bg-white focus:outline-none"
          value={filterInvoice}
          onChange={e => setFilterInvoice(e.target.value)}
        >
          <option value="All">All Invoice Status</option>
          <option value="Pending">Pending</option>
          <option value="Received">Received</option>
          <option value="Verified">Verified</option>
        </select>
        {sourceTypes.length > 0 && (
          <select
            className="border border-gray-200 rounded px-3 py-2 text-sm bg-white focus:outline-none"
            value={filterSource}
            onChange={e => setFilterSource(e.target.value)}
          >
            <option value="All">All Sources</option>
            {sourceTypes.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
        <span className="text-xs text-gray-400 ml-auto">{filtered.length} records</span>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">No records match your filters.</div>
      ) : (
        <div className="overflow-x-auto rounded border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <Th field="receiving_id" label="Receiving ID" />
                <Th field="receiving_date" label="Date" />
                <Th field="stock_number" label="Stock #" />
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Make / Model</th>
                <Th field="po_number" label="PO #" />
                <Th field="order_number" label="Order #" />
                <Th field="invoice_number" label="Invoice #" />
                <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Invoice Status</th>
                <Th field="received_by" label="Received By" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(r => {
                const inv = INVOICE_STATUS(r);
                return (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 font-mono text-xs font-semibold text-blue-800">{r.receiving_id || "—"}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">
                      {r.receiving_date ? format(parseISO(r.receiving_date), "MM/dd/yy") : "—"}
                    </td>
                    <td className="px-3 py-3">
                      {r.stock_number
                        ? <span className="font-mono font-semibold text-xs bg-blue-50 text-blue-800 px-2 py-0.5 rounded">{r.stock_number}</span>
                        : "—"}
                    </td>
                    <td className="px-3 py-3 text-gray-900 font-medium whitespace-nowrap">
                      {[r.make, r.model].filter(Boolean).join(" ") || "—"}
                    </td>
                    <td className="px-3 py-3 text-gray-600 font-mono text-xs">{r.po_number || "—"}</td>
                    <td className="px-3 py-3 text-gray-600 font-mono text-xs">{r.order_number || "—"}</td>
                    <td className="px-3 py-3 text-gray-600 font-mono text-xs">{r.invoice_number || <span className="text-gray-300">—</span>}</td>
                    <td className="px-3 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded ${inv.cls}`}>{inv.label}</span>
                    </td>
                    <td className="px-3 py-3 text-gray-500 text-xs">{r.received_by || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}