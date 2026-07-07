// Health Timeline aggregation layer (missions M-001/M-002).
// The timeline is a DERIVED view over existing vault tables — never a stored copy.
// Why: a duplicate "timeline table" would drift from the truth (see docs/architecture/health-timeline.md, ADR-001).

import { createClient } from "@/lib/supabase/client";
import {
  Symptom,
  Medication,
  Allergy,
  LabReport,
  Vital,
  SymptomPhoto,
  DoctorSummary,
} from "@/lib/types";

export type TimelineEventType =
  | "symptom"
  | "medicine"
  | "allergy"
  | "lab"
  | "vital"
  | "photo"
  | "lifestyle"
  | "summary";

export type TimelineEvent = {
  id: string;
  type: TimelineEventType;
  /** ISO date string; null means the record has no usable date (shown in an "Undated" bucket). */
  date: string | null;
  title: string;
  details: string;
  /** Optional severity/status label, e.g. "7/10", "Active", "2 outside range". */
  badge: string | null;
  /** Visual weight of the badge. "alert" is reserved for emergency-flagged entries. */
  badgeTone: "alert" | "strong" | "neutral" | null;
};

export const TIMELINE_TYPES: {
  type: TimelineEventType;
  label: string;
  icon: string;
}[] = [
  { type: "symptom", label: "Symptoms", icon: "📝" },
  { type: "medicine", label: "Medicines", icon: "💊" },
  { type: "allergy", label: "Allergies", icon: "🌼" },
  { type: "lab", label: "Labs", icon: "🧪" },
  { type: "vital", label: "Vitals", icon: "🫀" },
  { type: "photo", label: "Photos", icon: "📷" },
  { type: "lifestyle", label: "Lifestyle", icon: "🌙" },
  { type: "summary", label: "Doctor summaries", icon: "📄" },
];

function joinParts(parts: (string | null | undefined)[], sep = " · "): string {
  return parts.filter(Boolean).join(sep);
}

function fmtDate(d: string | null | undefined): string | null {
  return d ?? null;
}

/**
 * Fetches everything for one member and merges it into a single chronological list.
 * All queries go through the authenticated client — RLS enforces family scoping.
 */
export async function fetchTimelineEvents(
  memberId: string
): Promise<TimelineEvent[]> {
  const supabase = createClient();
  const eq = (table: string, select = "*") =>
    supabase.from(table).select(select).eq("family_member_id", memberId);

  const [symptoms, meds, allergies, labs, vitals, photos, summaries, lifestyle] =
    await Promise.all([
      eq("symptoms"),
      eq("medications"),
      eq("allergies"),
      eq("lab_reports", "*, lab_observations(*)"),
      eq("vitals"),
      eq("symptom_photos"),
      eq("doctor_summaries"),
      eq("lifestyle_logs"),
    ]);

  const events: TimelineEvent[] = [];

  ((symptoms.data as unknown as Symptom[]) ?? []).forEach((s) => {
    events.push({
      id: s.id,
      type: "symptom",
      date: fmtDate(s.started_at ?? s.created_at),
      title: s.description,
      details: joinParts([
        s.body_area,
        s.duration_text,
        s.triggers ? `triggers: ${s.triggers}` : null,
      ]),
      badge: s.is_emergency_flagged
        ? "⚠ emergency flagged"
        : s.severity != null
          ? `severity ${s.severity}/10`
          : null,
      badgeTone: s.is_emergency_flagged
        ? "alert"
        : s.severity != null && s.severity >= 7
          ? "strong"
          : "neutral",
    });
  });

  ((meds.data as unknown as Medication[]) ?? []).forEach((m) => {
    events.push({
      id: m.id,
      type: "medicine",
      date: fmtDate(m.started_on),
      title: joinParts([m.name, m.dose], " "),
      details: joinParts([
        m.frequency,
        m.purpose ? `for ${m.purpose}` : null,
        m.prescribed_by ? `prescribed by ${m.prescribed_by}` : null,
      ]),
      badge: m.is_active ? "Active" : "Past",
      badgeTone: m.is_active ? "strong" : "neutral",
    });
  });

  ((allergies.data as unknown as Allergy[]) ?? []).forEach((a) => {
    events.push({
      id: a.id,
      type: "allergy",
      date: fmtDate(a.noted_on),
      title: `Allergy: ${a.allergen}`,
      details: joinParts([a.category, a.reaction]),
      badge: a.severity,
      badgeTone: "strong",
    });
  });

  ((labs.data as unknown as LabReport[]) ?? []).forEach((r) => {
    const obs = r.lab_observations ?? [];
    const flagged = obs.filter((o) => o.is_out_of_range).length;
    const preview = obs
      .slice(0, 3)
      .map((o) => `${o.test_name}: ${o.value ?? "—"} ${o.unit ?? ""}`.trim())
      .join(", ");
    events.push({
      id: r.id,
      type: "lab",
      date: fmtDate(r.report_date),
      title: joinParts([r.report_name, r.lab_name], " — "),
      details: joinParts(
        [preview, obs.length > 3 ? `+${obs.length - 3} more` : null],
        " "
      ),
      badge:
        flagged > 0
          ? `${flagged} outside range`
          : obs.length > 0
            ? `${obs.length} values`
            : null,
      badgeTone: flagged > 0 ? "strong" : "neutral",
    });
  });

  ((vitals.data as unknown as Vital[]) ?? []).forEach((v) => {
    const parts: string[] = [];
    if (v.systolic_bp) parts.push(`BP ${v.systolic_bp}/${v.diastolic_bp}`);
    if (v.pulse) parts.push(`pulse ${v.pulse}`);
    if (v.spo2) parts.push(`SpO₂ ${v.spo2}%`);
    if (v.blood_sugar_mgdl)
      parts.push(`sugar ${v.blood_sugar_mgdl} mg/dL (${v.sugar_context ?? "random"})`);
    if (v.weight_kg) parts.push(`weight ${v.weight_kg} kg`);
    events.push({
      id: v.id,
      type: "vital",
      date: fmtDate(v.measured_at),
      title: "Vitals check",
      details: parts.join(", "),
      badge: null,
      badgeTone: null,
    });
  });

  ((photos.data as unknown as SymptomPhoto[]) ?? []).forEach((p) => {
    events.push({
      id: p.id,
      type: "photo",
      date: fmtDate(p.taken_on),
      title: p.caption ?? "Symptom photo",
      details: "Photo saved in private storage (see Symptom Photos)",
      badge: null,
      badgeTone: null,
    });
  });

  ((summaries.data as unknown as DoctorSummary[]) ?? []).forEach((d) => {
    events.push({
      id: d.id,
      type: "summary",
      date: fmtDate(d.generated_at),
      title: d.title,
      details: "Doctor-ready summary generated",
      badge: null,
      badgeTone: null,
    });
  });

  ((lifestyle.data as unknown as import("@/lib/types").LifestyleLog[]) ?? []).forEach((lg) => {
    const parts = [
      lg.sleep_hours != null ? `sleep ${lg.sleep_hours}h` : null,
      lg.stress_level != null ? `stress ${lg.stress_level}/5` : null,
      lg.exercise_minutes != null ? `exercise ${lg.exercise_minutes}min` : null,
      lg.diet_notes,
    ].filter(Boolean);
    events.push({
      id: lg.id,
      type: "lifestyle",
      date: lg.log_date ?? lg.created_at,
      title: "Lifestyle note",
      details: parts.join(" · "),
      badge: null,
      badgeTone: null,
    });
  });

  // Newest first. Undated events sink to the bottom (a visible bucket, not hidden —
  // an undated health fact is an entry-flow bug we want to notice).
  // Tiebreak on type+id so re-renders never reorder equal dates.
  events.sort((a, b) => {
    if (a.date === null && b.date === null)
      return a.type === b.type ? a.id.localeCompare(b.id) : a.type.localeCompare(b.type);
    if (a.date === null) return 1;
    if (b.date === null) return -1;
    const cmp = new Date(b.date).getTime() - new Date(a.date).getTime();
    if (cmp !== 0) return cmp;
    return a.type === b.type ? a.id.localeCompare(b.id) : a.type.localeCompare(b.type);
  });

  return events;
}
