"use client";

// Meal logger (founder request 2026-07-10): photo + fast food search + portion
// steppers + auto-computed approximate macros + timestamp, saved into the
// existing lifestyle_logs.diet_notes column as a readable, parseable line
// (NO schema change). Confirmation-first: the user sees every number before
// saving, and every number carries the estimate disclaimer.
//
// The meal photo goes to the existing private storage bucket under the
// user's own folder (same RLS-scoped path pattern as symptom photos). A
// dedicated meals bucket/table is a later schema mission.

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  FoodItem,
  MealItemEntry,
  NUTRITION_DISCLAIMER,
  formatMealNote,
  mealTotals,
  searchFoods,
} from "@/lib/nutrition/indianFoods";

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack", "drink"] as const;

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function MealLogger({
  memberId,
  onSaved,
}: {
  memberId: string;
  onSaved: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FoodItem[]>([]);
  const [items, setItems] = useState<MealItemEntry[]>([]);
  const [mealType, setMealType] = useState<(typeof MEAL_TYPES)[number]>("lunch");
  const [time, setTime] = useState(nowTime());
  const [logDate, setLogDate] = useState(new Date().toISOString().slice(0, 10));
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setResults(searchFoods(query)), 150);
    return () => clearTimeout(t);
  }, [query]);

  function addFood(food: FoodItem) {
    setItems((cur) => {
      const existing = cur.find((i) => i.food.id === food.id);
      if (existing)
        return cur.map((i) => (i.food.id === food.id ? { ...i, qty: i.qty + 1 } : i));
      return [...cur, { food, qty: 1 }];
    });
    setQuery("");
    setResults([]);
    searchRef.current?.focus();
  }

  function setQty(id: string, qty: number) {
    setItems((cur) =>
      qty <= 0 ? cur.filter((i) => i.food.id !== id) : cur.map((i) => (i.food.id === id ? { ...i, qty } : i))
    );
  }

  const totals = mealTotals(items);

  async function save() {
    if (items.length === 0) return;
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      return;
    }

    let photoPath: string | null = null;
    if (photo) {
      const path = `${user.id}/${memberId}/meals/${Date.now()}-${photo.name}`;
      const { error: upErr } = await supabase.storage.from("symptom-photos").upload(path, photo);
      if (upErr) {
        setError(`Photo upload failed (${upErr.message}) — the meal can still be saved without it.`);
      } else {
        photoPath = path;
      }
    }

    const { error: insErr } = await supabase.from("lifestyle_logs").insert({
      family_member_id: memberId,
      log_date: logDate,
      diet_notes: formatMealNote(mealType, time, items, photoPath),
    });
    if (insErr) {
      setError(`Could not save the meal: ${insErr.message}`);
      setBusy(false);
      return;
    }
    await supabase.from("audit_logs").insert({
      user_id: user.id,
      action: "lifestyle.meal",
      entity: "lifestyle_logs",
    });
    setItems([]);
    setPhoto(null);
    setTime(nowTime());
    setBusy(false);
    onSaved();
  }

  return (
    <div className="card max-w-3xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-calm-900">Log a meal</h2>
        <span className="text-xs text-slate-400">2 taps: search the dish, save</span>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div>
          <label className="label">Meal</label>
          <select
            className="input capitalize"
            value={mealType}
            onChange={(e) => setMealType(e.target.value as (typeof MEAL_TYPES)[number])}
          >
            {MEAL_TYPES.map((m) => (
              <option key={m} value={m} className="capitalize">
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Date</label>
          <input type="date" className="input" value={logDate} onChange={(e) => setLogDate(e.target.value)} />
        </div>
        <div>
          <label className="label">Time</label>
          <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <div>
          <label className="label">Photo (optional)</label>
          <label className="btn-secondary block cursor-pointer text-center text-xs">
            {photo ? "✓ Photo added" : "Upload / camera"}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
      </div>

      <div className="relative">
        <label className="label">What did you have?</label>
        <input
          ref={searchRef}
          className="input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type 2-3 letters… e.g. rot, dal, chai, bir"
        />
        {results.length > 0 && (
          <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-lift">
            {results.map((f) => (
              <button
                key={f.id}
                type="button"
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-calm-50"
                onClick={() => addFood(f)}
              >
                <span>
                  <span className="font-semibold text-slate-800">{f.name}</span>
                  <span className="ml-2 text-xs text-slate-400">{f.serving}</span>
                </span>
                <span className="shrink-0 text-xs font-medium text-slate-500">~{f.kcal} kcal</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="space-y-2">
          {items.map(({ food, qty }) => (
            <div
              key={food.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-surface-muted px-3 py-2 text-sm"
            >
              <div className="min-w-0">
                <div className="truncate font-semibold text-slate-800">{food.name}</div>
                <div className="text-xs text-slate-400">
                  {food.serving} · ~{Math.round(food.kcal * qty)} kcal
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label={`Less ${food.name}`}
                  className="grid h-7 w-7 place-items-center rounded-full border border-sand-200 font-semibold text-slate-600 hover:bg-sand-50"
                  onClick={() => setQty(food.id, qty - 1)}
                >
                  −
                </button>
                <span className="w-6 text-center font-semibold text-slate-800">{qty}</span>
                <button
                  type="button"
                  aria-label={`More ${food.name}`}
                  className="grid h-7 w-7 place-items-center rounded-full border border-sand-200 font-semibold text-slate-600 hover:bg-sand-50"
                  onClick={() => setQty(food.id, qty + 1)}
                >
                  +
                </button>
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-calm-100 bg-calm-50/60 px-4 py-3">
            <div className="text-sm font-semibold text-calm-900">
              ~{Math.round(totals.kcal)} kcal
              <span className="ml-3 text-xs font-medium text-slate-500">
                P {Math.round(totals.protein_g)}g · C {Math.round(totals.carbs_g)}g · F{" "}
                {Math.round(totals.fat_g)}g
              </span>
            </div>
            <button type="button" className="btn-primary" disabled={busy} onClick={save}>
              {busy ? "Saving…" : "Save meal"}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-alert-soft px-3 py-2 text-sm text-alert-strong">{error}</p>
      )}
      <p className="text-xs text-slate-400">{NUTRITION_DISCLAIMER}</p>
    </div>
  );
}
