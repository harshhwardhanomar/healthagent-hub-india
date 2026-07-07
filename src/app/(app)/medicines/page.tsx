"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { Medication } from "@/lib/types";
import { Bi } from "@/lib/i18n";

export default function MedicinesPage() {
  const { activeMember } = useMember();
  const [list, setList] = useState<Medication[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    dose: "",
    frequency: "",
    purpose: "",
    prescribed_by: "",
    started_on: "",
    notes: "",
  });

  async function load() {
    if (!activeMember) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("medications")
      .select("*")
      .eq("family_member_id", activeMember.id)
      .order("is_active", { ascending: false })
      .order("created_at", { ascending: false });
    setList((data as Medication[]) ?? []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.from("medications").insert({
      family_member_id: activeMember.id,
      name: form.name,
      dose: form.dose || null,
      frequency: form.frequency || null,
      purpose: form.purpose || null,
      prescribed_by: form.prescribed_by || null,
      started_on: form.started_on || null,
      notes: form.notes || null,
    });
    setForm({ name: "", dose: "", frequency: "", purpose: "", prescribed_by: "", started_on: "", notes: "" });
    setBusy(false);
    await load();
  }

  async function toggleActive(m: Medication) {
    const supabase = createClient();
    await supabase
      .from("medications")
      .update({ is_active: !m.is_active })
      .eq("id", m.id);
    await load();
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Cabinet"
        subtitle={`Current and past medicines for ${activeMember.full_name}. Always follow your doctor's advice on doses.`}
      />

      <form onSubmit={save} className="card max-w-2xl space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label"><Bi k="meds.name" /> *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Metformin"
              required
            />
          </div>
          <div>
            <label className="label"><Bi k="meds.dose" /></label>
            <input
              className="input"
              value={form.dose}
              onChange={(e) => setForm({ ...form, dose: e.target.value })}
              placeholder="e.g. 500 mg"
            />
          </div>
          <div>
            <label className="label"><Bi k="meds.freq" /></label>
            <input
              className="input"
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              placeholder="e.g. twice a day after food"
            />
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label"><Bi k="meds.purpose" /></label>
            <input
              className="input"
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder="e.g. blood sugar"
            />
          </div>
          <div>
            <label className="label"><Bi k="meds.prescribedBy" /></label>
            <input
              className="input"
              value={form.prescribed_by}
              onChange={(e) => setForm({ ...form, prescribed_by: e.target.value })}
              placeholder="Doctor / clinic"
            />
          </div>
          <div>
            <label className="label"><Bi k="meds.startedOn" /></label>
            <input
              className="input"
              type="date"
              value={form.started_on}
              onChange={(e) => setForm({ ...form, started_on: e.target.value })}
            />
          </div>
        </div>
        <button className="btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Add medicine"}
        </button>
      </form>

      <div className="space-y-3">
        {list.length === 0 && (
          <p className="text-sm text-slate-500">No medicines added yet.</p>
        )}
        {list.map((m) => (
          <div key={m.id} className={`card ${!m.is_active ? "opacity-60" : ""}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium">
                  💊 {m.name} {m.dose && <span className="text-slate-500">· {m.dose}</span>}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {m.frequency && `${m.frequency} · `}
                  {m.purpose && `for ${m.purpose} · `}
                  {m.prescribed_by && `by ${m.prescribed_by}`}
                </div>
              </div>
              <button
                onClick={() => toggleActive(m)}
                className={`text-xs rounded-full px-3 py-1 font-medium ${
                  m.is_active
                    ? "bg-calm-100 text-calm-800"
                    : "bg-sand-100 text-slate-500"
                }`}
              >
                {m.is_active ? "Active — tap to stop" : "Stopped — tap to resume"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
