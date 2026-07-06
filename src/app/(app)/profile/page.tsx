"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { PatientProfile } from "@/lib/types";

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
};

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
            <label className="label">Blood group</label>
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
            <label className="label">Height (cm)</label>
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
            <label className="label">Weight (kg)</label>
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
            Known conditions (comma separated, e.g. Diabetes, Hypertension)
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
            <label className="label">Emergency contact name</label>
            <input
              className="input"
              value={form.emergency_contact_name ?? ""}
              onChange={(e) =>
                setForm({ ...form, emergency_contact_name: e.target.value })
              }
            />
          </div>
          <div>
            <label className="label">Emergency contact phone</label>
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
            <label className="label">Preferred language</label>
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
            <label className="label">City</label>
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

        <div className="flex items-center gap-3">
          <button className="btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Save profile"}
          </button>
          {saved && <span className="text-sm text-calm-700">✓ Saved</span>}
        </div>
      </form>
    </div>
  );
}
