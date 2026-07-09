"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { Symptom, Medication, Vital } from "@/lib/types";
import { companionDashboardNote } from "@/lib/council/companion";
import { Bi } from "@/lib/i18n";
import LifestyleSnapshot from "@/components/LifestyleSnapshot";

export default function DashboardPage() {
  const { activeMember, loading } = useMember();
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [meds, setMeds] = useState<Medication[]>([]);
  const [vital, setVital] = useState<Vital | null>(null);
  const [counts, setCounts] = useState({ allergies: 0, labs: 0 });

  useEffect(() => {
    if (!activeMember) return;
    const supabase = createClient();
    const id = activeMember.id;
    (async () => {
      const [s, m, v, a, l] = await Promise.all([
        supabase
          .from("symptoms")
          .select("*")
          .eq("family_member_id", id)
          .order("created_at", { ascending: false })
          .limit(3),
        supabase
          .from("medications")
          .select("*")
          .eq("family_member_id", id)
          .eq("is_active", true)
          .limit(4),
        supabase
          .from("vitals")
          .select("*")
          .eq("family_member_id", id)
          .order("measured_at", { ascending: false })
          .limit(1),
        supabase
          .from("allergies")
          .select("id", { count: "exact", head: true })
          .eq("family_member_id", id),
        supabase
          .from("lab_reports")
          .select("id", { count: "exact", head: true })
          .eq("family_member_id", id),
      ]);
      setSymptoms((s.data as Symptom[]) ?? []);
      setMeds((m.data as Medication[]) ?? []);
      setVital(((v.data as Vital[]) ?? [])[0] ?? null);
      setCounts({ allergies: a.count ?? 0, labs: l.count ?? 0 });
    })();
  }, [activeMember]);

  if (loading) return <p className="text-slate-500">Loading…</p>;
  if (!activeMember)
    return (
      <div className="card text-center space-y-3">
        <p className="text-slate-600">
          No family members yet. Let&apos;s add the first one.
        </p>
        <Link href="/members" className="btn-primary">
          Add a family member
        </Link>
      </div>
    );

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Namaste 🙏 — ${activeMember.full_name}'s Health Home`}
        subtitle="A calm overview of recent health activity."
      />

      {/* Health Companion note — quiet warmth, honest nudge, never alarm (M-014) */}
      <div className="card border-calm-100 bg-gradient-to-br from-white/90 via-calm-50/70 to-sand-50/80 text-sm leading-6 text-slate-700">
        🤗 {companionDashboardNote(activeMember.full_name, symptoms.length)}
      </div>

      {/* Talk to Health Companion — intake conversation (investor POC) */}
      <Link
        href="/companion"
        className="card group relative block overflow-hidden border-calm-100 bg-gradient-to-br from-white via-calm-50/60 to-saffron-soft/45 transition hover:-translate-y-0.5 hover:shadow-[0_24px_60px_rgba(47,93,124,0.13)]"
      >
        <div className="relative flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-3xl bg-white/90 text-3xl shadow-sm ring-1 ring-white" aria-hidden>
            💬
          </div>
          <div className="flex-1">
            <div className="text-lg font-semibold tracking-tight text-calm-900">
              <Bi k="companion.card.title" />
            </div>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
              Share a health concern in English, हिन्दी or Hinglish. The companion
              listens, organises the details, and suggests the right doctor type
              to consult — never a diagnosis.
            </p>
          </div>
          <div className="text-calm-700 font-medium text-sm shrink-0">Start →</div>
        </div>
      </Link>

      <LifestyleSnapshot memberId={activeMember.id} />

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Link href="/symptoms" className="card group hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(47,93,124,0.11)]">
          <div className="text-2xl">📝</div>
          <div className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">{symptoms.length}</div>
          <div className="text-xs font-medium text-slate-500">Recent symptoms</div>
        </Link>
        <Link href="/medicines" className="card group hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(47,93,124,0.11)]">
          <div className="text-2xl">💊</div>
          <div className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">{meds.length}</div>
          <div className="text-xs font-medium text-slate-500">Active medicines</div>
        </Link>
        <Link href="/allergies" className="card group hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(47,93,124,0.11)]">
          <div className="text-2xl">🌼</div>
          <div className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">{counts.allergies}</div>
          <div className="text-xs font-medium text-slate-500">Known allergies</div>
        </Link>
        <Link href="/labs" className="card group hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(47,93,124,0.11)]">
          <div className="text-2xl">🧪</div>
          <div className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">{counts.labs}</div>
          <div className="text-xs font-medium text-slate-500">Lab reports</div>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Latest vitals */}
        <div className="card space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-calm-900">Latest vitals</h2>
          {vital ? (
            <div className="grid grid-cols-2 gap-3 text-sm">
              {vital.systolic_bp && (
                <div className="rounded-2xl border border-sand-100 bg-white/70 p-3">
                  <div className="text-slate-500">Blood pressure</div>
                  <div className="font-semibold text-slate-900">
                    {vital.systolic_bp}/{vital.diastolic_bp} mmHg
                  </div>
                </div>
              )}
              {vital.pulse && (
                <div className="rounded-2xl border border-sand-100 bg-white/70 p-3">
                  <div className="text-slate-500">Pulse</div>
                  <div className="font-semibold text-slate-900">{vital.pulse} bpm</div>
                </div>
              )}
              {vital.spo2 && (
                <div className="rounded-2xl border border-sand-100 bg-white/70 p-3">
                  <div className="text-slate-500">SpO₂</div>
                  <div className="font-semibold text-slate-900">{vital.spo2}%</div>
                </div>
              )}
              {vital.blood_sugar_mgdl && (
                <div className="rounded-2xl border border-sand-100 bg-white/70 p-3">
                  <div className="text-slate-500">
                    Sugar ({vital.sugar_context ?? "random"})
                  </div>
                  <div className="font-semibold text-slate-900">
                    {vital.blood_sugar_mgdl} mg/dL
                  </div>
                </div>
              )}
              <div className="col-span-2 text-xs text-slate-400">
                Measured {new Date(vital.measured_at).toLocaleString("en-IN")}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No vitals recorded yet. Add them from the Lab Values page.
            </p>
          )}
        </div>

        {/* Recent symptoms */}
        <div className="card space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-calm-900">Recent symptoms</h2>
          {symptoms.length === 0 ? (
            <p className="text-sm text-slate-500">
              Nothing recorded recently. That&apos;s good news 🌤
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {symptoms.map((s) => (
                <li key={s.id} className="rounded-2xl border border-sand-100 bg-white/70 px-3 py-2.5">
                  <div className="font-medium text-slate-900">{s.description}</div>
                  <div className="text-xs text-slate-500">
                    {s.body_area && `${s.body_area} · `}
                    Severity {s.severity ?? "—"}/10
                    {s.duration_text && ` · ${s.duration_text}`}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link href="/symptoms" className="text-sm font-semibold text-calm-700">
            Add or view symptoms →
          </Link>
        </div>
      </div>

      {/* Quick actions */}
      <div className="card">
        <h2 className="mb-3 text-lg font-semibold tracking-tight text-calm-900">Quick actions</h2>
        <div className="flex flex-wrap gap-2">
          <Link href="/symptoms" className="btn-secondary">📝 Log a symptom</Link>
          <Link href="/council" className="btn-secondary">🤝 Ask the AI Council</Link>
          <Link href="/summary" className="btn-primary">📄 Prepare doctor summary</Link>
        </div>
      </div>
    </div>
  );
}
