"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { PatientProfile } from "@/lib/types";
import { Bi } from "@/lib/i18n";

const EMPTY: Omit<PatientProfile, "family_member_id"> = {
  blood_group: "",
  height_cm: null,
  weight_kg: null,
  known_conditions: [],
  emergency_contact_name: "",
  emergency_contact_phone: "",
  preferred_language: "English",
  city: "",
  state: "",
  habits: { diet: "", smoking: "", alcohol: "", tobacco: "", weed: "", other: "", goals: {} },
};

// Daily goal fields (founder request 2026-07-10): asked here in Profile so the
// Lifestyle page rings can show consumed vs. personal target. Optional, and
// purely the user's own numbers — the app never prescribes targets.
const GOAL_FIELDS = [
  { key: "kcal", label: "Calories / day (kcal)", placeholder: "2000" },
  { key: "protein_g", label: "Protein / day (g)", placeholder: "60" },
  { key: "water_glasses", label: "Water / day (glasses)", placeholder: "8" },
  { key: "exercise_minutes", label: "Exercise / day (min)", placeholder: "30" },
  { key: "sleep_hours", label: "Sleep / night (hours)", placeholder: "7.5" },
] as const;

const FREQ = ["never", "occasionally", "daily"] as const;

export default function ProfilePage() {
  const { activeMember } = useMember();
  const [form, setForm] = useState(EMPTY);
  const [conditionsText, setConditionsText] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!activeMember) return;
    const supabase = createClient();
    supabase
      .from("patient_profiles")
      .select("*")
      .eq("family_member_id", activeMember.id)
      .maybeSingle()
      .then(({ data }: { data: PatientProfile | null }) => {
        if (data) {
          setForm({ ...EMPTY, ...data });
          setConditionsText((data.known_conditions ?? []).join(", "));
        } else {
          setForm(EMPTY);
          setConditionsText("");
        }
      });
  }, [activeMember]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember) return;
    setBusy(true);
    const supabase = createClient();
    const payload = {
      ...form,
      family_member_id: activeMember.id,
      known_conditions: conditionsText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      height_cm: form.height_cm || null,
      weight_kg: form.weight_kg || null,
      updated_at: new Date().toISOString(),
    };
    delete (payload as Record<string, unknown>).id;
    await supabase
      .from("patient_profiles")
      .upsert(payload, { onConflict: "family_member_id" });
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user)
      await supabase.from("audit_logs").insert({
        user_id: user.id,
        action: "profile.update",
        entity: "patient_profiles",
      });
    setBusy(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${activeMember.full_name}'s Profile`}
        subtitle="Basic health details that help prepare for doctor visits."
      />

      <form onSubmit={save} className="card max-w-2xl space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label"><Bi k="profile.bloodGroup" /></label>
            <select
              className="input"
              value={form.blood_group ?? ""}
              onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
            >
              <option value="">—</option>
              {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label"><Bi k="profile.height" /></label>
            <input
              className="input"
              type="number"
              value={form.height_cm ?? ""}
              onChange={(e) =>
                setForm({ ...form, height_cm: e.target.value ? +e.target.value : null })
              }
            />
          </div>
          <div>
            <label className="label"><Bi k="profile.weight" /></label>
            <input
              className="input"
              type="number"
              step="0.1"
              value={form.weight_kg ?? ""}
              onChange={(e) =>
                setForm({ ...form, weight_kg: e.target.value ? +e.target.value : null })
              }
            />
          </div>
        </div>

        <div>
          <label className="label">
            <Bi k="profile.conditions" />{" "}
            <span className="text-xs text-slate-400">
              (comma separated, e.g. Diabetes, Hypertension)
            </span>
          </label>
          <input
            className="input"
            value={conditionsText}
            onChange={(e) => setConditionsText(e.target.value)}
            placeholder="Leave empty if none"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label"><Bi k="profile.emgName" /></label>
            <input
              className="input"
              value={form.emergency_contact_name ?? ""}
              onChange={(e) =>
                setForm({ ...form, emergency_contact_name: e.target.value })
              }
            />
          </div>
          <div>
            <label className="label"><Bi k="profile.emgPhone" /></label>
            <input
              className="input"
              value={form.emergency_contact_phone ?? ""}
              onChange={(e) =>
                setForm({ ...form, emergency_contact_phone: e.target.value })
              }
              placeholder="+91 …"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label"><Bi k="profile.language" /></label>
            <select
              className="input"
              value={form.preferred_language ?? "English"}
              onChange={(e) =>
                setForm({ ...form, preferred_language: e.target.value })
              }
            >
              {["English","Hindi","Tamil","Telugu","Kannada","Malayalam","Bengali","Marathi","Gujarati","Punjabi","Odia","Assamese"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label"><Bi k="profile.city" /></label>
            <input
              className="input"
              value={form.city ?? ""}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
          <div>
            <label className="label">State</label>
            <input
              className="input"
              value={form.state ?? ""}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>
        </div>

        {/* Habits & diet — asked ONCE here, respectfully; the Lifestyle Log then
            only asks about habits this person actually has. No judgment, ever. */}
        <div className="border-t border-sand-100 pt-4 space-y-4">
          <h2 className="text-sm font-semibold text-calm-800">
            <Bi k="profile.habits" />
          </h2>
          <p className="text-xs text-slate-400">
            <Bi k="profile.habitsNote" />
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="label"><Bi k="profile.diet" /></label>
              <select
                className="input"
                value={form.habits?.diet ?? ""}
                onChange={(e) => setForm({ ...form, habits: { ...form.habits, diet: e.target.value as never } })}
              >
                <option value="">—</option>
                <option value="veg">Veg 🌱</option>
                <option value="egg">Eggetarian 🥚</option>
                <option value="nonveg">Non-veg 🍗</option>
              </select>
            </div>
            {(
              [
                ["smoking", "profile.smoking"],
                ["alcohol", "profile.alcohol"],
                ["tobacco", "profile.tobacco"],
                ["weed", "profile.weed"],
              ] as const
            ).map(([key, labelKey]) => (
              <div key={key}>
                <label className="label"><Bi k={labelKey} /></label>
                <select
                  className="input"
                  value={form.habits?.[key] ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, habits: { ...form.habits, [key]: e.target.value as never } })
                  }
                >
                  <option value="">—</option>
                  {FREQ.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            ))}
            <div>
              <label className="label"><Bi k="profile.otherHabits" /></label>
              <input
                className="input"
                value={form.habits?.other ?? ""}
                onChange={(e) => setForm({ ...form, habits: { ...form.habits, other: e.target.value } })}
                placeholder="e.g. hookah on weekends"
              />
            </div>
          </div>
        </div>

        {/* Daily goals — powers the "Today" rings on the Lifestyle page. */}
        <div className="border-t border-sand-100 pt-4 space-y-4">
          <h2 className="text-sm font-semibold text-calm-800">Daily goals (optional)</h2>
          <p className="text-xs text-slate-400">
            Your personal targets for the Lifestyle page&apos;s daily rings. Set them
            with your doctor or dietician if you have specific needs — the app only
            tracks against what you enter here, it never recommends targets.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {GOAL_FIELDS.map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  step={key === "sleep_hours" ? "0.5" : "1"}
                  value={form.habits?.goals?.[key] ?? ""}
                  placeholder={placeholder}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      habits: {
                        ...form.habits,
                        goals: {
                          ...form.habits?.goals,
                          [key]: e.target.value ? +e.target.value : null,
                        },
                      },
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="btn-primary" disabled={busy}>
            {busy ? "Saving…" : <Bi k="profile.save" />}
          </button>
          {saved && <span className="text-sm text-calm-700">✓ Saved</span>}
        </div>
      </form>
    </div>
  );
}
