"use client";

// Founder Dashboard — internal POC status page. Logged-in user's own data only
// (RLS scopes every count); no global/admin data exists or is queried.

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import PageHeader from "@/components/PageHeader";

const VERSION = "0.1.0";
const STAGE = "Family POC";
const SPRINT = "Sprint 1 — Timeline + Doctor Summary";

const COUNT_TABLES: { table: string; label: string; icon: string }[] = [
  { table: "family_members", label: "Family members", icon: "👨‍👩‍👧" },
  { table: "symptoms", label: "Symptoms", icon: "📝" },
  { table: "medications", label: "Medications", icon: "💊" },
  { table: "allergies", label: "Allergies", icon: "🌼" },
  { table: "lab_observations", label: "Lab observations", icon: "🧪" },
  { table: "symptom_photos", label: "Photos", icon: "📷" },
  { table: "council_sessions", label: "Council sessions", icon: "🤝" },
  { table: "doctor_summaries", label: "Doctor summaries", icon: "📄" },
];

const SAFETY_REMINDERS = [
  { text: "Emergency gate: red-flag phrases must always show 112/108/104 and stop the AI flow — test after every change.", icon: "🚨" },
  { text: "Consent: AI Council must refuse when the ai_council consent is off — verify the toggle both ways.", icon: "🔐" },
  { text: "Doctor-summary review: print-preview the summary before every real doctor visit; verify allergies and doses against reality.", icon: "📄" },
  { text: "No diagnosis / no prescription: every AI output ends doctor-directed. Anything that reads like a diagnosis is a bug — file it immediately.", icon: "🛡️" },
];

const QUICK_LINKS = [
  { href: "/timeline", label: "Health Timeline", icon: "🗓️" },
  { href: "/council", label: "AI Council", icon: "🤝" },
  { href: "/summary", label: "Doctor Summary", icon: "📄" },
  { href: "/audit", label: "Council Audit", icon: "🔍" },
  { href: "/settings", label: "Settings & Consent", icon: "⚙️" },
];

export default function FounderPage() {
  const [counts, setCounts] = useState<Record<string, number | null>>({});

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const results = await Promise.all(
        COUNT_TABLES.map((t) =>
          supabase.from(t.table).select("id", { count: "exact", head: true })
        )
      );
      const next: Record<string, number | null> = {};
      COUNT_TABLES.forEach((t, i) => {
        next[t.table] = results[i].count ?? 0;
      });
      setCounts(next);
    })();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Founder Dashboard"
        subtitle="Internal POC status — your household's data only."
      />

      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center">
          <div className="text-xs text-slate-400">Version</div>
          <div className="text-lg font-bold text-calm-800">{VERSION}</div>
        </div>
        <div className="card text-center">
          <div className="text-xs text-slate-400">Stage</div>
          <div className="text-lg font-bold text-calm-800">{STAGE}</div>
        </div>
        <div className="card text-center">
          <div className="text-xs text-slate-400">Active sprint</div>
          <div className="text-sm font-semibold text-calm-800 mt-1">{SPRINT}</div>
        </div>
      </div>

      <div>
        <h2 className="font-semibold text-calm-800 mb-2">Data in the vault</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {COUNT_TABLES.map((t) => (
            <div key={t.table} className="card py-3 text-center">
              <div className="text-xl">{t.icon}</div>
              <div className="text-lg font-semibold">
                {counts[t.table] ?? "…"}
              </div>
              <div className="text-xs text-slate-500">{t.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-semibold text-calm-800 mb-2">
          Open safety reminders
        </h2>
        <div className="space-y-2">
          {SAFETY_REMINDERS.map((r, i) => (
            <div key={i} className="card py-3 text-sm text-slate-700 flex gap-3">
              <span aria-hidden>{r.icon}</span>
              <span>{r.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-semibold text-calm-800 mb-2">Quick links</h2>
        <div className="flex flex-wrap gap-2">
          {QUICK_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="btn-secondary">
              {l.icon} {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
