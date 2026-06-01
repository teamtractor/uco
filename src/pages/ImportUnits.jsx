import React, { useState, useEffect } from "react";
import { Upload } from "lucide-react";
import CsvImportModal from "../components/dashboard/CsvImportModal";
import { base44 } from "@/api/base44Client";

export default function ImportUnits() {
  const [showModal, setShowModal] = useState(false);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleImportComplete = () => {
    setShowModal(false);
  };

  useEffect(() => {
    const loadClasses = async () => {
      try {
        const cls = await base44.entities.EquipmentClass.list();
        setClasses(cls);
      } catch (e) {
        console.error("Error loading classes:", e);
      }
      setLoading(false);
    };
    loadClasses();
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[#1E293B] mb-2">Import Units</h1>
        <p className="text-sm text-[#64748B]">Bulk import unit cards from CSV files. Map columns, preview data, and import.</p>
      </div>

      <div className="bg-white rounded-lg border border-[#E2E8F0] p-8 text-center">
        <div className="w-16 h-16 bg-[#EFF6FF] rounded-full flex items-center justify-center mx-auto mb-4">
          <Upload className="w-8 h-8 text-[#0D2137]" />
        </div>
        <h2 className="text-lg font-semibold text-[#1E293B] mb-2">Ready to Import?</h2>
        <p className="text-sm text-[#64748B] mb-6 max-w-md mx-auto">
          Select a CSV file from your computer. We'll help you map the columns and preview the data before importing.
        </p>
        <button
          onClick={() => setShowModal(true)}
          disabled={loading}
          className="h-9 px-4 py-2 bg-[#0D2137] text-white rounded-md text-sm font-medium hover:bg-[#1B3A5C] transition-colors disabled:opacity-50"
        >
          Start Import
        </button>
      </div>

      {showModal && (
        <CsvImportModal
          classes={classes}
          onClose={() => setShowModal(false)}
          onImportComplete={handleImportComplete}
        />
      )}
    </div>
  );
}