"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Clock3, Sparkles } from "lucide-react";

type LastTask = { href: string; label: string };

export const LAST_TASK_KEY = "hah_last_task_v1";

export default function TodayGuide({
  memberName,
  hasHealthData,
  hasLabs,
}: {
  memberName: string;
  hasHealthData: boolean;
  hasLabs: boolean;
}) {
  const [lastTask, setLastTask] = useState<LastTask | null>(null);

  useEffect(() => {
    try {
      setLastTask(JSON.parse(localStorage.getItem(LAST_TASK_KEY) ?? "null"));
    } catch {
      setLastTask(null);
    }
  }, []);

  const next = !hasHealthData
    ? { href: "/profile", label: `Complete ${memberName}'s health profile`, detail: "Start with the essentials a doctor may need." }
    : !hasLabs
      ? { href: "/labs", label: "Add a recent report or vital", detail: "A dated value makes the timeline more useful." }
      : { href: "/summary", label: "Prepare a doctor-ready summary", detail: "Check the story before the next visit." };

  return (
    <section className="card overflow-hidden border-calm-100 bg-gradient-to-br from-white via-calm-50 to-sand-50">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-calm-600">
        <Sparkles size={15} /> Today
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <Link href={next.href} className="group rounded-3xl bg-calm-800 p-5 text-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
          <p className="text-xs font-semibold uppercase tracking-wide text-calm-200">Best next action</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{next.label}</h2>
          <p className="mt-2 text-sm leading-6 text-calm-100">{next.detail}</p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">Start now <ArrowRight size={16} /></span>
        </Link>
        <div className="rounded-3xl border border-white/80 bg-white/85 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-calm-900"><Clock3 size={16} /> Continue</div>
          {lastTask && lastTask.href !== "/dashboard" ? (
            <>
              <p className="mt-3 text-sm leading-6 text-slate-600">Pick up your last useful area.</p>
              <Link href={lastTask.href} className="btn-secondary mt-4">{lastTask.label}</Link>
            </>
          ) : (
            <>
              <p className="mt-3 text-sm leading-6 text-slate-600">Explore the app through four simple paths: Record, Understand, Prepare and Ask.</p>
              <Link href="/wisdom" className="btn-secondary mt-4">Explore Indian Wisdom</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
