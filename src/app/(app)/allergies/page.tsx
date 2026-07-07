"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { Allergy } from "@/lib/types";
import { Bi } from "@/lib/i18n";

const SEVERITY_STYLE: Record<string, string> = {
  mild: "bg-calm-100 text-calm-800",
  moderate: "bg-amber-100 text-amber-800",
  severe: "bg-alert-soft text-alert-strong",
};

export default function AllergiesPage() {
  const { activeMember } = useMember();
  const [list, setList] = useState<Allergy[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    allergen: "",
    category: "food",
    reaction: "",
    severity: "mild",
    noted_on: "",
  });

  async function load() {
    if (!activeMember) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("allergies")
      .select("*")
      .eq("family_member_id", activeMember.id)
      .order("created_at", { ascending: false });
    setList((data as Allergy[]) ?? []);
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
    await supabase.from("allergies").insert({
      family_member_id: activeMember.id,
      allergen: form.allergen,
      category: form.category,
      reaction: form.reaction || null,
      severity: form.severity,
      noted_on: form.noted_on || null,
    });
    setForm({ allergen: "", category: "food", reaction: "", severity: "mild", noted_on: "" });
    setBusy(false);
    await load();
  }

  async function remove(id: string) {
    const supabase = createClient();
    await supabase.from("allergies").delete().eq("id", id);
    await load();
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Allergy List"
        subtitle={`Known allergies for ${activeMember.full_name}. Share this list with every new doctor and pharmacist.`}
      />

      <form onSubmit={save} className="card max-w-2xl space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label"><Bi k="alg.allergen" /> *</label>
            <input
              className="input"
              value={form.allergen}
              onChange={(e) => setForm({ ...form, allergen: e.target.value })}
              placeholder="e.g. Peanuts, Sulfa drugs"
              required
            />
          </div>
          <div>
            <label className="label"><Bi k="alg.type" /></label>
            <select
              className="input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="food">Food</option>
              <option value="medicine">Medicine</option>
              <option value="environment">Environment</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="label"><Bi k="alg.severity" /></label>
            <select
              className="input"
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
            >
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label"><Bi k="alg.reaction" /></label>
            <input
              className="input"
              value={form.reaction}
              onChange={(e) => setForm({ ...form, reaction: e.target.value })}
              placeholder="e.g. rash and itching"
            />
          </div>
          <div>
            <label className="label"><Bi k="alg.noticedOn" /></label>
            <input
              className="input"
              type="date"
              value={form.noted_on}
              onChange={(e) => setForm({ ...form, noted_on: e.target.value })}
            />
          </div>
        </div>
        <button className="btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Add allergy"}
        </button>
      </form>

      <div className="space-y-3">
        {list.length === 0 && (
          <p className="text-sm text-slate-500">No allergies recorded.</p>
        )}
        {list.map((a) => (
          <div key={a.id} className="card flex items-start justify-between gap-3">
            <div>
              <div className="font-medium">🌼 {a.allergen}</div>
              <div className="text-xs text-slate-500 mt-1 capitalize">
                {a.category}
                {a.reaction && ` · ${a.reaction}`}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs rounded-full px-3 py-1 font-medium capitalize ${
                  SEVERITY_STYLE[a.severity ?? "mild"]
                }`}
              >
                {a.severity}
              </span>
              <button
                onClick={() => remove(a.id)}
                className="text-xs text-slate-400 hover:text-alert-strong"
                aria-label="Delete"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
