"use client";

// Floating Health Companion — conversational intake drawer.
//
// Founder QA round 2 (2026-07-10):
// 1. The button/drawer must use the EXACT main brand logo (logo-full.png),
//    not the concept mark.
// 2. Selecting an expert or submitting text must NOT dead-end on a static
//    question list — the companion now asks its targeted questions ONE AT A
//    TIME in a chat thread, collects the answers, and only then presents the
//    organised Health Context with next-step actions.
//
// Safety unchanged: consent fails closed; the emergency gate runs on EVERY
// user message (first concern and every answer); doctor TYPE only; nothing
// is saved from this drawer — every action hands off to a page that asks
// the user to review and confirm.

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EmergencyBanner from "@/components/EmergencyBanner";
import { useMember } from "@/components/MemberContext";
import { discoverQuestions } from "@/lib/council/advisors";
import { detectEmergency, isMentalHealthEmergency } from "@/lib/emergency";
import {
  AgentDef,
  Domain,
} from "@/lib/council/registry";
import {
  fullSelectableAgents,
  keywordsForDomain,
  quickExpertAgents,
  routeToSpecialist,
} from "@/lib/council/router";

const CONSENT_BLOCKED_COPY =
  "Turn on AI Council consent in Settings to use this feature.";
const GREETING =
  "How are you feeling today? You can tell me anything — or pick an expert to talk to.";
const DISCLAIMER =
  "This is not a diagnosis or prescription. Please consult a registered medical professional.";
const BRAND_LOGO = "/brand/logo-full.png"; // the ONE brand mark, everywhere.

type Phase = "idle" | "asking" | "done";
type ThreadMsg = { role: "user" | "bot"; text: string };
type QA = { q: string; a: string };

type IntakeContext = {
  concern: string;
  agentLabel: string;
  domain: Domain;
  reason: string;
};

function questionSeedForDomain(domain: Domain, text: string) {
  const keywords = keywordsForDomain(domain).slice(0, 4).join(" ");
  return [text, keywords].filter(Boolean).join(" ");
}

function buildQuestions(domain: Domain, text: string) {
  const base = [
    "When did this start, and is it changing?",
    "How severe is it from 1 to 10?",
    "Any related symptoms or changes you noticed?",
    "Any relevant history, medicines, allergies, reports, or recent photos?",
  ];
  const specialist = discoverQuestions(questionSeedForDomain(domain, text), {
    ageYears: null,
    hasPhotos: false,
  })
    .slice(0, 5)
    .map((q) => q.question);
  // Specialist questions first — they are the reason the user picked an
  // expert; the four generic ones fill in after. Max 6 so intake stays short.
  return Array.from(new Set([...specialist, ...base])).slice(0, 6);
}

function contextNotes(ctx: IntakeContext, qa: QA[]) {
  return [
    `Companion routed to ${ctx.agentLabel}.`,
    `Reason: ${ctx.reason}`,
    ...qa.filter((x) => x.a).map((x) => `Q: ${x.q} — A: ${x.a}`),
  ].join("\n");
}

export default function FloatingHealthCompanion() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeMember } = useMember();
  const [consented, setConsented] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [showAllExperts, setShowAllExperts] = useState(false);
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [thread, setThread] = useState<ThreadMsg[]>([]);
  const [queue, setQueue] = useState<string[]>([]);
  const [qa, setQa] = useState<QA[]>([]);
  const [ctx, setCtx] = useState<IntakeContext | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [emergencyVariant, setEmergencyVariant] = useState<"general" | "mental_health" | null>(null);
  const [photoMessage, setPhotoMessage] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  const quickExperts = useMemo(() => quickExpertAgents(), []);
  const allExperts = useMemo(() => fullSelectableAgents(), []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [thread, phase, emergencyVariant]);

  useEffect(() => {
    let cancelled = false;
    async function loadConsent() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (!cancelled) setConsented(false);
        return;
      }
      const { data } = await supabase
        .from("consents")
        .select("granted")
        .eq("user_id", user.id)
        .eq("consent_type", "ai_council")
        .maybeSingle();
      if (!cancelled) setConsented(data?.granted === true);
    }
    loadConsent();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  function resetConversation() {
    setInput("");
    setPhase("idle");
    setThread([]);
    setQueue([]);
    setQa([]);
    setCtx(null);
    setSelectedAgentId(null);
    setEmergencyVariant(null);
    setPhotoMessage("");
    setShowAllExperts(false);
  }

  function fireEmergency(text: string) {
    setEmergencyVariant(isMentalHealthEmergency(text) ? "mental_health" : "general");
  }

  /** Begin the turn-by-turn intake for a routed concern. */
  function startIntake(concern: string, agentLabel: string, domain: Domain, reason: string, agentId: string) {
    const questions = buildQuestions(domain, concern);
    setCtx({ concern, agentLabel, domain, reason });
    setSelectedAgentId(agentId);
    setQa([]);
    setThread([
      { role: "user", text: concern },
      {
        role: "bot",
        text: `You're with the ${agentLabel} guide. I'll ask a few quick questions — answer what you can, skip anything.\n\n${questions[0]}`,
      },
    ]);
    setQueue(questions);
    setPhase("asking");
    setInput("");
  }

  function routeAndStart(text: string) {
    // Emergency gate — before anything else, always.
    if (detectEmergency(text)) {
      fireEmergency(text);
      return;
    }
    const route = routeToSpecialist(text);
    if (route.status === "emergency") {
      setEmergencyVariant(route.emergencyVariant);
      return;
    }
    startIntake(text, route.agent.label, route.domain, route.reason, route.agent.id);
  }

  function selectExpert(agent: AgentDef) {
    const domain = agent.domain ?? "general";
    const concern = input.trim() || `I want to talk to ${agent.label}.`;
    if (detectEmergency(concern)) {
      fireEmergency(concern);
      return;
    }
    startIntake(
      concern,
      agent.label,
      domain,
      `Expert chip selected from the Council registry: ${agent.label}.`,
      agent.id
    );
  }

  function finishIntake(finalQa: QA[], note?: string) {
    setPhase("done");
    setThread((t) => [
      ...t,
      {
        role: "bot",
        text:
          note ??
          "Thank you — I've organised everything below. Choose what to do next; nothing is saved until you confirm on the next page.",
      },
    ]);
    setQa(finalQa);
  }

  function answerCurrent(answerText: string | null) {
    // null = skipped
    const [current, ...rest] = queue;
    if (!current) return;
    const cleaned = answerText?.trim() ?? "";

    if (cleaned) {
      // Emergency gate on EVERY answer.
      if (detectEmergency(cleaned)) {
        fireEmergency(cleaned);
        return;
      }
      setThread((t) => [...t, { role: "user", text: cleaned }]);
    } else {
      setThread((t) => [...t, { role: "user", text: "(skipped)" }]);
    }

    const nextQa = [...qa, { q: current, a: cleaned }];
    setQa(nextQa);
    setQueue(rest);
    setInput("");

    if (rest.length > 0) {
      setThread((t) => [...t, { role: "bot", text: rest[0] }]);
    } else {
      finishIntake(nextQa);
    }
  }

  function send(e: FormEvent) {
    e.preventDefault();
    if (consented !== true) return;
    const text = input.trim();
    if (phase === "asking") {
      if (!text) return;
      answerCurrent(text);
      return;
    }
    if (!text) return;
    routeAndStart(text);
  }

  function handlePhoto(file: File | null) {
    if (!file) return;
    setPhotoMessage(
      "Photo selected. Continue in Symptom Photos to save it privately after confirmation."
    );
    sessionStorage.setItem(
      "healthagent.photoDraft",
      JSON.stringify({
        caption: input.trim() || ctx?.concern || "Companion symptom photo",
        context: "Started from Health Companion drawer. User must upload and confirm in Symptom Photos.",
        fileName: file.name,
      })
    );
  }

  function goToPhotos() {
    router.push("/photos?draft=companion");
    setOpen(false);
  }

  function saveAsSymptom() {
    if (!ctx) return;
    sessionStorage.setItem(
      "healthagent.symptomDraft",
      JSON.stringify({
        description: ctx.concern,
        body_area: ctx.domain === "general" ? "" : ctx.agentLabel,
        severity: 3,
        duration_text: "",
        triggers: "",
        notes: contextNotes(ctx, qa),
      })
    );
    router.push("/symptoms?draft=companion");
    setOpen(false);
  }

  function askCouncil() {
    if (!ctx) return;
    sessionStorage.setItem(
      "healthagent.councilDraft",
      `${ctx.concern}\n\nCompanion context:\n${contextNotes(ctx, qa)}`
    );
    router.push("/council?draft=companion");
    setOpen(false);
  }

  function prepareSummary() {
    if (!ctx) return;
    sessionStorage.setItem(
      "healthagent.summaryRemembered",
      `${ctx.concern}\n\nCompanion context:\n${contextNotes(ctx, qa)}`
    );
    router.push("/summary?draft=companion");
    setOpen(false);
  }

  const answeredQa = qa.filter((x) => x.a);

  return (
    <>
      {open && (
        <div className="no-print fixed inset-0 z-[70]">
          <button
            type="button"
            aria-label="Close Health Companion"
            className="absolute inset-0 bg-slate-950/28 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <aside
            className="absolute bottom-0 right-0 flex max-h-[calc(100dvh-1rem)] w-full flex-col overflow-hidden rounded-t-[2rem] border border-white/80 bg-white shadow-[0_-18px_60px_rgba(47,93,124,0.18)] md:bottom-5 md:right-5 md:h-[min(760px,calc(100dvh-2.5rem))] md:w-[430px] md:rounded-[2rem]"
            aria-label="Health Companion drawer"
          >
            <div className="flex items-center justify-between gap-3 border-b border-sand-200/80 bg-white/90 px-4 py-3">
              <div className="flex items-center gap-3">
                <Image
                  src={BRAND_LOGO}
                  alt=""
                  width={36}
                  height={36}
                  aria-hidden="true"
                  className="h-9 w-9 rounded-full object-cover"
                />
                <div>
                  <div className="text-sm font-semibold text-calm-900">Health Companion</div>
                  <div className="text-xs text-slate-500">Not for emergencies. Call 112/108.</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {phase !== "idle" && !emergencyVariant && (
                  <button
                    type="button"
                    onClick={resetConversation}
                    className="rounded-full border border-sand-200 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-sand-50"
                  >
                    Start over
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-sand-200 px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-sand-50"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
              {consented !== true ? (
                <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <p className="font-semibold">{CONSENT_BLOCKED_COPY}</p>
                  <button
                    type="button"
                    className="btn-primary mt-3"
                    onClick={() => {
                      router.push("/settings");
                      setOpen(false);
                    }}
                  >
                    Open Settings
                  </button>
                </div>
              ) : emergencyVariant ? (
                <EmergencyBanner variant={emergencyVariant} />
              ) : (
                <>
                  {phase === "idle" && (
                    <div className="rounded-3xl border border-calm-100 bg-calm-50/70 p-4 text-sm leading-6 text-slate-700">
                      <p className="font-medium text-calm-900">{GREETING}</p>
                      {activeMember && (
                        <p className="mt-2 text-xs text-slate-500">For {activeMember.full_name}.</p>
                      )}
                    </div>
                  )}

                  {/* Conversation thread */}
                  {thread.length > 0 && (
                    <div className="space-y-2">
                      {ctx && (
                        <div className="text-xs font-semibold uppercase tracking-wide text-calm-700">
                          Talking with: {ctx.agentLabel} guide
                        </div>
                      )}
                      {thread.map((m, i) => (
                        <div
                          key={i}
                          className={`animate-in max-w-[85%] whitespace-pre-line rounded-3xl px-4 py-2.5 text-sm leading-6 ${
                            m.role === "user"
                              ? "ml-auto rounded-br-lg bg-calm-600 text-white"
                              : "mr-auto rounded-bl-lg border border-sand-200 bg-sand-50/80 text-slate-700"
                          }`}
                        >
                          {m.text}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Compiled context after the last question */}
                  {phase === "done" && ctx && (
                    <div className="animate-in space-y-3 rounded-3xl border border-calm-200 bg-white/95 p-4 shadow-md ring-1 ring-calm-100">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-calm-700">
                          Structured Health Context
                        </p>
                        <p className="mt-1 text-sm font-medium leading-6 text-slate-800">{ctx.concern}</p>
                      </div>
                      {answeredQa.length > 0 && (
                        <dl className="space-y-2 rounded-2xl border border-sand-200 bg-sand-50/70 p-3 text-sm">
                          {answeredQa.map((x) => (
                            <div key={x.q}>
                              <dt className="text-xs font-semibold text-slate-500">{x.q}</dt>
                              <dd className="text-slate-800">{x.a}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      <p className="rounded-2xl border border-sand-200 bg-sand-50/80 px-3 py-2 text-xs font-medium leading-5 text-slate-600">
                        {DISCLAIMER}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className="btn-secondary" onClick={saveAsSymptom}>
                          Save as symptom entry
                        </button>
                        <button type="button" className="btn-secondary" onClick={askCouncil}>
                          Ask the AI Council
                        </button>
                        <button type="button" className="btn-primary" onClick={prepareSummary}>
                          Prepare doctor summary
                        </button>
                      </div>
                      <p className="text-xs text-slate-500">
                        Nothing is saved from this drawer. The next page will ask you to review and confirm.
                      </p>
                    </div>
                  )}

                  {/* Input area */}
                  {phase !== "done" && (
                    <form onSubmit={send} className="space-y-3">
                      {phase === "idle" && (
                        <label className="label" htmlFor="floating-companion-input">
                          Tell the companion
                        </label>
                      )}
                      <textarea
                        id="floating-companion-input"
                        className="input min-h-[72px]"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={
                          phase === "asking"
                            ? "Type your answer…"
                            : "Describe how you're feeling, a symptom, or ask a question…"
                        }
                      />
                      <div className="flex flex-wrap gap-2">
                        <button type="submit" className="btn-primary" disabled={!input.trim()}>
                          {phase === "asking" ? "Answer" : "Submit"}
                        </button>
                        {phase === "asking" && (
                          <>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => answerCurrent(null)}
                            >
                              Skip this question
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() =>
                                finishIntake(qa, "No problem — here's what I've organised so far.")
                              }
                            >
                              Finish now
                            </button>
                          </>
                        )}
                        {phase === "idle" && (
                          <label className="btn-secondary cursor-pointer">
                            Add a photo of your symptom
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              className="sr-only"
                              onChange={(e) => handlePhoto(e.target.files?.[0] ?? null)}
                            />
                          </label>
                        )}
                      </div>
                      {photoMessage && (
                        <div className="rounded-2xl border border-calm-200 bg-calm-50 p-3 text-xs text-calm-900">
                          {photoMessage}
                          <button type="button" className="ml-0 mt-2 block font-semibold underline" onClick={goToPhotos}>
                            Continue to Symptom Photos
                          </button>
                        </div>
                      )}
                    </form>
                  )}

                  {/* Expert chips — only before an intake starts */}
                  {phase === "idle" && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Pick an expert
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {quickExperts.map((agent) => {
                          const selected = selectedAgentId === agent.id;
                          return (
                            <button
                              key={agent.id}
                              type="button"
                              aria-pressed={selected}
                              className={`rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm transition duration-150 ${
                                selected
                                  ? "border-calm-600 bg-calm-600 text-white shadow-md"
                                  : "border-calm-200 bg-white text-calm-800 hover:bg-calm-50"
                              }`}
                              onClick={() => selectExpert(agent)}
                            >
                              {selected ? "✓ " : ""}{agent.label}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          className="rounded-full border border-sand-200 bg-sand-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                          onClick={() => setShowAllExperts((v) => !v)}
                        >
                          Someone else…
                        </button>
                      </div>
                      {showAllExperts && (
                        <div className="grid grid-cols-2 gap-2 rounded-3xl border border-sand-200 bg-sand-50/60 p-3">
                          {allExperts.map((agent) => (
                            <button
                              key={agent.id}
                              type="button"
                              className="rounded-2xl bg-white px-3 py-2 text-left text-xs font-semibold text-slate-700 shadow-sm hover:text-calm-800"
                              onClick={() => selectExpert(agent)}
                            >
                              {agent.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div ref={endRef} />
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      <div className="no-print fixed bottom-5 right-4 z-[80] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:right-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          data-tour="floating-companion"
          className="group relative grid h-16 w-16 place-items-center rounded-full border border-white/80 bg-white shadow-[0_18px_45px_rgba(47,93,124,0.28)] ring-1 ring-calm-700/10 transition duration-200 ease-out hover:scale-105 hover:shadow-[0_22px_55px_rgba(47,93,124,0.34)] focus:outline-none focus:ring-4 focus:ring-calm-300/70 active:scale-95 sm:h-[72px] sm:w-[72px]"
          aria-label="Open Health Companion"
        >
          <Image
            src={BRAND_LOGO}
            alt=""
            width={64}
            height={64}
            aria-hidden="true"
            className="h-[3.35rem] w-[3.35rem] rounded-full object-cover drop-shadow-sm sm:h-[3.85rem] sm:w-[3.85rem]"
          />
          <span className="sr-only">Health Companion</span>
          <span className="pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-sand-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
            Health Companion
          </span>
        </button>
      </div>
    </>
  );
}
