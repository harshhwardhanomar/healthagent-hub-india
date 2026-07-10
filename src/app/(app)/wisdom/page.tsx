"use client";

import { useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import {
  INDIAN_WISDOM_CARDS,
  WisdomLanguageStyle,
  WisdomTheme,
  WISDOM_THEME_LABELS,
} from "@/lib/indianWisdom";

const STYLE_KEY = "hah_wisdom_language_style_v1";
const SAVED_KEY = "hah_wisdom_saved_v1";

const THEMES = Object.keys(WISDOM_THEME_LABELS) as WisdomTheme[];

export default function IndianWisdomPage() {
  const [theme, setTheme] = useState<WisdomTheme | "all">("all");
  const [style, setStyle] = useState<WisdomLanguageStyle>("practical");
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    const requestedTheme = new URLSearchParams(window.location.search).get("theme") as WisdomTheme | null;
    if (requestedTheme && THEMES.includes(requestedTheme)) setTheme(requestedTheme);
    const storedStyle = localStorage.getItem(STYLE_KEY) as WisdomLanguageStyle | null;
    if (storedStyle && ["spiritual", "secular", "practical"].includes(storedStyle)) {
      setStyle(storedStyle);
    }
    try {
      setSaved(JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]"));
    } catch {
      setSaved([]);
    }
  }, []);

  const cards = useMemo(
    () => INDIAN_WISDOM_CARDS.filter((card) => theme === "all" || card.theme === theme),
    [theme]
  );

  function chooseStyle(next: WisdomLanguageStyle) {
    setStyle(next);
    localStorage.setItem(STYLE_KEY, next);
  }

  function toggleSaved(id: string) {
    setSaved((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      return next;
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Indian Wisdom"
        subtitle="Optional perspectives for reflection and wellbeing — never diagnosis or treatment."
        section="wisdom"
      />

      <section className="card overflow-hidden border-calm-100 bg-gradient-to-br from-white via-sand-50 to-calm-50">
        <div className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron-deep">Understand</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-calm-900">
              Ancient perspectives, presented with modern honesty
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Explore original summaries inspired by verified source families. Classical teaching and modern evidence are shown separately so tradition is respected without becoming a medical claim.
            </p>
          </div>
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950">
            <strong>Founder testing content:</strong> source-expert and mental-health review is pending. Do not change medicines, delay care, or start a therapeutic practice because of a card.
          </div>
        </div>
      </section>

      <section className="card space-y-5">
        <div>
          <h2 className="font-semibold text-calm-900">How would you like it expressed?</h2>
          <p className="mt-1 text-sm text-slate-500">This changes the wording, never the safety rules.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["spiritual", "secular", "practical"] as WisdomLanguageStyle[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => chooseStyle(item)}
              className={style === item ? "btn-primary capitalize" : "btn-secondary capitalize"}
            >
              {item === "practical" ? "Practical only" : `${item} language`}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-5">
          <button type="button" onClick={() => setTheme("all")} className={theme === "all" ? "btn-primary" : "btn-secondary"}>
            All themes
          </button>
          {THEMES.map((item) => (
            <button key={item} type="button" onClick={() => setTheme(item)} className={theme === item ? "btn-primary" : "btn-secondary"}>
              {WISDOM_THEME_LABELS[item]}
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {cards.map((card) => {
          const visiblePerspective =
            style === "spiritual"
              ? card.perspective
              : style === "secular"
                ? card.secularPerspective
                : card.practicalPrompt;
          const isSaved = saved.includes(card.id);
          return (
            <article key={card.id} className="card flex h-full flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-calm-600">{card.source}</p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">{card.title}</h2>
                </div>
                <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {WISDOM_THEME_LABELS[card.theme]}
                </span>
              </div>

              <p className="rounded-3xl bg-surface-muted p-4 text-sm leading-6 text-slate-700">{visiblePerspective}</p>

              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="font-semibold text-calm-900">Classical / tradition context</dt>
                  <dd className="mt-1 leading-6 text-slate-600">{card.classicalContext}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-calm-900">Modern evidence</dt>
                  <dd className="mt-1 leading-6 text-slate-600">{card.modernEvidence}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-calm-900">Pause or ask first</dt>
                  <dd className="mt-1 leading-6 text-rose-700">{card.caution}</dd>
                </div>
              </dl>

              <div className="mt-auto border-t border-slate-100 pt-4">
                <p className="text-xs leading-5 text-slate-500">{card.sourceNote}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className={isSaved ? "btn-primary" : "btn-secondary"} onClick={() => toggleSaved(card.id)}>
                    {isSaved ? "Saved" : "Save reflection"}
                  </button>
                  <a className="btn-secondary" href={card.sourceUrl} target="_blank" rel="noreferrer">
                    View source
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <section className="rounded-3xl border border-rose-200 bg-rose-50 p-5 text-sm leading-6 text-rose-950">
        <strong>Mental-health boundary:</strong> philosophical lessons cannot replace counselling, psychiatric care or prescribed treatment. If you may harm yourself or cannot stay safe, call 112 or Tele-MANAS 14416 now and contact someone you trust.
      </section>
    </div>
  );
}
