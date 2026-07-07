"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { LabReport, LabObservation, Vital } from "@/lib/types";
import { computeLabTrends } from "@/lib/labTrends";
import { Bi } from "@/lib/i18n";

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

export default function LabsPage() {
  const { activeMember } = useMember();
  const [reports, setReports] = useState<LabReport[]>([]);
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState({ report_name: "", lab_name: "", report_date: "", notes: "" });
  const [obs, setObs] = useState<ObsRow[]>([emptyObs()]);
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
      />

      {/* Lab trends (M-009) — grouped history with an honest indicator.
          "Improving/worsening" appears only for tests with an unambiguous
          better-direction; nothing here is a diagnosis. */}
      {(() => {
        const trends = computeLabTrends(reports);
        if (trends.length === 0) return null;
        return (
          <div className="card">
            <h2 className="font-semibold text-calm-800 mb-2">
              📈 Trends over time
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
          <p className="text-sm text-slate-500">No lab reports yet.</p>
        )}
        {reports.map((r) => (
          <div key={r.id} className="card space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-medium">🧪 {r.report_name}</div>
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
