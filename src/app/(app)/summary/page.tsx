"use client";

// Doctor-Ready Summary v2 (missions M-003/M-004).
// Content ordered for the real reader — a doctor with five minutes:
// allergies first and prominent, medicines with doses, concerns in time order,
// out-of-range labs surfaced, print-friendly A4 layout via browser print.
// The summary REPORTS recorded data; it never interprets or diagnoses (ADR-002).

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { suggestSpecialistHint } from "@/lib/specialistHint";
import { companionEncouragement } from "@/lib/council/companion";
import { computeLabTrends } from "@/lib/labTrends";
import {
  DISCLAIMER,
  DoctorSummary,
  LabObservation,
  LabReport,
  LifestyleLog,
  Medication,
  PatientProfile,
  Symptom,
  SymptomPhoto,
  Vital,
} from "@/lib/types";

/** Compare summaries ignoring the generation date — identical data = same summary. */
function normalizeForCompare(s: string): string {
  return s
    .split("\n")
    .filter((l) => !l.startsWith("Prepared on"))
    .join("\n")
    .trim();
}

function calcAgeYears(dob: string | null): number | null {
  if (!dob) return null;
  return Math.floor(
    (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000)
  );
}

function fmt(d: string | null | undefined): string {
  return d ? new Date(d).toLocaleDateString("en-IN") : "—";
}

type SummaryData = {
  preparedOn: string;
  profile: PatientProfile | null;
  symptoms: Symptom[];
  meds: Medication[];
  allergies: import("@/lib/types").Allergy[];
  labs: LabReport[];
  vitals: Vital[];
  photos: SymptomPhoto[];
  lifestyle: LifestyleLog[];
  questions: string[];
  specialist: { type: string; reason: string } | null;
  labTrends: { line: string; indicator: string }[];
  rememberedInfo: string | null;
};

/** Serialize the summary to markdown for the doctor_summaries archive. */
function toMarkdown(name: string, age: number | null, gender: string | null, d: SummaryData): string {
  const L: string[] = [];
  L.push(`# Doctor Visit Summary — ${name}`);
  L.push(`Prepared on ${d.preparedOn}`);
  L.push("");
  L.push("## Patient");
  L.push(`- Age: ${age ?? "—"} years · Gender: ${gender ?? "—"} · Blood group: ${d.profile?.blood_group ?? "—"}`);
  if (d.profile?.known_conditions?.length)
    L.push(`- Known conditions: ${d.profile.known_conditions.join(", ")}`);
  L.push("");
  L.push("## ⚠ ALLERGIES");
  if (d.allergies.length === 0) L.push("- No known allergies recorded.");
  d.allergies.forEach((a) =>
    L.push(`- ${a.allergen}${a.severity ? ` (${a.severity})` : ""}${a.reaction ? ` — ${a.reaction}` : ""}`)
  );
  L.push("");
  L.push("## Current medicines");
  if (d.meds.length === 0) L.push("- None recorded.");
  d.meds.forEach((m) =>
    L.push(`- ${m.name}${m.dose ? ` ${m.dose}` : ""}${m.frequency ? `, ${m.frequency}` : ""}${m.purpose ? ` (for ${m.purpose})` : ""}${m.started_on ? ` — since ${fmt(m.started_on)}` : ""}`)
  );
  L.push("");
  L.push("## Current concerns (in time order)");
  if (d.symptoms.length === 0) L.push("- None recorded recently.");
  d.symptoms.forEach((s) =>
    L.push(`- ${fmt(s.started_at ?? s.created_at)}: ${s.description} (severity ${s.severity ?? "?"}/10${s.duration_text ? `, ${s.duration_text}` : ""}${s.body_area ? `, ${s.body_area}` : ""})${s.is_emergency_flagged ? " — ⚠ flagged as possible emergency on entry" : ""}`)
  );
  const flaggedObs = d.labs.flatMap((r) =>
    (r.lab_observations ?? [])
      .filter((o) => o.is_out_of_range)
      .map((o) => ({ r, o }))
  );
  L.push("");
  L.push("## Lab values outside reference range");
  if (flaggedObs.length === 0) L.push("- None in the recent reports below.");
  flaggedObs.forEach(({ r, o }) =>
    L.push(`- ${o.test_name}: ${o.value ?? "—"} ${o.unit ?? ""} (lab reference ${o.reference_range ?? "—"}) — ${r.report_name}, ${fmt(r.report_date)}`)
  );
  L.push("");
  L.push("## Recent lab reports");
  if (d.labs.length === 0) L.push("- No lab reports recorded.");
  d.labs.forEach((r) => {
    L.push(`- ${r.report_name}${r.lab_name ? ` (${r.lab_name})` : ""} — ${fmt(r.report_date)}:`);
    (r.lab_observations ?? []).forEach((o) =>
      L.push(`    - ${o.test_name}: ${o.value ?? "—"} ${o.unit ?? ""}${o.reference_range ? ` (ref ${o.reference_range})` : ""}${o.is_out_of_range ? " ⚠" : ""}`)
    );
  });
  if (d.labTrends.length > 0) {
    L.push("");
    L.push("## Lab trends (simple calculation, for discussion — not interpretation)");
    d.labTrends.forEach((t) => L.push(`- ${t.line} — trend: ${t.indicator}`));
  }
  L.push("");
  L.push("## Recent vitals");
  if (d.vitals.length === 0) L.push("- None recorded.");
  d.vitals.forEach((v) => {
    const parts: string[] = [];
    if (v.systolic_bp) parts.push(`BP ${v.systolic_bp}/${v.diastolic_bp}`);
    if (v.pulse) parts.push(`pulse ${v.pulse}`);
    if (v.spo2) parts.push(`SpO₂ ${v.spo2}%`);
    if (v.blood_sugar_mgdl) parts.push(`sugar ${v.blood_sugar_mgdl} mg/dL (${v.sugar_context ?? "random"})`);
    if (v.weight_kg) parts.push(`weight ${v.weight_kg} kg`);
    L.push(`- ${fmt(v.measured_at)}: ${parts.join(", ")}`);
  });
  if (d.photos.length > 0) {
    L.push("");
    L.push("## Symptom photos on record");
    d.photos.forEach((p) =>
      L.push(`- ${fmt(p.taken_on)}: ${p.caption ?? "photo"} (stored privately in the app — can be shown on request)`)
    );
  }
  if (d.lifestyle.length > 0) {
    L.push("");
    L.push("## Lifestyle notes (recent)");
    d.lifestyle.forEach((lg) => {
      const parts: string[] = [];
      if (lg.sleep_hours != null) parts.push(`sleep ${lg.sleep_hours}h`);
      if (lg.exercise_minutes != null) parts.push(`exercise ${lg.exercise_minutes}min`);
      if (lg.water_glasses != null) parts.push(`water ${lg.water_glasses} glasses`);
      if (lg.stress_level != null) parts.push(`stress ${lg.stress_level}/5`);
      if (lg.diet_notes) parts.push(lg.diet_notes);
      L.push(`- ${fmt(lg.log_date)}: ${parts.join(", ")}`);
    });
  }
  if (d.rememberedInfo) {
    L.push("");
    L.push("## Additional remembered information");
    L.push(`- ${d.rememberedInfo}`);
  }
  L.push("");
  L.push("## Questions to ask the doctor");
  d.questions.forEach((q) => L.push(`- ${q}`));
  if (d.specialist) {
    L.push("");
    L.push("## Suggested specialist to consider (preliminary)");
    L.push(`- ${d.specialist.type} — ${d.specialist.reason}`);
    L.push("- This is a preliminary, rule-based suggestion from the app — not a referral. A General Physician can always guide the right direction.");
  }
  L.push("");
  L.push("---");
  L.push(`_For doctor review only — not a diagnosis. ${DISCLAIMER}_`);
  return L.join("\n");
}

export default function SummaryPage() {
  const { activeMember } = useMember();
  const [data, setData] = useState<SummaryData | null>(null);
  const [history, setHistory] = useState<DoctorSummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [md, setMd] = useState<string>("");
  const [dedupNote, setDedupNote] = useState<string | null>(null);
  const [rememberedInfo, setRememberedInfo] = useState("");

  async function loadHistory() {
    if (!activeMember) return;
    const supabase = createClient();
    const { data: h } = await supabase
      .from("doctor_summaries")
      .select("*")
      .eq("family_member_id", activeMember.id)
      .order("generated_at", { ascending: false })
      .limit(5);
    setHistory((h as DoctorSummary[]) ?? []);
  }

  useEffect(() => {
    setData(null);
    const draft = sessionStorage.getItem("healthagent.summaryRemembered");
    setRememberedInfo(draft ?? "");
    if (draft) sessionStorage.removeItem("healthagent.summaryRemembered");
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  async function generate() {
    if (!activeMember) return;
    setBusy(true);
    const supabase = createClient();
    const id = activeMember.id;

    const [profile, symptoms, meds, allergies, labs, vitals, photos, lifestyle, councilSessions] =
      await Promise.all([
        supabase.from("patient_profiles").select("*").eq("family_member_id", id).maybeSingle(),
        supabase.from("symptoms").select("*").eq("family_member_id", id).order("created_at", { ascending: false }).limit(10),
        supabase.from("medications").select("*").eq("family_member_id", id).eq("is_active", true),
        supabase.from("allergies").select("*").eq("family_member_id", id),
        supabase.from("lab_reports").select("*, lab_observations(*)").eq("family_member_id", id).order("report_date", { ascending: false }).limit(3),
        supabase.from("vitals").select("*").eq("family_member_id", id).order("measured_at", { ascending: false }).limit(3),
        supabase.from("symptom_photos").select("*").eq("family_member_id", id).order("taken_on", { ascending: false }).limit(5),
        supabase.from("lifestyle_logs").select("*").eq("family_member_id", id).order("log_date", { ascending: false }).limit(5),
        supabase.from("council_sessions").select("*, agent_outputs(*)").eq("family_member_id", id).eq("status", "completed").order("created_at", { ascending: false }).limit(3),
      ]);
    // Full lab history (separate from the "last 3 reports" section) for trends.
    const { data: allLabs } = await supabase
      .from("lab_reports")
      .select("*, lab_observations(*)")
      .eq("family_member_id", id)
      .order("report_date", { ascending: true });

    // Concerns read best in story order (oldest → newest) for a doctor.
    const sy = ((symptoms.data ?? []) as Symptom[]).slice().sort((a, b) =>
      new Date(a.started_at ?? a.created_at).getTime() -
      new Date(b.started_at ?? b.created_at).getTime()
    );
    const lb = (labs.data ?? []) as LabReport[];
    const md = (meds.data ?? []) as Medication[];
    const flaggedObs: LabObservation[] = lb.flatMap((r) =>
      (r.lab_observations ?? []).filter((o) => o.is_out_of_range)
    );
    const remembered = rememberedInfo.trim();

    // Data-aware questions — grounded ONLY in what is recorded.
    const questions: string[] = [];
    if (sy.length > 0)
      questions.push("What could commonly explain the concerns listed above, and which need tests?");
    if (flaggedObs.length > 0)
      questions.push(
        `These values were outside the lab's reference range: ${flaggedObs.map((o) => o.test_name).join(", ")} — what do they mean for ${activeMember.full_name.split(" ")[0]}?`
      );
    if (md.length > 0)
      questions.push("Should any current medicine, dose or timing change?");
    if (remembered)
      questions.push("How does the remembered detail change what we should discuss or check next?");
    questions.push("What warning signs mean we should come back sooner?");

    // Preliminary specialist suggestion. Prefer the latest one the mock council
    // produced (M-011); fall back to the local rule-based hint when no council
    // session exists. Emergency-flagged symptom text is excluded from the
    // fallback: emergencies are for 112/108/104, not direction.
    let specialist: { type: string; reason: string } | null = null;
    const recentSessions = (councilSessions.data ?? []) as import("@/lib/types").CouncilSession[];
    for (const sess of recentSessions) {
      const recRow = (sess.agent_outputs ?? []).find(
        (o) => o.agent_name === "specialist_recommendation"
      );
      if (recRow) {
        try {
          const rec = JSON.parse(recRow.content) as {
            specialty: string;
            reason: string;
            urgency: string;
          };
          specialist = {
            type: rec.specialty,
            reason: `${rec.reason} (from the family's council question on ${new Date(sess.created_at).toLocaleDateString("en-IN")}; urgency noted as "${rec.urgency}")`,
          };
        } catch {
          /* fall through to rule-based hint */
        }
        break;
      }
    }
    if (!specialist) {
      const hintText = sy
        .filter((s) => !s.is_emergency_flagged)
        .map((s) => `${s.description} ${s.body_area ?? ""}`)
        .concat(remembered ? [remembered] : [])
        .join(" ");
      specialist = suggestSpecialistHint(
        hintText,
        calcAgeYears(activeMember.date_of_birth)
      );
    }

    const d: SummaryData = {
      preparedOn: new Date().toLocaleDateString("en-IN", { dateStyle: "long" }),
      profile: (profile.data as PatientProfile) ?? null,
      symptoms: sy,
      meds: md,
      allergies: (allergies.data ?? []) as SummaryData["allergies"],
      labs: lb,
      vitals: (vitals.data ?? []) as Vital[],
      photos: (photos.data ?? []) as SymptomPhoto[],
      lifestyle: (lifestyle.data ?? []) as LifestyleLog[],
      questions,
      specialist,
      labTrends: computeLabTrends((allLabs ?? []) as LabReport[]).map((t) => ({
        line: `${t.testName}: ${t.points.map((p) => `${p.value}`).join(" → ")} ${t.unit ?? ""} (${t.points.length} readings)`,
        indicator: t.indicator,
      })),
      rememberedInfo: remembered || null,
    };
    setData(d);

    const content = toMarkdown(
      activeMember.full_name,
      calcAgeYears(activeMember.date_of_birth),
      activeMember.gender,
      d
    );
    setMd(content);

    // Duplicate prevention: if nothing changed since the latest archived
    // summary (ignoring the date line), don't archive another identical copy.
    const latest = history[0];
    if (latest && normalizeForCompare(latest.content_md) === normalizeForCompare(content)) {
      setDedupNote(
        `No changes since your last summary (${new Date(latest.generated_at).toLocaleDateString("en-IN")}) — showing it without saving a duplicate copy.`
      );
      setBusy(false);
      return;
    }
    setDedupNote(null);
    await supabase.from("doctor_summaries").insert({
      family_member_id: id,
      title: `Visit summary — ${new Date().toLocaleDateString("en-IN")}`,
      content_md: content,
    });
    const { data: { user } } = await supabase.auth.getUser();
    if (user)
      await supabase.from("audit_logs").insert({
        user_id: user.id,
        action: "summary.generate",
        entity: "doctor_summaries",
      });
    setBusy(false);
    await loadHistory();
  }

  // Share via the device's native share sheet (WhatsApp, email, etc.);
  // falls back to copying the text. Shares the plain-text summary —
  // the family decides who receives their own health data.
  async function share() {
    if (!md || !activeMember) return;
    const payload = {
      title: `Doctor summary — ${activeMember.full_name}`,
      text: md,
    };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        return;
      }
      throw new Error("no-native-share");
    } catch {
      try {
        await navigator.clipboard.writeText(md);
        alert(
          "Summary copied to clipboard — paste it into WhatsApp, email, or any app. Remember: this is your family's health data; share only with people you trust."
        );
      } catch {
        alert("Could not share automatically. Use Print / Save as PDF instead.");
      }
    }
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  const age = calcAgeYears(activeMember.date_of_birth);

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader
          title="Doctor-Ready Summary"
          subtitle={`One compact document for ${activeMember.full_name}'s next doctor visit. Print it or save as PDF.`}
        />
      </div>

      <div className="no-print flex flex-wrap gap-2">
        <button className="btn-primary" onClick={generate} disabled={busy}>
          {busy ? "Preparing…" : "Generate fresh summary"}
        </button>
        {data && (
          <button className="btn-secondary" onClick={() => window.print()}>
            🖨 Print / Save as PDF
          </button>
        )}
        {data && (
          <button className="btn-secondary" onClick={share}>
            📤 Share
          </button>
        )}
      </div>

      {dedupNote && (
        <div className="no-print card border-sand-200 bg-sand-100 text-sm text-slate-600">
          ℹ️ {dedupNote}
        </div>
      )}

      {data && (
        <div className="no-print card border-calm-200 bg-calm-50/50 text-sm text-slate-700">
          {companionEncouragement("summary")}
        </div>
      )}

      {data && (
        <div className="no-print card space-y-3 border-sand-200 bg-sand-50/60">
          <label className="label" htmlFor="summary-remembered">
            Anything else you remembered?
          </label>
          <textarea
            id="summary-remembered"
            className="input bg-white"
            rows={3}
            value={rememberedInfo}
            onChange={(e) => setRememberedInfo(e.target.value)}
            placeholder="Add a detail you remembered after reading the summary, then rerun."
            disabled={busy}
          />
          <p className="text-xs text-slate-500">
            This updates the preparation summary. It does not diagnose or prescribe.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={generate}
            disabled={busy || !rememberedInfo.trim()}
          >
            Update and rerun
          </button>
        </div>
      )}

      {data && (
        <div className="card print-summary text-sm leading-relaxed text-slate-800">
          {/* Header */}
          <div className="print-block border-b border-sand-200 pb-3 mb-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-lg font-bold text-calm-900">
                Doctor Visit Summary — {activeMember.full_name}
              </h1>
              <span className="text-xs text-slate-500">
                Prepared {data.preparedOn}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Age {age ?? "—"} · {activeMember.gender ?? "—"} · Blood group{" "}
              {data.profile?.blood_group ?? "—"}
              {data.profile?.known_conditions?.length
                ? ` · Known conditions: ${data.profile.known_conditions.join(", ")}`
                : ""}
            </p>
          </div>

          {/* Allergies — first and impossible to miss */}
          <section className="print-block mb-4 rounded-lg border-2 border-red-200 bg-red-50 p-3 print:bg-white">
            <h2 className="font-bold text-red-800">ALLERGIES</h2>
            {data.allergies.length === 0 ? (
              <p className="text-slate-600">No known allergies recorded.</p>
            ) : (
              <ul className="list-disc pl-5">
                {data.allergies.map((a) => (
                  <li key={a.id} className="font-medium">
                    {a.allergen}
                    {a.severity ? ` (${a.severity})` : ""}
                    {a.reaction ? ` — ${a.reaction}` : ""}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <Section title="Current medicines">
            {data.meds.length === 0 ? (
              <p>None recorded.</p>
            ) : (
              <ul className="list-disc pl-5">
                {data.meds.map((m) => (
                  <li key={m.id}>
                    <span className="font-medium">
                      {m.name}
                      {m.dose ? ` ${m.dose}` : ""}
                    </span>
                    {m.frequency ? `, ${m.frequency}` : ""}
                    {m.purpose ? ` (for ${m.purpose})` : ""}
                    {m.started_on ? ` — since ${fmt(m.started_on)}` : ""}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Current concerns (in time order)">
            {data.symptoms.length === 0 ? (
              <p>None recorded recently.</p>
            ) : (
              <ul className="list-disc pl-5">
                {data.symptoms.map((s) => (
                  <li key={s.id}>
                    <span className="text-slate-500">
                      {fmt(s.started_at ?? s.created_at)}:
                    </span>{" "}
                    {s.description} (severity {s.severity ?? "?"}/10
                    {s.duration_text ? `, ${s.duration_text}` : ""}
                    {s.body_area ? `, ${s.body_area}` : ""})
                    {s.is_emergency_flagged && (
                      <span className="text-red-700 font-medium">
                        {" "}
                        — ⚠ flagged as possible emergency on entry
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Lab values outside reference range">
            {data.labs.flatMap((r) => (r.lab_observations ?? []).filter((o) => o.is_out_of_range)).length === 0 ? (
              <p>None in the recent reports below.</p>
            ) : (
              <ul className="list-disc pl-5">
                {data.labs.flatMap((r) =>
                  (r.lab_observations ?? [])
                    .filter((o) => o.is_out_of_range)
                    .map((o) => (
                      <li key={`${r.id}-${o.test_name}`} className="font-medium">
                        {o.test_name}: {o.value ?? "—"} {o.unit ?? ""}{" "}
                        <span className="font-normal text-slate-500">
                          (lab reference {o.reference_range ?? "—"}) — {r.report_name}, {fmt(r.report_date)}
                        </span>
                      </li>
                    ))
                )}
              </ul>
            )}
          </Section>

          <Section title="Recent lab reports">
            {data.labs.length === 0 ? (
              <p>No lab reports recorded.</p>
            ) : (
              data.labs.map((r) => (
                <div key={r.id} className="mb-2">
                  <p className="font-medium">
                    {r.report_name}
                    {r.lab_name ? ` (${r.lab_name})` : ""} — {fmt(r.report_date)}
                  </p>
                  <ul className="list-disc pl-5 text-slate-600">
                    {(r.lab_observations ?? []).map((o) => (
                      <li key={`${r.id}-${o.test_name}`}>
                        {o.test_name}: {o.value ?? "—"} {o.unit ?? ""}
                        {o.reference_range ? ` (ref ${o.reference_range})` : ""}
                        {o.is_out_of_range ? " ⚠" : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </Section>

          {data.labTrends.length > 0 && (
            <Section title="Lab trends (simple calculation, for discussion — not interpretation)">
              <ul className="list-disc pl-5">
                {data.labTrends.map((t, i) => (
                  <li key={i}>
                    {t.line} — <span className="font-medium">trend: {t.indicator}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="Recent vitals">
            {data.vitals.length === 0 ? (
              <p>None recorded.</p>
            ) : (
              <ul className="list-disc pl-5">
                {data.vitals.map((v) => {
                  const parts: string[] = [];
                  if (v.systolic_bp) parts.push(`BP ${v.systolic_bp}/${v.diastolic_bp}`);
                  if (v.pulse) parts.push(`pulse ${v.pulse}`);
                  if (v.spo2) parts.push(`SpO₂ ${v.spo2}%`);
                  if (v.blood_sugar_mgdl)
                    parts.push(`sugar ${v.blood_sugar_mgdl} mg/dL (${v.sugar_context ?? "random"})`);
                  if (v.weight_kg) parts.push(`weight ${v.weight_kg} kg`);
                  return (
                    <li key={v.id}>
                      <span className="text-slate-500">{fmt(v.measured_at)}:</span>{" "}
                      {parts.join(", ")}
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>

          {data.photos.length > 0 && (
            <Section title="Symptom photos on record">
              <ul className="list-disc pl-5">
                {data.photos.map((p) => (
                  <li key={p.id}>
                    <span className="text-slate-500">{fmt(p.taken_on)}:</span>{" "}
                    {p.caption ?? "photo"}{" "}
                    <span className="text-slate-500">
                      (stored privately in the app — can be shown on request)
                    </span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {data.lifestyle.length > 0 && (
            <Section title="Lifestyle notes (recent)">
              <ul className="list-disc pl-5">
                {data.lifestyle.map((lg) => {
                  const parts: string[] = [];
                  if (lg.sleep_hours != null) parts.push(`sleep ${lg.sleep_hours}h`);
                  if (lg.exercise_minutes != null) parts.push(`exercise ${lg.exercise_minutes}min`);
                  if (lg.water_glasses != null) parts.push(`water ${lg.water_glasses} glasses`);
                  if (lg.stress_level != null) parts.push(`stress ${lg.stress_level}/5`);
                  if (lg.diet_notes) parts.push(lg.diet_notes);
                  return (
                    <li key={lg.id}>
                      <span className="text-slate-500">{fmt(lg.log_date)}:</span>{" "}
                      {parts.join(", ")}
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}

          {data.rememberedInfo && (
            <Section title="Additional remembered information">
              <p>{data.rememberedInfo}</p>
            </Section>
          )}

          <Section title="Questions to ask the doctor">
            <ul className="list-disc pl-5">
              {data.questions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </Section>

          {data.specialist && (
            <Section title="Suggested specialist to consider (preliminary)">
              <p>
                <span className="font-medium">{data.specialist.type}</span> —{" "}
                {data.specialist.reason}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                This is a preliminary, rule-based suggestion from the app — not a
                referral or a diagnosis. A General Physician can always guide the
                right direction.
              </p>
            </Section>
          )}

          <div className="print-block mt-4 border-t border-sand-200 pt-3 text-xs text-slate-500">
            <p className="font-medium">
              For doctor review only — not a diagnosis.
            </p>
            <p>{DISCLAIMER}</p>
            <p className="mt-1">
              Compiled by the patient&apos;s family using HealthAgent Hub India
              from self-recorded data. Please verify critical details (allergies,
              medicines, doses) with the patient. {activeMember.full_name} ·{" "}
              {data.preparedOn}
            </p>
          </div>
        </div>
      )}

      {!data && history.length > 0 && (
        <div className="no-print space-y-3">
          <h2 className="font-semibold text-calm-800">Previous summaries</h2>
          {history.map((h) => (
            <details key={h.id} className="card">
              <summary className="cursor-pointer text-sm font-medium">
                {h.title} ·{" "}
                <span className="text-slate-400">
                  {new Date(h.generated_at).toLocaleString("en-IN")}
                </span>
              </summary>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-600 mt-3">
                {h.content_md}
              </pre>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="print-block mb-4">
      <h2 className="font-semibold text-calm-800 border-b border-sand-100 mb-1 pb-0.5">
        {title}
      </h2>
      <div className="text-slate-700">{children}</div>
    </section>
  );
}
