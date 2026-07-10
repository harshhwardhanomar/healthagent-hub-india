"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import EmergencyBanner from "@/components/EmergencyBanner";
import { detectEmergency, isMentalHealthEmergency } from "@/lib/emergency";
import {
  INDIAN_WISDOM_CARDS,
  WisdomLanguageStyle,
  WisdomTheme,
  WISDOM_THEME_LABELS,
  compactIndianWisdomForConcern,
  indianWisdomInsightForConcern,
} from "@/lib/indianWisdom";

const STYLE_KEY = "hah_wisdom_language_style_v1";
const SAVED_KEY = "hah_wisdom_saved_v1";
const WISDOM_DRAFT_KEY = "healthagent.wisdomDraft";
const AYURVEDA_GUIDE = "Ayurveda & Wellness";

const THEMES = Object.keys(WISDOM_THEME_LABELS) as WisdomTheme[];
const STARTERS = [
  "What does Indian wisdom say about better sleep?",
  "How can I begin meditation gently?",
  "What is the traditional view of premature grey hair?",
  "How can the Bhagavad Gita help with overthinking?",
];

type WisdomSource = { label: string; url: string };
type WisdomMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: WisdomSource[];
  caution?: string;
};

export default function IndianWisdomPage() {
  const [view, setView] = useState<"ask" | "explore">("ask");
  const [theme, setTheme] = useState<WisdomTheme | "all">("all");
  const [style, setStyle] = useState<WisdomLanguageStyle>("practical");
  const [saved, setSaved] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<WisdomMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState("");
  const [consentBlocked, setConsentBlocked] = useState(false);
  const [emergencyVariant, setEmergencyVariant] = useState<"general" | "mental_health" | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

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

    const draft = sessionStorage.getItem(WISDOM_DRAFT_KEY);
    if (draft) {
      sessionStorage.removeItem(WISDOM_DRAFT_KEY);
      setInput(draft);
      setView("ask");
    }
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, thinking, emergencyVariant]);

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

  async function askWisdom(question: string) {
    const cleaned = question.trim();
    if (!cleaned || thinking) return;

    setError("");
    setConsentBlocked(false);
    if (detectEmergency(cleaned)) {
      setEmergencyVariant(isMentalHealthEmergency(cleaned) ? "mental_health" : "general");
      return;
    }

    const nextMessages: WisdomMessage[] = [...messages, { role: "user", content: cleaned }];
    setMessages(nextMessages);
    setInput("");
    setThinking(true);

    try {
      const response = await fetch("/api/companion", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
          guide: AYURVEDA_GUIDE,
        }),
      });

      if (response.status === 403) {
        setConsentBlocked(true);
        return;
      }

      const data = (await response.json().catch(() => null)) as {
        reply?: string;
        emergency?: "general" | "mental_health";
        fallback?: boolean;
      } | null;

      if (data?.emergency) {
        setEmergencyVariant(data.emergency);
        return;
      }

      const reply = data?.reply;
      if (!reply || data?.fallback) {
        setError("The Wisdom guide is unavailable right now. Please try again shortly.");
        return;
      }

      const compact = compactIndianWisdomForConcern(cleaned);
      const detailed = indianWisdomInsightForConcern(cleaned);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: reply.trim(),
          sources: compact?.citations ?? detailed.citations,
          caution: compact?.caution ?? detailed.caution,
        },
      ]);
    } catch {
      setError("The Wisdom guide is unavailable right now. Please try again shortly.");
    } finally {
      setThinking(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void askWisdom(input);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Indian Wisdom"
        subtitle="Ask through Ayurveda, Yoga, the Bhagavad Gita and Himalayan meditation traditions."
        section="wisdom"
      />

      <section className="wisdom-hero overflow-hidden rounded-[2rem] border border-orange-200/70 bg-gradient-to-br from-[#fff8ed] via-[#fffdf8] to-[#f4fbf5] p-5 shadow-soft md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">Wisdom Companion</p>
              <details className="relative text-xs text-slate-500">
                <summary className="cursor-pointer list-none rounded-full border border-orange-200 bg-white/75 px-2.5 py-1 font-semibold text-orange-800">
                  Beta · source review in progress
                </summary>
                <p className="absolute right-0 z-20 mt-2 w-72 rounded-2xl border border-orange-100 bg-white p-3 leading-5 shadow-lift">
                  Interpretations use reviewed source families. Exact passages and translations remain subject to specialist review; unverified locations must not be invented.
                </p>
              </details>
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Ask, reflect, continue</h2>
          </div>
          <div className="flex rounded-2xl border border-orange-100 bg-white/75 p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setView("ask")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                view === "ask" ? "bg-orange-600 text-white shadow-sm" : "text-slate-600 hover:bg-orange-50"
              }`}
            >
              Ask Wisdom
            </button>
            <button
              type="button"
              onClick={() => setView("explore")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                view === "explore" ? "bg-orange-600 text-white shadow-sm" : "text-slate-600 hover:bg-orange-50"
              }`}
            >
              Explore texts
            </button>
          </div>
        </div>
      </section>

      {view === "ask" ? (
        <section className="animate-page-in overflow-hidden rounded-[2rem] border border-orange-100 bg-white/90 shadow-soft backdrop-blur">
          <div className="min-h-[380px] space-y-4 bg-gradient-to-b from-orange-50/50 via-white to-white p-4 md:p-6">
            {messages.length === 0 && !emergencyVariant && (
              <div className="mx-auto max-w-2xl space-y-5 py-8 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-orange-100 text-2xl">🪔</div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-950">What would you like to understand?</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Responses stay concise and source-aware. Ask follow-ups naturally.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {STARTERS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => void askWisdom(starter)}
                      className="rounded-full border border-orange-200 bg-white px-3 py-2 text-left text-xs font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-50"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`animate-in max-w-3xl rounded-3xl px-4 py-3 text-sm leading-6 md:px-5 ${
                  message.role === "user"
                    ? "ml-auto rounded-br-lg bg-calm-700 text-white"
                    : "mr-auto rounded-bl-lg border border-orange-100 bg-[#fffaf2] text-slate-700 shadow-sm"
                }`}
              >
                <div className="whitespace-pre-line">{message.content}</div>
                {message.role === "assistant" && message.sources && (
                  <details className="mt-3 border-t border-orange-100 pt-2 text-xs text-slate-500">
                    <summary className="cursor-pointer font-semibold text-slate-600">Sources &amp; safety</summary>
                    <div className="mt-2 space-y-2">
                      {message.sources.map((source) => (
                        <a
                          key={source.url}
                          href={source.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block font-medium text-calm-700 underline decoration-calm-200 underline-offset-2"
                        >
                          {source.label}
                        </a>
                      ))}
                      {message.caution && <p>{message.caution}</p>}
                    </div>
                  </details>
                )}
              </div>
            ))}

            {thinking && (
              <div className="mr-auto rounded-3xl rounded-bl-lg border border-orange-100 bg-[#fffaf2] px-4 py-3 text-sm text-slate-400">
                Reflecting <span className="animate-pulse">•••</span>
              </div>
            )}

            {emergencyVariant && <EmergencyBanner variant={emergencyVariant} />}

            {consentBlocked && (
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Turn on AI Council consent to use the Wisdom Companion.
                <Link href="/settings" className="ml-2 font-semibold underline">Open Settings</Link>
              </div>
            )}

            {error && <p className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
            <div ref={endRef} />
          </div>

          {!emergencyVariant && (
            <form onSubmit={submit} className="sticky bottom-0 border-t border-orange-100 bg-white/95 p-4 backdrop-blur md:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex-1">
                  <span className="sr-only">Ask Indian Wisdom</span>
                  <textarea
                    className="input min-h-[64px] border-orange-100 focus:border-orange-300 focus:ring-orange-100"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void askWisdom(input);
                      }
                    }}
                    placeholder="Ask about sleep, stress, food, meditation, daily rhythm…"
                  />
                </label>
                <button
                  type="submit"
                  disabled={!input.trim() || thinking}
                  className="rounded-2xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Ask Wisdom
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Traditional perspective; check treatment changes with a qualified practitioner.
              </p>
            </form>
          )}
        </section>
      ) : (
        <div className="animate-page-in space-y-5">
          <section className="card space-y-4 border-orange-100">
            <details>
              <summary className="cursor-pointer font-semibold text-slate-800">Reading preferences</summary>
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(["spiritual", "secular", "practical"] as WisdomLanguageStyle[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => chooseStyle(item)}
                      className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                        style === item
                          ? "bg-orange-600 text-white"
                          : "border border-orange-100 bg-white text-slate-600 hover:bg-orange-50"
                      }`}
                    >
                      {item === "practical" ? "Practical only" : `${item} language`}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setTheme("all")}
                    className={`rounded-full px-3 py-2 text-xs font-semibold ${theme === "all" ? "bg-calm-700 text-white" : "border border-slate-200 bg-white text-slate-600"}`}
                  >
                    All themes
                  </button>
                  {THEMES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTheme(item)}
                      className={`rounded-full px-3 py-2 text-xs font-semibold ${theme === item ? "bg-calm-700 text-white" : "border border-slate-200 bg-white text-slate-600"}`}
                    >
                      {WISDOM_THEME_LABELS[item]}
                    </button>
                  ))}
                </div>
              </div>
            </details>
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
                <article key={card.id} className="card flex h-full flex-col gap-4 border-orange-100/80">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">{card.source}</p>
                      <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">{card.title}</h2>
                    </div>
                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-800">
                      {WISDOM_THEME_LABELS[card.theme]}
                    </span>
                  </div>

                  <p className="rounded-3xl bg-[#fffaf2] p-4 text-sm leading-6 text-slate-700">{visiblePerspective}</p>

                  <details className="text-sm text-slate-600">
                    <summary className="cursor-pointer font-semibold text-slate-700">Context, evidence &amp; safety</summary>
                    <dl className="mt-3 space-y-3 border-t border-orange-100 pt-3">
                      <div>
                        <dt className="font-semibold text-slate-800">Tradition context</dt>
                        <dd className="mt-1 leading-6">{card.classicalContext}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-800">Modern evidence</dt>
                        <dd className="mt-1 leading-6">{card.modernEvidence}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-800">Pause or ask first</dt>
                        <dd className="mt-1 leading-6">{card.caution}</dd>
                      </div>
                    </dl>
                  </details>

                  <div className="mt-auto border-t border-orange-100 pt-4">
                    <p className="text-xs leading-5 text-slate-500">{card.sourceNote}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={isSaved ? "btn-primary" : "btn-secondary"}
                        onClick={() => toggleSaved(card.id)}
                      >
                        {isSaved ? "Saved" : "Save"}
                      </button>
                      <a className="btn-secondary" href={card.sourceUrl} target="_blank" rel="noreferrer">
                        Source
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
