"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import {
  DISCLAIMER,
  DoctorSummary,
  Symptom,
  Medication,
  Allergy,
  LabReport,
  Vital,
} from "@/lib/types";

function calcAge(dob: string | null): string {
  if (!dob) return "—";
  const diff = Date.now() - new Date(dob).getTime();
  return `${Math.floor(diff / (365.25 * 24 * 3600 * 1000))} years`;
}

export default function SummaryPage() {
  const { activeMember } = useMember();
  const [summary, setSummary] = useState<string | null>(null);
  const [history, setHistory] = useState<DoctorSummary[]>([]);
  const [busy, setBusy] = useState(false);

  async function loadHistory() {
    if (!activeMember) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("doctor_summaries")
      .select("*")
      .eq("family_member_id", activeMember.id)
      .order("generated_at", { ascending: false })
      .limit(5);
    setHistory((data as DoctorSummary[]) ?? []);
  }

  useEffect(() => {
    setSummary(null);
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  async function generate() {
    if (!activeMember) return;
    setBusy(true);
    const supabase = createClient();
    const id = activeMember.id;

    const [profile, symptoms, meds, allergies, labs, vitals] =
      await Promise.all([
        supabase.from("patient_profiles").select("*").eq("family_member_id", id).maybeSingle(),
        supabase.from("symptoms").select("*").eq("family_member_id", id).order("created_at", { ascending: false }).limit(10),
        supabase.from("medications").select("*").eq("family_member_id", id).eq("is_active", true),
        supabase.from("allergies").select("*").eq("family_member_id", id),
        supabase.from("lab_reports").select("*, lab_observations(*)").eq("family_member_id", id).order("report_date", { ascending: false }).limit(3),
        supabase.from("vitals").select("*").eq("family_member_id", id).order("measured_at", { ascending: false }).limit(3),
      ]);

    const p = profile.data;
    const lines: string[] = [];
    lines.push(`# Doctor Visit Summary — ${activeMember.full_name}`);
    lines.push(`Prepared on ${new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}`);
    lines.push("");
    lines.push("## Patient");
    lines.push(`- Age: ${calcAge(activeMember.date_of_birth)} · Gender: ${activeMember.gender ?? "—"} · Blood group: ${p?.blood_group ?? "—"}`);
    if (p?.height_cm || p?.weight_kg)
      lines.push(`- Height: ${p?.height_cm ?? "—"} cm · Weight: ${p?.weight_kg ?? "—"} kg`);
    if (p?.known_conditions?.length)
      lines.push(`- Known conditions: ${p.known_conditions.join(", ")}`);

    lines.push("");
    lines.push("## Current concerns (recent symptoms)");
    const sy = (symptoms.data ?? []) as Symptom[];
    if (sy.length === 0) lines.push("- None recorded recently.");
    sy.forEach((s) =>
      lines.push(
        `- ${s.description} (severity ${s.severity ?? "?"}/10${s.duration_text ? `, ${s.duration_text}` : ""}${s.body_area ? `, ${s.body_area}` : ""}${s.triggers ? `; triggers: ${s.triggers}` : ""})`
      )
    );

    lines.push("");
    lines.push("## Current medicines");
    const md = (meds.data ?? []) as Medication[];
    if (md.length === 0) lines.push("- None.");
    md.forEach((m) =>
      lines.push(`- ${m.name}${m.dose ? ` ${m.dose}` : ""}${m.frequency ? `, ${m.frequency}` : ""}${m.purpose ? ` (for ${m.purpose})` : ""}`)
    );

    lines.push("");
    lines.push("## Allergies");
    const al = (allergies.data ?? []) as Allergy[];
    if (al.length === 0) lines.push("- No known allergies recorded.");
    al.forEach((a) =>
      lines.push(`- ${a.allergen} (${a.severity ?? "?"}${a.reaction ? ` — ${a.reaction}` : ""})`)
    );

    lines.push("");
    lines.push("## Recent lab values");
    const lb = (labs.data ?? []) as LabReport[];
    if (lb.length === 0) lines.push("- No lab reports recorded.");
    lb.forEach((r) => {
      lines.push(`- ${r.report_name}${r.report_date ? ` (${new Date(r.report_date).toLocaleDateString("en-IN")})` : ""}:`);
      (r.lab_observations ?? []).forEach((o) =>
        lines.push(`    - ${o.test_name}: ${o.value ?? "—"} ${o.unit ?? ""}${o.reference_range ? ` (normal ${o.reference_range})` : ""}${o.is_out_of_range ? " ⚠ outside range" : ""}`)
      );
    });

    lines.push("");
    lines.push("## Recent vitals");
    const vt = (vitals.data ?? []) as Vital[];
    if (vt.length === 0) lines.push("- None recorded.");
    vt.forEach((v) => {
      const parts = [];
      if (v.systolic_bp) parts.push(`BP ${v.systolic_bp}/${v.diastolic_bp}`);
      if (v.pulse) parts.push(`pulse ${v.pulse}`);
      if (v.spo2) parts.push(`SpO₂ ${v.spo2}%`);
      if (v.blood_sugar_mgdl) parts.push(`sugar ${v.blood_sugar_mgdl} mg/dL (${v.sugar_context ?? "random"})`);
      lines.push(`- ${new Date(v.measured_at).toLocaleDateString("en-IN")}: ${parts.join(", ")}`);
    });

    lines.push("");
    lines.push("## Questions to ask the doctor");
    lines.push("- What could commonly explain these symptoms?");
    lines.push("- Are any tests or measurements needed?");
    lines.push("- Should any medicine dose or timing change?");
    lines.push("- What warning signs mean we should return sooner?");
    lines.push("");
    lines.push(`---`);
    lines.push(`_${DISCLAIMER}_`);

    const content = lines.join("\n");
    setSummary(content);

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

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader
          title="Doctor-Ready Summary"
          subtitle={`One clean page for ${activeMember.full_name}'s next doctor visit. Print it or show it on your phone.`}
        />
      </div>

      <div className="no-print flex flex-wrap gap-2">
        <button className="btn-primary" onClick={generate} disabled={busy}>
          {busy ? "Preparing…" : "📄 Generate fresh summary"}
        </button>
        {summary && (
          <button className="btn-secondary" onClick={() => window.print()}>
            🖨 Print / Save as PDF
          </button>
        )}
      </div>

      {summary && (
        <div className="card">
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
            {summary}
          </pre>
        </div>
      )}

      {!summary && history.length > 0 && (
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
