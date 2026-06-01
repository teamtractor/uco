import { useState, useRef, useEffect } from "react";
import { Settings2, GripVertical, Eye, EyeOff } from "lucide-react";

export const DEFAULT_COLUMNS = [
  { key: "stock_number", label: "Stock #", sortField: "stock_number" },
  { key: "year", label: "Year", sortField: "year" },
  { key: "make", label: "Make", sortField: "make" },
  { key: "model", label: "Model", sortField: "model" },
  { key: "equipment_class", label: "Equipment Type", sortField: "equipment_class_id" },
  { key: "current_status", label: "Status", sortField: "current_status" },
  { key: "days_in_stock", label: "Days in Stock", sortField: "days_in_stock" },
  { key: "last_scanned", label: "Last Scanned", sortField: "last_scanned" },
  { key: "target_list_price", label: "List Price", sortField: "target_list_price" },
  { key: "condition", label: "Condition", sortField: "condition" },
  { key: "hours_mileage", label: "Hours/Mileage", sortField: "hours_mileage" },
  { key: "location_lot_bay", label: "Location", sortField: "location_lot_bay" },
  { key: "source_type", label: "Source Type", sortField: "source_type" },
  { key: "acquisition_date", label: "Acquisition Date", sortField: "acquisition_date" },
  { key: "purchase_trade_value", label: "Purchase Value", sortField: "purchase_trade_value" },
  { key: "total_cost_basis", label: "Total Cost", sortField: "total_cost_basis" },
  { key: "milestone_retail_ready", label: "Retail Ready", sortField: "milestone_retail_ready" },
  { key: "photos", label: "Photos", sortField: "photos" },
  { key: "qr_status", label: "QR Code", sortField: "qr_code_id" },
  { key: "serial_vin", label: "Serial / VIN", sortField: "serial_vin" },
];

const DEFAULT_VISIBLE = new Set([
  "stock_number", "year", "make", "model", "equipment_class",
  "current_status", "days_in_stock", "target_list_price",
  "milestone_retail_ready", "photos",
]);

const LS_KEY = "dashboard_columns_v4";

function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

export function useColumnConfig() {
  const saved = load();
  const [columns, setColumns] = useState(() => {
    if (saved?.columns) {
      // merge: keep saved order, add any new default cols not yet saved
      const savedKeys = new Set(saved.columns.map(c => c.key));
      const merged = [...saved.columns];
      DEFAULT_COLUMNS.forEach(dc => { if (!savedKeys.has(dc.key)) merged.push(dc); });
      return merged;
    }
    return DEFAULT_COLUMNS;
  });
  const [visible, setVisible] = useState(() => {
    if (saved?.visible) return new Set(saved.visible);
    return DEFAULT_VISIBLE;
  });

  const save = (cols, vis) => {
    localStorage.setItem(LS_KEY, JSON.stringify({ columns: cols, visible: [...vis] }));
  };

  const toggleVisible = (key) => {
    setVisible(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      save(columns, next);
      return next;
    });
  };

  const reorder = (newCols) => {
    setColumns(newCols);
    save(newCols, visible);
  };

  return { columns, visible, toggleVisible, reorder };
}

export default function ColumnCustomizer({ columns, visible, toggleVisible, reorder }) {
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleDragStart = (e, idx) => {
    setDragging(idx);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, idx) => {
    e.preventDefault();
    setDragOver(idx);
  };

  const handleDrop = (e, idx) => {
    e.preventDefault();
    if (dragging === null || dragging === idx) return;
    const next = [...columns];
    const [moved] = next.splice(dragging, 1);
    next.splice(idx, 0, moved);
    reorder(next);
    setDragging(null);
    setDragOver(null);
  };

  const handleDragEnd = () => { setDragging(null); setDragOver(null); };

  const visibleCount = columns.filter(c => visible.has(c.key)).length;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded text-sm font-medium text-gray-600 border border-gray-300 bg-white hover:bg-gray-50 transition-colors"
        title="Customize columns"
      >
        <Settings2 className="w-4 h-4" />
        <span className="hidden sm:inline">Columns</span>
        <span className="text-xs text-gray-400 ml-0.5">({visibleCount})</span>
      </button>

      {open && (
        <div className="absolute left-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-xl z-50">
          <div className="px-3 py-2.5 border-b border-gray-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Columns</span>
            <span className="text-xs text-gray-400">Drag to reorder</span>
          </div>
          <div className="max-h-80 overflow-y-auto py-1">
            {columns.map((col, idx) => (
              <div
                key={col.key}
                draggable
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
                onDragEnd={handleDragEnd}
                className={`flex items-center gap-2 px-3 py-2 cursor-grab active:cursor-grabbing transition-colors ${
                  dragOver === idx ? "bg-blue-50 border-t-2 border-blue-400" : "hover:bg-gray-50"
                } ${dragging === idx ? "opacity-40" : ""}`}
              >
                <GripVertical className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                <button
                  onClick={() => toggleVisible(col.key)}
                  className="shrink-0 text-gray-400 hover:text-gray-700 transition-colors"
                >
                  {visible.has(col.key)
                    ? <Eye className="w-3.5 h-3.5 text-blue-600" />
                    : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <span className={`text-sm ${visible.has(col.key) ? "text-gray-800" : "text-gray-400"}`}>
                  {col.label}
                </span>
              </div>
            ))}
          </div>
          <div className="px-3 py-2 border-t border-gray-100">
            <button
              onClick={() => {
                reorder(DEFAULT_COLUMNS);
                columns.forEach(c => { if (!DEFAULT_VISIBLE.has(c.key) && visible.has(c.key)) toggleVisible(c.key); });
                localStorage.removeItem(LS_KEY);
                window.location.reload();
              }}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              Reset to default
            </button>
          </div>
        </div>
      )}
    </div>
  );
}