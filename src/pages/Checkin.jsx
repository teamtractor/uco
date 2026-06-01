import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import CheckInQueue from "../components/checkin/CheckInQueue";
import StepNav, { STEPS } from "../components/checkin/StepNav";
import Step1SerialPhotos, { SERIAL_SLOTS } from "../components/checkin/Step1SerialPhotos";
import Step2QRCode from "../components/checkin/Step2QRCode";
import Step3InventoryEntry from "../components/checkin/Step3InventoryEntry";
import Step4QuickWrench, { CHECKS } from "../components/checkin/Step4QuickWrench";
import CheckInCompleteScreen from "../components/checkin/CheckInCompleteScreen";
import { generateCheckInPDF } from "../components/checkin/generateCheckInPDF";

function CheckInWorkflow({ unit, onComplete, onCancel }) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [completionData, setCompletionData] = useState(null);

  // Step 1
  const [serialPhotos, setSerialPhotos] = useState({});
  const [serialNumber, setSerialNumber] = useState(unit.serial_data?.primary_serial || "");

  // Step 2
  const [qrPrinted, setQrPrinted] = useState(null);
  const [qrSkipped, setQrSkipped] = useState(false);

  // Step 3
  const [inventoryForm, setInventoryForm] = useState({
    make: unit.make || "",
    model: unit.model || "",
    year: unit.year || "",
    serial: unit.serial_data?.primary_serial || "",
    engine_serial: unit.serial_data?.engine_serial || "",
    hour_meter: unit.hours_mileage || "",
    odometer: unit.serial_data?.odometer || "",
    color: unit.spec_data?.color || "",
    config_notes: "",
  });

  // Step 4
  const [technicianName, setTechnicianName] = useState("");
  const [wrenchChecks, setWrenchChecks] = useState({});
  const [wrenchFindings, setWrenchFindings] = useState({});

  const handlePhotoChange = (key, url) => {
    setSerialPhotos(p => ({ ...p, [key]: url }));
  };

  const handleQrSkip = () => {
    setQrSkipped(true);
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    setSaving(true);
    const user = await base44.auth.me().catch(() => null);
    const stockNum = unit.stock_number || unit.qr_code_id || "N/A";
    const unitLabel = [inventoryForm.year || unit.year, inventoryForm.make || unit.make, inventoryForm.model || unit.model].filter(Boolean).join(" ");

    // Save serial photos
    const photoRecords = SERIAL_SLOTS
      .filter(slot => serialPhotos[slot.key])
      .map(slot => ({
        unit_card_id: unit.id,
        slot_name: slot.key,
        slot_label: slot.label,
        slot_category: "Serial",
        photo_url: serialPhotos[slot.key],
        captured_date: new Date().toISOString(),
        captured_by: user?.email || "",
      }));

    // Save wrench finding before/after photos
    const findingPhotoRecords = [];
    for (const [checkKey, finding] of Object.entries(wrenchFindings)) {
      const checkLabel = CHECKS.find(c => c.key === checkKey)?.label || checkKey;
      if (finding.photo_before) {
        findingPhotoRecords.push({
          unit_card_id: unit.id,
          slot_name: `wrench_${checkKey}_before`,
          slot_label: `Quick Wrench – ${checkLabel} (Before)`,
          slot_category: "Quick Wrench",
          photo_url: finding.photo_before,
          captured_date: new Date().toISOString(),
          captured_by: user?.email || "",
        });
      }
      if (finding.photo_after) {
        findingPhotoRecords.push({
          unit_card_id: unit.id,
          slot_name: `wrench_${checkKey}_after`,
          slot_label: `Quick Wrench – ${checkLabel} (After)`,
          slot_category: "Quick Wrench",
          photo_url: finding.photo_after,
          captured_date: new Date().toISOString(),
          captured_by: user?.email || "",
        });
      }
    }

    const allPhotos = [...photoRecords, ...findingPhotoRecords];
    if (allPhotos.length > 0) {
      await base44.entities.UnitPhoto.bulkCreate(allPhotos);
    }

    // Build updated serial_data and spec_data
    const updatedSerialData = {
      ...(unit.serial_data || {}),
      ...(inventoryForm.serial ? { primary_serial: inventoryForm.serial } : {}),
      ...(inventoryForm.engine_serial ? { engine_serial: inventoryForm.engine_serial } : {}),
      ...(inventoryForm.odometer ? { odometer: inventoryForm.odometer } : {}),
    };

    const updatedSpecData = {
      ...(unit.spec_data || {}),
      ...(inventoryForm.color ? { color: inventoryForm.color } : {}),
    };

    // Wrench findings summary
    const wrenchSummary = Object.entries(wrenchFindings).map(([key, f]) => {
      const label = CHECKS.find(c => c.key === key)?.label || key;
      return `• ${label}: severity=${f.severity || "?"}, action=${f.action || "none"}, parts=${f.parts || "none"}, time=${f.time_spent || "?"}`;
    }).join("\n");

    const existingNotes = unit.inspection_notes || "";
    const wrenchNote = wrenchSummary
      ? `\n\n[Quick Wrench – ${new Date().toLocaleDateString()} – ${technicianName || "Unknown"}]\n${wrenchSummary}`
      : "";
    const configNote = inventoryForm.config_notes
      ? `\n\n[Config Notes]\n${inventoryForm.config_notes}`
      : "";

    // Determine critical findings
    const hasCritical = Object.values(wrenchFindings).some(f => f.severity === "Critical");
    const findingsCount = Object.keys(wrenchFindings).length;

    // Activity log entries
    const totalActions = Object.values(wrenchFindings).filter(f => f.action).length;
    const partsList = Object.values(wrenchFindings).filter(f => f.parts).map(f => f.parts).join(", ");
    const dateStr = new Date().toLocaleDateString();
    const actorName = technicianName || user?.full_name || "Unknown";

    const activityNotes = [
      `Check-In completed by ${actorName} on ${dateStr}`,
      findingsCount > 0 ? `Quick Wrench: ${findingsCount} finding${findingsCount !== 1 ? "s" : ""}, ${totalActions} action${totalActions !== 1 ? "s" : ""} taken` : "Quick Wrench: No findings — all clear",
      partsList ? `Parts/fluids used: ${partsList}` : null,
    ].filter(Boolean).join("\n");

    const generalNotes = unit.general_notes || "";

    await base44.entities.UnitCard.update(unit.id, {
      make: inventoryForm.make || unit.make,
      model: inventoryForm.model || unit.model,
      year: inventoryForm.year ? Number(inventoryForm.year) : unit.year,
      hours_mileage: inventoryForm.hour_meter || unit.hours_mileage,
      serial_data: updatedSerialData,
      spec_data: updatedSpecData,
      inspection_checks: {
        ...(unit.inspection_checks || {}),
        quick_wrench: wrenchChecks,
      },
      inspection_notes: existingNotes + wrenchNote + configNote,
      general_notes: generalNotes + (generalNotes ? "\n\n" : "") + `[Activity Log – ${dateStr}]\n${activityNotes}`,
      current_status: "In Inspection",
      milestone_received: true,
    });

    // Save in-app notification
    await base44.entities.CheckInNotification.create({
      unit_card_id: unit.id,
      stock_number: stockNum,
      unit_label: unitLabel,
      technician: actorName,
      has_critical: hasCritical,
      findings_count: findingsCount,
      read: false,
      notified_at: new Date().toISOString(),
    });

    // Generate PDF
    let pdfDoc = null;
    try {
      pdfDoc = await generateCheckInPDF({
        unit, inventoryForm, serialPhotos, qrPrinted, qrSkipped,
        findings: wrenchFindings, technicianName, user,
      });
    } catch (e) {
      console.error("PDF generation failed:", e);
    }

    // Send emails (fire & forget — don't block UI)
    base44.functions.invoke("sendCheckInEmails", {
      unit, inventoryForm, findings: wrenchFindings,
      checks: wrenchChecks, technicianName: actorName,
      hasCritical, findingsCount,
    }).catch(e => console.error("Email send failed:", e));

    setSaving(false);
    setCompletionData({ pdfDoc, hasCritical, findingsCount, stockNum, unitLabel });
    setCompleted(true);
  };

  const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep(s => Math.max(s - 1, 0));
  const isLastStep = step === STEPS.length - 1;

  if (completed && completionData) {
    return (
      <CheckInCompleteScreen
        unit={unit}
        pdfDoc={completionData.pdfDoc}
        hasCritical={completionData.hasCritical}
        findingsCount={completionData.findingsCount}
        stockNum={completionData.stockNum}
        unitLabel={completionData.unitLabel}
        onDone={onComplete}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">
            Check-In: {unit.stock_number || unit.qr_code_id || "Unit"}
          </h2>
          <p className="text-xs text-[#64748B]">{[unit.year, unit.make, unit.model].filter(Boolean).join(" ")}</p>
        </div>
      </div>

      <StepNav step={step} />

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 mb-4 min-h-[320px]">
        {step === 0 && (
          <Step1SerialPhotos
            photos={serialPhotos}
            onPhotoChange={handlePhotoChange}
            serialNumber={serialNumber}
            onSerialNumberChange={setSerialNumber}
          />
        )}
        {step === 1 && (
          <Step2QRCode
            unit={unit}
            qrPrinted={qrPrinted}
            onQrPrinted={setQrPrinted}
            skipped={qrSkipped}
            onSkip={handleQrSkip}
          />
        )}
        {step === 2 && (
          <Step3InventoryEntry
            unit={unit}
            form={inventoryForm}
            onChange={setInventoryForm}
          />
        )}
        {step === 3 && (
          <Step4QuickWrench
            technicianName={technicianName}
            onTechnicianChange={setTechnicianName}
            checks={wrenchChecks}
            onChecksChange={setWrenchChecks}
            findings={wrenchFindings}
            onFindingsChange={setWrenchFindings}
          />
        )}
      </div>

      <div className="flex justify-between">
        <button
          onClick={step === 0 ? onCancel : prev}
          className="px-5 py-2.5 border border-[#E2E8F0] text-[#334155] text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
        >
          {step === 0 ? "Cancel" : "Back"}
        </button>
        {!isLastStep ? (
          <button
            onClick={next}
            className="px-5 py-2.5 bg-[#0D2137] text-white text-sm font-semibold rounded-lg hover:bg-[#1B3A5C] transition-colors"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="px-6 py-2.5 text-white text-sm font-bold rounded-lg disabled:opacity-60 transition-colors"
            style={{ backgroundColor: "#C0392B" }}
          >
            {saving ? "Saving…" : "Complete Check-In"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function Checkin() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeUnit, setActiveUnit] = useState(null);

  const loadUnits = async () => {
    setLoading(true);
    const results = await base44.entities.UnitCard.filter(
      { current_status: "Received" },
      "-created_date"
    );
    setUnits(results);
    setLoading(false);
  };

  useEffect(() => { loadUnits(); }, []);

  const handleComplete = () => {
    setActiveUnit(null);
    loadUnits();
  };

  return (
    <div className="max-w-4xl mx-auto">
      {!activeUnit ? (
        <>
          <div className="mb-6 flex items-center gap-3">
            <ClipboardCheck className="w-6 h-6 text-[#0D2137]" />
            <div>
              <h1 className="text-2xl font-bold text-[#1E293B]">Check-In Queue</h1>
              <p className="text-sm text-[#64748B]">
                {loading ? "Loading…" : `${units.length} unit${units.length !== 1 ? "s" : ""} waiting for check-in`}
              </p>
            </div>
          </div>
          {loading ? (
            <div className="p-12 text-center text-[#94A3B8] text-sm">Loading queue…</div>
          ) : (
            <CheckInQueue units={units} onStart={setActiveUnit} />
          )}
        </>
      ) : (
        <CheckInWorkflow
          unit={activeUnit}
          onComplete={handleComplete}
          onCancel={() => setActiveUnit(null)}
        />
      )}
    </div>
  );
}