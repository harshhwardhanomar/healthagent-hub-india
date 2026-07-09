"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { LabReport, LabObservation, Vital } from "@/lib/types";
import { computeLabTrends } from "@/lib/labTrends";
import { Bi } from "@/lib/i18n";
import { ocrFileToText } from "@/lib/ocr/client";
import { LabOcrRow, labConfidenceLabel, parseLabOcrText } from "@/lib/ocr/labParser";
import SectionIcon from "@/components/SectionIcon";
import EmptyState from "@/components/EmptyState";

const TREND_STYLE: Record<string, string> = {
  improving: "bg-green-100 text-green-800",
  worsening: "bg-orange-100 text-orange-800",
  stable: "bg-sand-100 text-slate-600",
  "insufficient data": "bg-sand-100 text-slate-400",
};
const DIRECTION_ARROW: Record<string, string> = {
  rising: "↑",
  falling: "↓",
  flat: "→",
};

type ObsRow = { test_name: string; value: string; unit: string; reference_range: string };
const emptyObs = (): ObsRow => ({ test_name: "", value: "", unit: "", reference_range: "" });
const emptyLabOcrRow = (): LabOcrRow => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  test_name: "",
  value: "",
  unit: "",
  reference_range: "",
  confidence: 0.3,
  rawLine: "Manual row",
});

export default function LabsPage() {
  const { activeMember } = useMember();
  const [reports, setReports] = useState<LabReport[]>([]);
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState({ report_name: "", lab_name: "", report_date: "", notes: "" });
  const [obs, setObs] = useState<ObsRow[]>([emptyObs()]);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [reportPreviewUrl, setReportPreviewUrl] = useState<string | null>(null);
  const [reportFileName, setReportFileName] = useState("");
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrStatus, setOcrStatus] = useState("");
  const [ocrRows, setOcrRows] = useState<LabOcrRow[]>([]);
  const [ocrFallback, setOcrFallback] = useState(false);
  const [scanMode, setScanMode] = useState(false);
  const [uploadDraft, setUploadDraft] = useState({
    report_name: "",
    lab_name: "",
    report_date: "",
    notes: "",
  });
  const [vitalForm, setVitalForm] = useState({
    systolic_bp: "", diastolic_bp: "", pulse: "", spo2: "",
    temperature_c: "", blood_sugar_mgdl: "", sugar_context: "fasting", weight_kg: "",
  });

  async function load() {
    if (!activeMember) return;
    const supabase = createClient();
    const [{ data: r }, { data: v }] = await Promise.all([
      supabase
        .from("lab_reports")
        .select("*, lab_observations(*)")
        .eq("family_member_id", activeMember.id)
        .order("report_date", { ascending: false }),
      supabase
        .from("vitals")
        .select("*")
        .eq("family_member_id", activeMember.id)
        .order("measured_at", { ascending: false })
        .limit(5),
    ]);
    setReports((r as LabReport[]) ?? []);
    setVitals((v as Vital[]) ?? []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  useEffect(() => {
    return () => {
      if (reportPreviewUrl) URL.revokeObjectURL(reportPreviewUrl);
    };
  }, [reportPreviewUrl]);

  async function runReportOcr(file: File) {
    setOcrBusy(true);
    setOcrStatus("Reading report...");
    setOcrRows([]);
    setOcrFallback(false);
    setScanMode(false);
    try {
      const text = await ocrFileToText(file, (m) => {
        if (m.status) setOcrStatus(`${m.status}${m.progress ? ` ${Math.round(m.progress * 100)}%` : ""}`);
      });
      const rows = parseLabOcrText(text);
      setOcrRows(rows);
      setOcrFallback(rows.length === 0);
      setScanMode(rows.length === 0 && /^image\//.test(file.type));
      setOcrStatus(rows.length ? "Draft ready. Please review every field." : "We couldn't read this clearly.");
    } catch {
      setOcrRows([]);
      setOcrFallback(true);
      setScanMode(/^image\//.test(file.type));
      setOcrStatus("We couldn't read this clearly.");
    } finally {
      setOcrBusy(false);
    }
  }

  function handleReportFile(file: File | null) {
    if (reportPreviewUrl) URL.revokeObjectURL(reportPreviewUrl);
    if (!file) {
      setReportFile(null);
      setReportFileName("");
      setReportPreviewUrl(null);
      setOcrRows([]);
      setOcrFallback(false);
      setScanMode(false);
      setOcrStatus("");
      return;
    }
    setUploadOpen(true);
    setReportFile(file);
    setReportFileName(file.name);
    setReportPreviewUrl(file.type === "application/pdf" ? null : URL.createObjectURL(file));
    setUploadDraft((draft) => ({
      ...draft,
      report_name: draft.report_name || (file.type === "application/pdf" ? "Uploaded lab report" : "Uploaded report or scan"),
    }));
    runReportOcr(file);
  }

  function updateOcrRow(id: string, patch: Partial<LabOcrRow>) {
    setOcrRows((rows) => rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function removeOcrRow(id: string) {
    setOcrRows((rows) => rows.filter((row) => row.id !== id));
  }

  function addOcrRow() {
    setOcrRows((rows) => [...rows, emptyLabOcrRow()]);
    setOcrFallback(false);
    setScanMode(false);
  }

  async function confirmUploadedReport(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember || !reportFile || !uploadDraft.report_name.trim()) return;
    const checkedRows = scanMode ? [] : ocrRows.filter((row) => row.test_name.trim());
    setBusy(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      return;
    }

    const safeName = reportFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${user.id}/${activeMember.id}/lab-reports/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from("symptom-photos")
      .upload(path, reportFile);
    if (uploadError) {
      setOcrStatus(`Private upload failed: ${uploadError.message}`);
      setBusy(false);
      return;
    }

    const notes = [
      uploadDraft.notes.trim() || null,
      scanMode ? "Stored for your doctor. The app does not read scans." : "OCR draft reviewed and confirmed by user.",
      `Private report file path: ${path}`,
    ]
      .filter(Boolean)
      .join("\n");

    const { data: newReport } = await supabase
      .from("lab_reports")
      .insert({
        family_member_id: activeMember.id,
        report_name: uploadDraft.report_name.trim(),
        lab_name: uploadDraft.lab_name.trim() || null,
        report_date: uploadDraft.report_date || null,
        notes: notes || null,
      })
      .select()
      .single();

    if (checkedRows.length && newReport) {
      await supabase.from("lab_observations").insert(
        checkedRows.map((row) => ({
          lab_report_id: (newReport as LabReport).id,
          test_name: row.test_name.trim(),
          value: row.value.trim() ? Number(row.value) : null,
          unit: row.unit.trim() || null,
          reference_range: row.reference_range.trim() || null,
        }))
      );
    }

    setUploadOpen(false);
    setReportFile(null);
    setReportFileName("");
    setUploadDraft({ report_name: "", lab_name: "", report_date: "", notes: "" });
    setOcrRows([]);
    setOcrFallback(false);
    setScanMode(false);
    setOcrStatus("");
    if (reportPreviewUrl) {
      URL.revokeObjectURL(reportPreviewUrl);
      setReportPreviewUrl(null);
    }
    setBusy(false);
    await load();
  }

  async function saveReport(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember) return;
    setBusy(true);
    const supabase = createClient();
    const { data: newReport } = await supabase
      .from("lab_reports")
      .insert({
        family_member_id: activeMember.id,
        report_name: report.report_name,
        lab_name: report.lab_name || null,
        report_date: report.report_date || null,
        notes: report.notes || null,
      })
      .select()
      .single();

    const rows = obs
      .filter((o) => o.test_name.trim())
      .map((o) => ({
        lab_report_id: (newReport as LabReport).id,
        test_name: o.test_name,
        value: o.value ? +o.value : null,
        unit: o.unit || null,
        reference_range: o.reference_range || null,
      }));
    if (rows.length) await supabase.from("lab_observations").insert(rows);

    setReport({ report_name: "", lab_name: "", report_date: "", notes: "" });
    setObs([emptyObs()]);
    setBusy(false);
    await load();
  }

  async function saveVital(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember) return;
    const supabase = createClient();
    const f = vitalForm;
    await supabase.from("vitals").insert({
      family_member_id: activeMember.id,
      systolic_bp: f.systolic_bp ? +f.systolic_bp : null,
      diastolic_bp: f.diastolic_bp ? +f.diastolic_bp : null,
      pulse: f.pulse ? +f.pulse : null,
      spo2: f.spo2 ? +f.spo2 : null,
      temperature_c: f.temperature_c ? +f.temperature_c : null,
      blood_sugar_mgdl: f.blood_sugar_mgdl ? +f.blood_sugar_mgdl : null,
      sugar_context: f.blood_sugar_mgdl ? f.sugar_context : null,
      weight_kg: f.weight_kg ? +f.weight_kg : null,
    });
    setVitalForm({ systolic_bp: "", diastolic_bp: "", pulse: "", spo2: "", temperature_c: "", blood_sugar_mgdl: "", sugar_context: "fasting", weight_kg: "" });
    await load();
  }

  function setObsField(i: number, key: keyof ObsRow, value: string) {
    setObs(obs.map((o, idx) => (idx === i ? { ...o, [key]: value } : o)));
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lab Values & Vitals"
        subtitle={`Record test results and home measurements for ${activeMember.full_name}.`}
        section="labs"
      />

      {/* Lab trends (M-009) — grouped history with an honest indicator.
          "Improving/worsening" appears only for tests with an unambiguous
          better-direction; nothing here is a diagnosis. */}
      <section className="card space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-calm-800">Upload report</h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload a PDF, image, or camera photo. Extracted values stay as drafts until you confirm them.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Report files are stored privately in your account after confirmation.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="btn-primary cursor-pointer">
              Upload PDF/image
              <input
                className="sr-only"
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => {
                  handleReportFile(e.target.files?.[0] ?? null);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            <label className="btn-secondary cursor-pointer">
              Use camera
              <input
                className="sr-only"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  handleReportFile(e.target.files?.[0] ?? null);
                  e.currentTarget.value = "";
                }}
              />
            </label>
          </div>
        </div>

        {uploadOpen && (
          <form onSubmit={confirmUploadedReport} className="space-y-4 rounded-2xl border border-sand-200 bg-sand-50/50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Please check against your report. Nothing is saved yet.</h3>
                <p className="mt-1 text-sm text-slate-500">
                  OCR can be wrong. Edit every field, remove wrong rows, or add missing rows before confirmation.
                </p>
              </div>
              <button type="button" className="btn-secondary" onClick={() => { setUploadOpen(false); handleReportFile(null); }}>
                Close
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-4">
              <div>
                <label className="label">Report title *</label>
                <input className="input" value={uploadDraft.report_name} onChange={(e) => setUploadDraft({ ...uploadDraft, report_name: e.target.value })} placeholder="e.g. CBC, Lipid Profile, X-ray knee" required />
              </div>
              <div>
                <label className="label">Lab / centre name</label>
                <input className="input" value={uploadDraft.lab_name} onChange={(e) => setUploadDraft({ ...uploadDraft, lab_name: e.target.value })} placeholder="As written on report" />
              </div>
              <div>
                <label className="label">Report date</label>
                <input className="input" type="date" value={uploadDraft.report_date} onChange={(e) => setUploadDraft({ ...uploadDraft, report_date: e.target.value })} />
              </div>
              <div className="flex items-end">
                <label className="flex gap-2 rounded-xl border border-sand-200 bg-white px-3 py-2 text-sm text-slate-700">
                  <input type="checkbox" checked={scanMode} onChange={(e) => setScanMode(e.target.checked)} />
                  Scan / no readable values
                </label>
              </div>
            </div>

            {ocrBusy && (
              <div className="rounded-2xl border border-calm-200 bg-calm-50 p-3 text-sm font-medium text-calm-900">
                {ocrStatus || "Reading report..."}
              </div>
            )}

            {ocrFallback && (
              <div className="rounded-2xl border border-sand-200 bg-white p-3 text-sm font-medium text-slate-700">
                We couldn't read this clearly - add your values manually and keep the file attached.
              </div>
            )}

            {scanMode && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
                Stored for your doctor. The app does not read scans.
              </div>
            )}

            {reportFile && (
              <div className="grid gap-4 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)]">
                <div className="space-y-3">
                  <div className="overflow-hidden rounded-2xl border border-sand-200 bg-white">
                    {reportPreviewUrl ? (
                      <img src={reportPreviewUrl} alt="Report preview" className="max-h-[70vh] w-full object-contain" />
                    ) : (
                      <div className="flex min-h-72 items-center justify-center p-6 text-center text-sm text-slate-500">
                        PDF selected: {reportFileName}. OCR reads the first page for this V1 review.
                      </div>
                    )}
                  </div>
                  <p className="text-xs leading-5 text-slate-500">
                    File: {reportFileName}. Nothing is uploaded or saved until you press confirm.
                  </p>
                  <div>
                    <label className="label">Notes</label>
                    <textarea className="input min-h-[96px]" value={uploadDraft.notes} onChange={(e) => setUploadDraft({ ...uploadDraft, notes: e.target.value })} placeholder={scanMode ? "Optional notes for the doctor" : "Optional report notes"} />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{scanMode ? "Attachment details" : "Extracted draft values"}</h3>
                    {!scanMode && <button type="button" className="btn-secondary" onClick={addOcrRow}>Add missing row</button>}
                  </div>

                  {!scanMode && (
                    <div className="space-y-3">
                      {ocrRows.length === 0 && <div className="rounded-2xl border border-sand-200 bg-white p-4 text-sm text-slate-500">Add values manually from the report before saving.</div>}
                      {ocrRows.map((row) => (
                        <div key={row.id} className="rounded-2xl border border-sand-200 bg-white p-3 shadow-sm">
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${row.confidence >= 0.8 ? "bg-calm-100 text-calm-800" : row.confidence >= 0.6 ? "bg-amber-100 text-amber-800" : "bg-sand-100 text-slate-600"}`}>
                              {labConfidenceLabel(row.confidence)}
                            </span>
                            <button type="button" className="text-xs font-semibold text-alert-strong" onClick={() => removeOcrRow(row.id)}>Remove</button>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="label">Test *</label>
                              <input className="input" value={row.test_name} onChange={(e) => updateOcrRow(row.id, { test_name: e.target.value })} />
                            </div>
                            <div>
                              <label className="label">Value</label>
                              <input className="input" type="number" step="any" value={row.value} onChange={(e) => updateOcrRow(row.id, { value: e.target.value })} />
                            </div>
                            <div>
                              <label className="label">Unit</label>
                              <input className="input" value={row.unit} onChange={(e) => updateOcrRow(row.id, { unit: e.target.value })} />
                            </div>
                            <div>
                              <label className="label">Reference range</label>
                              <input className="input" value={row.reference_range} onChange={(e) => updateOcrRow(row.id, { reference_range: e.target.value })} />
                            </div>
                          </div>
                          {row.rawLine && <p className="mt-2 text-xs leading-5 text-slate-400">OCR line: {row.rawLine}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <button className="btn-primary" disabled={busy || ocrBusy || !uploadDraft.report_name.trim() || (!scanMode && !ocrRows.some((row) => row.test_name.trim()))}>
                      {busy ? "Saving privately..." : scanMode ? "Confirm and save scan attachment" : "Confirm and save report"}
                    </button>
                    {!scanMode && <button type="button" className="btn-secondary" onClick={addOcrRow}>Add another value</button>}
                  </div>
                  <p className="text-xs leading-5 text-slate-500">
                    Zero autosave: file and values are stored only after this confirmation.
                  </p>
                </div>
              </div>
            )}
          </form>
        )}
      </section>

      {(() => {
        const trends = computeLabTrends(reports);
        if (trends.length === 0) return null;
        return (
          <div className="card">
            <h2 className="font-semibold text-calm-800 mb-2">
              <span className="inline-flex items-center gap-2"><SectionIcon section="labs" size="sm" /> Trends over time</span>
            </h2>
            <div className="space-y-2">
              {trends.map((t) => (
                <div
                  key={`${t.testName}-${t.unit}`}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm border-b border-sand-100 pb-2 last:border-0"
                >
                  <span className="font-medium min-w-28">{t.testName}</span>
                  <span className="text-xs text-slate-500">
                    {t.points
                      .map(
                        (p) =>
                          `${new Date(p.date).toLocaleDateString("en-IN", { month: "short", year: "2-digit" })}: ${p.value}`
                      )
                      .join("  →  ")}{" "}
                    {t.unit ?? ""}
                  </span>
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-medium ${TREND_STYLE[t.indicator]}`}
                  >
                    {DIRECTION_ARROW[t.direction]} {t.indicator}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Trend labels are simple calculations for doctor discussion — not a
              medical interpretation. Values with fewer than 3 readings, or tests
              where “better” isn’t a single direction (like TSH), show as
              “insufficient data”.
            </p>
          </div>
        );
      })()}

      {/* Vitals quick entry */}
      <form onSubmit={saveVital} className="card space-y-4">
        <h2 className="font-semibold text-calm-800">Quick vitals entry</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="label"><Bi k="labs.bpSys" /></label>
            <input className="input" type="number" placeholder="120" value={vitalForm.systolic_bp} onChange={(e) => setVitalForm({ ...vitalForm, systolic_bp: e.target.value })} />
          </div>
          <div>
            <label className="label"><Bi k="labs.bpDia" /></label>
            <input className="input" type="number" placeholder="80" value={vitalForm.diastolic_bp} onChange={(e) => setVitalForm({ ...vitalForm, diastolic_bp: e.target.value })} />
          </div>
          <div>
            <label className="label"><Bi k="labs.pulse" /></label>
            <input className="input" type="number" value={vitalForm.pulse} onChange={(e) => setVitalForm({ ...vitalForm, pulse: e.target.value })} />
          </div>
          <div>
            <label className="label"><Bi k="labs.spo2" /></label>
            <input className="input" type="number" value={vitalForm.spo2} onChange={(e) => setVitalForm({ ...vitalForm, spo2: e.target.value })} />
          </div>
          <div>
            <label className="label"><Bi k="labs.temp" /></label>
            <input className="input" type="number" step="0.1" value={vitalForm.temperature_c} onChange={(e) => setVitalForm({ ...vitalForm, temperature_c: e.target.value })} />
          </div>
          <div>
            <label className="label"><Bi k="labs.sugar" /></label>
            <input className="input" type="number" value={vitalForm.blood_sugar_mgdl} onChange={(e) => setVitalForm({ ...vitalForm, blood_sugar_mgdl: e.target.value })} />
          </div>
          <div>
            <label className="label"><Bi k="labs.sugarContext" /></label>
            <select className="input" value={vitalForm.sugar_context} onChange={(e) => setVitalForm({ ...vitalForm, sugar_context: e.target.value })}>
              <option value="fasting">Fasting</option>
              <option value="post_meal">After meal</option>
              <option value="random">Random</option>
            </select>
          </div>
          <div>
            <label className="label"><Bi k="labs.weightKg" /></label>
            <input className="input" type="number" step="0.1" value={vitalForm.weight_kg} onChange={(e) => setVitalForm({ ...vitalForm, weight_kg: e.target.value })} />
          </div>
        </div>
        <button className="btn-secondary">Save vitals</button>
        {vitals.length > 0 && (
          <div className="text-xs text-slate-500">
            Last:{" "}
            {vitals[0].systolic_bp && `BP ${vitals[0].systolic_bp}/${vitals[0].diastolic_bp} · `}
            {vitals[0].blood_sugar_mgdl && `Sugar ${vitals[0].blood_sugar_mgdl} mg/dL · `}
            {new Date(vitals[0].measured_at).toLocaleString("en-IN")}
          </div>
        )}
      </form>

      {/* Lab report entry */}
      <form onSubmit={saveReport} className="card space-y-4">
        <h2 className="font-semibold text-calm-800">Add a lab report</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label"><Bi k="labs.reportName" /> *</label>
            <input className="input" placeholder="e.g. CBC, Lipid Profile" value={report.report_name} onChange={(e) => setReport({ ...report, report_name: e.target.value })} required />
          </div>
          <div>
            <label className="label"><Bi k="labs.labName" /></label>
            <input className="input" placeholder="e.g. Dr Lal PathLabs" value={report.lab_name} onChange={(e) => setReport({ ...report, lab_name: e.target.value })} />
          </div>
          <div>
            <label className="label"><Bi k="labs.reportDate" /></label>
            <input className="input" type="date" value={report.report_date} onChange={(e) => setReport({ ...report, report_date: e.target.value })} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="label"><Bi k="labs.testValues" /></label>
          {obs.map((o, i) => (
            <div key={i} className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <input className="input" placeholder="Test (e.g. Hemoglobin)" value={o.test_name} onChange={(e) => setObsField(i, "test_name", e.target.value)} />
              <input className="input" placeholder="Value" type="number" step="any" value={o.value} onChange={(e) => setObsField(i, "value", e.target.value)} />
              <input className="input" placeholder="Unit (g/dL)" value={o.unit} onChange={(e) => setObsField(i, "unit", e.target.value)} />
              <input className="input" placeholder="Normal range (13-17)" value={o.reference_range} onChange={(e) => setObsField(i, "reference_range", e.target.value)} />
            </div>
          ))}
          <button type="button" className="text-sm text-calm-700 font-medium" onClick={() => setObs([...obs, emptyObs()])}>
            ＋ Add another value
          </button>
        </div>

        <button className="btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Save report"}
        </button>
      </form>

      {/* Report history */}
      <div className="space-y-3">
        <h2 className="font-semibold text-calm-800">Report history</h2>
        {reports.length === 0 && (
          <EmptyState section="labs" title="No lab reports yet" body="Upload a report or enter values manually so they are ready in the timeline." />
        )}
        {reports.map((r) => (
          <div key={r.id} className="card space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 font-medium"><SectionIcon section="labs" size="sm" /> {r.report_name}</div>
                <div className="text-xs text-slate-500">
                  {r.lab_name && `${r.lab_name} · `}
                  {r.report_date && new Date(r.report_date).toLocaleDateString("en-IN")}
                </div>
              </div>
            </div>
            {(r.lab_observations ?? []).length > 0 && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400">
                    <th className="py-1 font-medium">Test</th>
                    <th className="py-1 font-medium">Value</th>
                    <th className="py-1 font-medium">Normal range</th>
                  </tr>
                </thead>
                <tbody>
                  {(r.lab_observations ?? []).map((o: LabObservation, i) => (
                    <tr key={i} className="border-t border-sand-100">
                      <td className="py-1.5">{o.test_name}</td>
                      <td className={`py-1.5 font-medium ${o.is_out_of_range ? "text-amber-700" : ""}`}>
                        {o.value} {o.unit}
                        {o.is_out_of_range && " ▲"}
                      </td>
                      <td className="py-1.5 text-slate-500">{o.reference_range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
