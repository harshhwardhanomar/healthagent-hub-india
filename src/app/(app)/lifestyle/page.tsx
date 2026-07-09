"use client";

// Lifestyle Logs v1 (mission M-010). Optional, non-judgmental daily notes.
// The existing lifestyle_logs table is the contract (NO schema change):
// sleep/water/exercise/stress use their real columns; mood, bowel, smoking,
// alcohol, cycle notes are stored as clearly-labeled text inside diet_notes
// (same no-schema pattern as photo metadata — gap recorded for a schema mission).

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { Habits, LifestyleLog } from "@/lib/types";
import { companionEncouragement } from "@/lib/council/companion";
import { Bi } from "@/lib/i18n";
import SectionIcon from "@/components/SectionIcon";
import EmptyState from "@/components/EmptyState";

const MOODS = ["calm", "okay", "stressed", "low", "irritable"];
const BOWEL = ["normal", "constipated", "loose"];

export default function LifestylePage() {
  const { activeMember } = useMember();
  const [logs, setLogs] = useState<LifestyleLog[]>([]);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [f, setF] = useState({
    log_date: new Date().toISOString().slice(0, 10),
    sleep_hours: "",
    stress_level: "",
    water_glasses: "",
    exercise_minutes: "",
    food: "",
    smoking: "",
    alcohol: "",
    tobacco: "",
    weed: "",
    mood: "",
    bowel: "",
    cycle: "",
  });

  const isFemale = (activeMember?.gender ?? "").toLowerCase().startsWith("f");
  const [habits, setHabits] = useState<Habits | null>(null);

  // A habit question only appears in the daily log if the profile says the
  // habit exists (founder rule: never ask everyone about smoking/alcohol daily).
  const hasHabit = (k: keyof Habits) => {
    const v = habits?.[k];
    return v === "occasionally" || v === "daily";
  };

  async function load() {
    if (!activeMember) return;
    const supabase = createClient();
    const [{ data }, { data: profile }] = await Promise.all([
      supabase
        .from("lifestyle_logs")
        .select("*")
        .eq("family_member_id", activeMember.id)
        .order("log_date", { ascending: false })
        .limit(30),
      supabase
        .from("patient_profiles")
        .select("habits")
        .eq("family_member_id", activeMember.id)
        .maybeSingle(),
    ]);
    setLogs((data as LifestyleLog[]) ?? []);
    setHabits(((profile as { habits?: Habits } | null)?.habits) ?? null);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember) return;
    setBusy(true);
    // Labeled, human-readable extras — flows into the doctor summary as-is.
    const extras = [
      f.food && `food: ${f.food}`,
      f.mood && `mood: ${f.mood}`,
      f.bowel && `bowel: ${f.bowel}`,
      f.smoking && `smoking: ${f.smoking}`,
      f.alcohol && `alcohol: ${f.alcohol}`,
      f.tobacco && `tobacco: ${f.tobacco}`,
      f.weed && `weed/other: ${f.weed}`,
      f.cycle && `cycle: ${f.cycle}`,
    ]
      .filter(Boolean)
      .join(" · ");
    const supabase = createClient();
    await supabase.from("lifestyle_logs").insert({
      family_member_id: activeMember.id,
      log_date: f.log_date,
      sleep_hours: f.sleep_hours ? +f.sleep_hours : null,
      stress_level: f.stress_level ? +f.stress_level : null,
      water_glasses: f.water_glasses ? +f.water_glasses : null,
      exercise_minutes: f.exercise_minutes ? +f.exercise_minutes : null,
      diet_notes: extras || null,
    });
    const { data: { user } } = await supabase.auth.getUser();
    if (user)
      await supabase.from("audit_logs").insert({
        user_id: user.id,
        action: "lifestyle.create",
        entity: "lifestyle_logs",
      });
    setF({ ...f, sleep_hours: "", stress_level: "", water_glasses: "", exercise_minutes: "", food: "", smoking: "", alcohol: "", tobacco: "", weed: "", mood: "", bowel: "", cycle: "" });
    setSaved(true);
    setBusy(false);
    await load();
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  const sel = (key: keyof typeof f, options: string[], label: React.ReactNode) => (
    <div>
      <label className="label">{label}</label>
      <select
        className="input"
        value={f[key]}
        onChange={(e) => setF({ ...f, [key]: e.target.value })}
      >
        <option value="">— skip —</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lifestyle Log"
        section="lifestyle"
        subtitle={`Optional daily notes for ${activeMember.full_name}. Everything is skippable — record what feels useful, no judgment.`}
      />

      {saved && (
        <div className="card flex max-w-3xl items-start gap-3 border-calm-200 bg-calm-50/50 text-sm text-slate-700">
          🤗 {companionEncouragement("entry")}
        </div>
      )}

      <form onSubmit={save} className="card max-w-3xl space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="label"><Bi k="life.date" /></label>
            <input type="date" className="input" value={f.log_date}
              onChange={(e) => setF({ ...f, log_date: e.target.value })} required />
          </div>
          <div>
            <label className="label"><Bi k="life.sleep" /></label>
            <input type="number" step="0.5" min="0" max="24" className="input"
              value={f.sleep_hours} onChange={(e) => setF({ ...f, sleep_hours: e.target.value })} placeholder="7.5" />
          </div>
          <div>
            <label className="label"><Bi k="life.water" /></label>
            <input type="number" min="0" max="30" className="input"
              value={f.water_glasses} onChange={(e) => setF({ ...f, water_glasses: e.target.value })} placeholder="8" />
          </div>
          <div>
            <label className="label"><Bi k="life.exercise" /></label>
            <input type="number" min="0" max="600" className="input"
              value={f.exercise_minutes} onChange={(e) => setF({ ...f, exercise_minutes: e.target.value })} placeholder="20" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {sel("stress_level", ["1", "2", "3", "4", "5"], <Bi k="life.stress" />)}
          {sel("mood", MOODS, <Bi k="life.mood" />)}
          {sel("bowel", BOWEL, <Bi k="life.bowel" />)}
          {hasHabit("smoking") &&
            sel("smoking", ["none", "less than usual", "as usual", "more than usual"], <Bi k="life.smoking" />)}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {hasHabit("alcohol") &&
            sel("alcohol", ["none", "less than usual", "as usual", "more than usual"], <Bi k="life.alcohol" />)}
          {hasHabit("tobacco") &&
            sel("tobacco", ["none", "less than usual", "as usual", "more than usual"], <Bi k="life.tobacco" />)}
          {hasHabit("weed") &&
            sel("weed", ["none", "less than usual", "as usual", "more than usual"], <Bi k="life.weed" />)}
          <div>
            <label className="label"><Bi k="life.food" /></label>
            <input className="input" value={f.food}
              onChange={(e) => setF({ ...f, food: e.target.value })}
              placeholder="e.g. normal meals, heavy dinner" />
          </div>
        </div>
        {isFemale && (
          <div>
            <label className="label"><Bi k="life.cycle" /></label>
            <input className="input" value={f.cycle}
              onChange={(e) => setF({ ...f, cycle: e.target.value })}
              placeholder="e.g. day 2, mild cramps" />
          </div>
        )}
        <button className="btn-primary" disabled={busy}>
          {busy ? "Saving…" : <Bi k="life.save" />}
        </button>
        <p className="text-xs text-slate-400">
          These notes are context for doctor visits — the app records, it never
          judges and never diagnoses.
        </p>
      </form>

      <div className="space-y-2 max-w-3xl">
        <h2 className="font-semibold text-calm-800">Recent notes</h2>
        {logs.length === 0 && (
          <p className="text-sm text-slate-500">
            No lifestyle notes yet — even one line a day builds useful context.
          </p>
        )}
        {logs.map((lg) => {
          const parts = [
            lg.sleep_hours != null && `sleep ${lg.sleep_hours}h`,
            lg.stress_level != null && `stress ${lg.stress_level}/5`,
            lg.water_glasses != null && `water ${lg.water_glasses}`,
            lg.exercise_minutes != null && `exercise ${lg.exercise_minutes}min`,
            lg.diet_notes,
          ].filter(Boolean);
          return (
            <div key={lg.id} className="card py-3 text-sm">
              <span className="text-xs text-slate-400 mr-2">
                {new Date(lg.log_date).toLocaleDateString("en-IN")}
              </span>
              <span className="text-slate-700">{parts.join(" · ") || "—"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
