"use client";

// Lifestyle Logs v1 (mission M-010). Optional, non-judgmental daily notes.
// The existing lifestyle_logs table is the contract (NO schema change):
// sleep/water/exercise/stress use their real columns; mood, bowel, smoking,
// alcohol, cycle notes are stored as clearly-labeled text inside diet_notes
// (same no-schema pattern as photo metadata — gap recorded for a schema mission).

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { Habits, LifestyleLog } from "@/lib/types";
import { companionEncouragement } from "@/lib/council/companion";
import { Bi } from "@/lib/i18n";
import GoalRings from "@/components/GoalRings";
import MealLogger from "@/components/MealLogger";
import { NUTRITION_DISCLAIMER, parseMealNote } from "@/lib/nutrition/indianFoods";

const MOODS = ["calm", "okay", "stressed", "low", "irritable"];
const BOWEL = ["normal", "constipated", "loose"];

// Neutral defaults shown until the user sets their own targets in Profile.
// These are common general reference points, not recommendations.
const DEFAULT_GOALS = {
  kcal: 2000,
  protein_g: 60,
  water_glasses: 8,
  exercise_minutes: 30,
};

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

  // ── Today's progress rings ────────────────────────────────────────────
  const today = new Date().toISOString().slice(0, 10);
  const todayLogs = logs.filter((lg) => lg.log_date === today);
  const todayMeals = todayLogs
    .map((lg) => parseMealNote(lg.diet_notes))
    .filter((m): m is NonNullable<typeof m> => m !== null);
  const consumed = {
    kcal: todayMeals.reduce((a, m) => a + m.kcal, 0),
    protein_g: todayMeals.reduce((a, m) => a + m.protein_g, 0),
    water: todayLogs.reduce((a, lg) => a + (lg.water_glasses ?? 0), 0),
    exercise: todayLogs.reduce((a, lg) => a + (lg.exercise_minutes ?? 0), 0),
  };
  const goals = habits?.goals ?? {};
  const goalsUnset =
    !goals.kcal && !goals.protein_g && !goals.water_glasses && !goals.exercise_minutes;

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

      {/* Today at a glance — consumed vs personal goals (founder request). */}
      <div className="card max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight text-calm-900">Today</h2>
          <Link href="/profile" className="text-xs font-semibold text-calm-700 underline">
            {goalsUnset ? "Set your daily goals in Profile" : "Adjust goals"}
          </Link>
        </div>
        <GoalRings
          rings={[
            { label: "Calories", value: consumed.kcal, goal: goals.kcal ?? DEFAULT_GOALS.kcal, unit: "kcal", color: "#D98F3A" },
            { label: "Protein", value: consumed.protein_g, goal: goals.protein_g ?? DEFAULT_GOALS.protein_g, unit: "g", color: "#2F5D7C" },
            { label: "Water", value: consumed.water, goal: goals.water_glasses ?? DEFAULT_GOALS.water_glasses, unit: "glasses", color: "#5f8dab" },
            { label: "Move", value: consumed.exercise, goal: goals.exercise_minutes ?? DEFAULT_GOALS.exercise_minutes, unit: "min", color: "#4E9A6E" },
          ]}
        />
        <p className="text-xs text-slate-400">
          {goalsUnset && "Showing common reference targets until you set your own. "}
          {NUTRITION_DISCLAIMER}
        </p>
      </div>

      <MealLogger memberId={activeMember.id} onSaved={load} />

      <form onSubmit={save} className="card max-w-3xl space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-calm-900">Daily notes</h2>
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
          const meal = parseMealNote(lg.diet_notes);
          if (meal) {
            return (
              <div key={lg.id} className="card flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <div className="truncate font-medium text-slate-800">
                    <span className="capitalize">{meal.mealType}</span>
                    <span className="ml-1.5 text-xs font-normal text-slate-400">
                      {new Date(lg.log_date).toLocaleDateString("en-IN")} · {meal.time}
                      {meal.photoPath && " · 📷"}
                    </span>
                  </div>
                  <div className="truncate text-xs text-slate-500">{meal.items}</div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-semibold text-calm-800">~{meal.kcal} kcal</div>
                  <div className="text-[11px] text-slate-400">
                    P {meal.protein_g} · C {meal.carbs_g} · F {meal.fat_g}
                  </div>
                </div>
              </div>
            );
          }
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
