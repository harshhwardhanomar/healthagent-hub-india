"use client";

import Link from "next/link";
import { useState } from "react";
import { HelpCircle, X } from "lucide-react";

const LANES = [
  {
    title: "Record",
    body: "Add symptoms, lifestyle notes, medicines, allergies, labs, or vitals.",
    links: [
      ["Log a symptom", "/symptoms"],
      ["Add records", "/labs"],
    ],
  },
  {
    title: "Understand",
    body: "See the timeline, learn about recorded medicines, or explore optional Indian Wisdom.",
    links: [
      ["Open timeline", "/timeline"],
      ["Explore Indian Wisdom", "/wisdom"],
    ],
  },
  {
    title: "Prepare",
    body: "Turn the health story into a concise summary for a real doctor.",
    links: [["Prepare doctor summary", "/summary"]],
  },
  {
    title: "Ask",
    body: "Talk to the Companion or ask the mock Council which doctor type may fit.",
    links: [
      ["Open Companion", "/companion"],
      ["Ask Council", "/council"],
    ],
  },
] as const;

export default function TaskGuide({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={compact ? "flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold text-calm-800" : "btn-secondary w-full"}
      >
        <HelpCircle size={16} strokeWidth={1.7} /> Show me what to do
      </button>
      {open && (
        <div className="no-print fixed inset-0 z-[90] grid place-items-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <button type="button" aria-label="Close guide" className="absolute inset-0" onClick={() => setOpen(false)} />
          <section className="relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-white/80 bg-white p-5 shadow-[0_30px_90px_rgba(47,93,124,0.22)] md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-calm-600">Your product map</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-calm-900">What would you like to do?</h2>
                <p className="mt-2 text-sm text-slate-500">Four paths explain the whole app. You can reopen this guide anytime.</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-600">
                <X size={18} />
              </button>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {LANES.map((lane, index) => (
                <div key={lane.title} className="rounded-3xl border border-slate-200 bg-surface-muted p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-2xl bg-calm-700 text-sm font-semibold text-white">{index + 1}</span>
                    <h3 className="text-lg font-semibold text-calm-900">{lane.title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{lane.body}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {lane.links.map(([label, href]) => (
                      <Link key={href} href={href} onClick={() => setOpen(false)} className="btn-secondary">
                        {label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
