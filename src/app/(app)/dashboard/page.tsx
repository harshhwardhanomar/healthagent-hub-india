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
import SectionIcon, { SectionKey } from "@/components/SectionIcon";
import EmptyState from "@/components/EmptyState";
import { ArrowRight } from "lucide-react";

function MetricCard({
  href,
  tour,
  section,
  value,
  label,
}: {
  href: string;
  tour?: string;
  section: SectionKey;
  value: number;
  label: string;
}) {
  return (
    <Link href={href} data-tour={tour} className="card group block hover:-translate-y-0.5 hover:shadow-lift">
      <SectionIcon section={section} />
      <div className="mt-5 text-3xl font-semibold tracking-tight text-slate-950">{value}</div>
      <div className="mt-1 text-sm font-medium text-slate-500">{label}</div>
    </Link>
  );
}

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

  if (loading) return <p className="text-slate-500">Loading...</p>;
  if (!activeMember)
    return (
      <div className="card text-center space-y-3" data-tour="member-selector">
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
        title={`${activeMember.full_name}'s Health Home`}
        subtitle="A calm overview of recent health activity."
        section="dashboard"
      />

      <div className="card flex items-start gap-3 border-calm-100 bg-gradient-to-br from-white/95 via-calm-50/60 to-sand-50/70 text-sm leading-6 text-slate-700">
        <SectionIcon section="companion" size="sm" />
        <p>{companionDashboardNote(activeMember.full_name, symptoms.length)}</p>
      </div>

      <Link
        href="/companion"
        className="card group relative block overflow-hidden border-calm-100 bg-gradient-to-br from-white via-calm-50/60 to-saffron-soft/35 hover:-translate-y-0.5 hover:shadow-lift"
      >
        <div className="relative flex items-center gap-4">
          <SectionIcon section="companion" size="lg" />
          <div className="flex-1">
            <div className="text-lg font-semibold tracking-tight text-calm-900">
              <Bi k="companion.card.title" />
            </div>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
              Share a health concern in English, Hindi or Hinglish. The companion
              listens, organises the details, and suggests the right doctor type
              to consult - never a diagnosis.
            </p>
          </div>
          <div className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-calm-700 sm:flex">
            Start <ArrowRight size={16} strokeWidth={1.5} />
          </div>
        </div>
      </Link>

      <LifestyleSnapshot memberId={activeMember.id} />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <MetricCard href="/symptoms" tour="daily-log" section="symptoms" value={symptoms.length} label="Recent symptoms" />
        <MetricCard href="/medicines" tour="medicines" section="medicines" value={meds.length} label="Active medicines" />
        <MetricCard href="/allergies" section="allergies" value={counts.allergies} label="Known allergies" />
        <MetricCard href="/labs" tour="reports-labs" section="labs" value={counts.labs} label="Lab reports" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-3">
          <div className="flex items-center gap-3">
            <SectionIcon section="vitals" size="sm" />
            <h2 className="text-lg font-semibold tracking-tight text-calm-900">Latest vitals</h2>
          </div>
          {vital ? (
            <div className="grid grid-cols-2 gap-3 text-sm">
              {vital.systolic_bp && (
                <div className="rounded-2xl bg-surface-muted p-3">
                  <div className="text-slate-500">Blood pressure</div>
                  <div className="font-semibold text-slate-900">
                    {vital.systolic_bp}/{vital.diastolic_bp} mmHg
                  </div>
                </div>
              )}
              {vital.pulse && (
                <div className="rounded-2xl bg-surface-muted p-3">
                  <div className="text-slate-500">Pulse</div>
                  <div className="font-semibold text-slate-900">{vital.pulse} bpm</div>
                </div>
              )}
              {vital.spo2 && (
                <div className="rounded-2xl bg-surface-muted p-3">
                  <div className="text-slate-500">SpO2</div>
                  <div className="font-semibold text-slate-900">{vital.spo2}%</div>
                </div>
              )}
              {vital.blood_sugar_mgdl && (
                <div className="rounded-2xl bg-surface-muted p-3">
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
            <EmptyState section="vitals" title="No vitals yet" body="Add BP, pulse, sugar, or other home readings when you have them." actionHref="/labs" actionLabel="Add vitals" />
          )}
        </div>

        <div className="card space-y-3">
          <div className="flex items-center gap-3">
            <SectionIcon section="symptoms" size="sm" />
            <h2 className="text-lg font-semibold tracking-tight text-calm-900">Recent symptoms</h2>
          </div>
          {symptoms.length === 0 ? (
            <EmptyState section="symptoms" title="No recent symptoms" body="When something comes up, log it in a few seconds so the story is ready for a doctor." actionHref="/symptoms" actionLabel="Log symptom" />
          ) : (
            <ul className="space-y-2 text-sm">
              {symptoms.map((s) => (
                <li key={s.id} className="rounded-2xl bg-surface-muted px-3 py-2.5">
                  <div className="font-medium text-slate-900">{s.description}</div>
                  <div className="text-xs text-slate-500">
                    {s.body_area && `${s.body_area} · `}
                    Severity {s.severity ?? "-"}/10
                    {s.duration_text && ` · ${s.duration_text}`}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link href="/symptoms" className="text-sm font-semibold text-calm-700">
            Add or view symptoms
          </Link>
        </div>
      </div>

      <div className="card" data-tour="ai-council-card">
        <div className="mb-3 flex items-center gap-3">
          <SectionIcon section="council" size="sm" />
          <h2 className="text-lg font-semibold tracking-tight text-calm-900">Quick actions</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/symptoms" className="btn-secondary"><SectionIcon section="symptoms" size="sm" /> Log a symptom</Link>
          <Link href="/council" className="btn-secondary"><SectionIcon section="council" size="sm" /> Ask the AI Council</Link>
          <Link href="/summary" className="btn-primary"><SectionIcon section="summary" size="sm" /> Prepare doctor summary</Link>
        </div>
      </div>
    </div>
  );
}
