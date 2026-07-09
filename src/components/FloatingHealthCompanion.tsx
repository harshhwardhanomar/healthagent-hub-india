"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EmergencyBanner from "@/components/EmergencyBanner";
import { useMember } from "@/components/MemberContext";
import { companionOpening } from "@/lib/council/companion";
import { discoverQuestions } from "@/lib/council/advisors";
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

type DraftContext = {
  text: string;
  agentLabel: string;
  domain: Domain;
  reason: string;
  questions: string[];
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
  return Array.from(new Set([...base, ...specialist])).slice(0, 7);
}

function contextNotes(ctx: DraftContext) {
  return [
    `Companion routed to ${ctx.agentLabel}.`,
    `Reason: ${ctx.reason}`,
    ctx.questions.length ? `Useful follow-up questions: ${ctx.questions.join(" | ")}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export default function FloatingHealthCompanion() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeMember } = useMember();
  const [consented, setConsented] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [showAllExperts, setShowAllExperts] = useState(false);
  const [input, setInput] = useState("");
  const [ctx, setCtx] = useState<DraftContext | null>(null);
  const [emergencyVariant, setEmergencyVariant] = useState<"general" | "mental_health" | null>(null);
  const [photoMessage, setPhotoMessage] = useState("");
  // Founder QA finding: after Submit / picking an expert, the result card
  // rendered below the drawer's visible area with no feedback — it *worked*
  // but felt dead. Track the selected chip and auto-scroll to the result.
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const quickExperts = useMemo(() => quickExpertAgents(), []);
  const allExperts = useMemo(() => fullSelectableAgents(), []);

  useEffect(() => {
    if (ctx && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [ctx]);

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
    setCtx(null);
    setEmergencyVariant(null);
    setPhotoMessage("");
    setShowAllExperts(false);
    setSelectedAgentId(null);
  }

  function openDrawer() {
    setOpen(true);
  }

  function closeDrawer() {
    setOpen(false);
  }

  function routeText(text: string) {
    const route = routeToSpecialist(text);
    if (route.status === "emergency") {
      setEmergencyVariant(route.emergencyVariant);
      setCtx(null);
      return;
    }
    const questions = buildQuestions(route.domain, text);
    setEmergencyVariant(null);
    setSelectedAgentId(route.agent.id);
    setCtx({
      text,
      agentLabel: route.agent.label,
      domain: route.domain,
      reason: route.reason,
      questions,
    });
  }

  function selectExpert(agent: AgentDef) {
    const domain = agent.domain ?? "general";
    const text = input.trim() || `I want to talk to ${agent.label}.`;
    const route = routeToSpecialist(`${text} ${agent.label}`);
    if (route.status === "emergency") {
      setEmergencyVariant(route.emergencyVariant);
      setCtx(null);
      return;
    }
    const selectedDomain = domain;
    setEmergencyVariant(null);
    setSelectedAgentId(agent.id);
    setCtx({
      text,
      agentLabel: agent.label,
      domain: selectedDomain,
      reason: `Expert chip selected from the Council registry: ${agent.label}.`,
      questions: buildQuestions(selectedDomain, text),
    });
  }

  function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || consented !== true) return;
    routeText(text);
  }

  function handlePhoto(file: File | null) {
    if (!file) return;
    setPhotoMessage(
      "Photo selected. Continue in Symptom Photos to save it privately after confirmation."
    );
    sessionStorage.setItem(
      "healthagent.photoDraft",
      JSON.stringify({
        caption: input.trim() || "Companion symptom photo",
        context: "Started from Health Companion drawer. User must upload and confirm in Symptom Photos.",
        fileName: file.name,
      })
    );
  }

  function goToPhotos() {
    router.push("/photos?draft=companion");
    closeDrawer();
  }

  function saveAsSymptom() {
    if (!ctx) return;
    sessionStorage.setItem(
      "healthagent.symptomDraft",
      JSON.stringify({
        description: ctx.text,
        body_area: ctx.domain === "general" ? "" : ctx.agentLabel,
        severity: 3,
        duration_text: "",
        triggers: "",
        notes: contextNotes(ctx),
      })
    );
    router.push("/symptoms?draft=companion");
    closeDrawer();
  }

  function askCouncil() {
    if (!ctx) return;
    sessionStorage.setItem(
      "healthagent.councilDraft",
      `${ctx.text}\n\nCompanion context:\n${contextNotes(ctx)}`
    );
    router.push("/council?draft=companion");
    closeDrawer();
  }

  function prepareSummary() {
    if (!ctx) return;
    sessionStorage.setItem(
      "healthagent.summaryRemembered",
      `${ctx.text}\n\nCompanion context:\n${contextNotes(ctx)}`
    );
    router.push("/summary?draft=companion");
    closeDrawer();
  }

  const drawerVisible = open;

  return (
    <>
      {drawerVisible && (
        <div className="no-print fixed inset-0 z-[70]">
          <button
            type="button"
            aria-label="Close Health Companion"
            className="absolute inset-0 bg-slate-950/28 backdrop-blur-[2px]"
            onClick={closeDrawer}
          />
          <aside
            className={`absolute bottom-0 right-0 flex max-h-[calc(100dvh-1rem)] w-full flex-col overflow-hidden rounded-t-[2rem] border border-white/80 bg-white shadow-[0_-18px_60px_rgba(47,93,124,0.18)] transition-all duration-300 ease-out md:bottom-5 md:right-5 md:h-[min(760px,calc(100dvh-2.5rem))] md:w-[430px] md:rounded-[2rem] ${
              drawerVisible ? "translate-y-0 opacity-100 md:translate-x-0" : "translate-y-6 opacity-0 md:translate-x-8"
            }`}
            aria-label="Health Companion drawer"
          >
            <div className="flex items-center justify-between gap-3 border-b border-sand-200/80 bg-white/90 px-4 py-3">
              <div className="flex items-center gap-3">
                <Image
                  src="/brand/logo-mark.svg"
                  alt=""
                  width={36}
                  height={36}
                  aria-hidden="true"
                  className="h-9 w-9 rounded-full"
                />
                <div>
                  <div className="text-sm font-semibold text-calm-900">Health Companion</div>
                  <div className="text-xs text-slate-500">Not for emergencies. Call 112/108.</div>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="rounded-full border border-sand-200 px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-sand-50"
              >
                Close
              </button>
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
                      closeDrawer();
                    }}
                  >
                    Open Settings
                  </button>
                </div>
              ) : emergencyVariant ? (
                <EmergencyBanner variant={emergencyVariant} />
              ) : (
                <>
                  <div className="rounded-3xl border border-calm-100 bg-calm-50/70 p-4 text-sm leading-6 text-slate-700">
                    <p className="font-medium text-calm-900">{GREETING}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {activeMember ? `For ${activeMember.full_name}. ` : ""}
                      {companionOpening(input || "health companion")}
                    </p>
                  </div>

                  <form onSubmit={send} className="space-y-3">
                    <label className="label" htmlFor="floating-companion-input">
                      Tell the companion
                    </label>
                    <textarea
                      id="floating-companion-input"
                      className="input min-h-[96px]"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Describe how you're feeling, a symptom, or ask a question…"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button type="submit" className="btn-primary" disabled={!input.trim()}>
                        Submit
                      </button>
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
                        {allExperts.map((agent) => {
                          const selected = selectedAgentId === agent.id;
                          return (
                            <button
                              key={agent.id}
                              type="button"
                              aria-pressed={selected}
                              className={`rounded-2xl px-3 py-2 text-left text-xs font-semibold shadow-sm transition duration-150 ${
                                selected
                                  ? "bg-calm-600 text-white shadow-md"
                                  : "bg-white text-slate-700 hover:text-calm-800"
                              }`}
                              onClick={() => selectExpert(agent)}
                            >
                              {selected ? "✓ " : ""}{agent.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {ctx && (
                    <div
                      ref={resultRef}
                      className="animate-in space-y-3 rounded-3xl border border-calm-200 bg-white/95 p-4 shadow-md ring-1 ring-calm-100"
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-calm-700">
                          Talking with: {ctx.agentLabel} intake
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-slate-900">
                          Structured Health Context
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {ctx.text}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-sand-200 bg-sand-50/70 p-3">
                        <div className="text-xs font-semibold text-slate-500">Targeted questions</div>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                          {ctx.questions.map((q) => (
                            <li key={q}>{q}</li>
                          ))}
                        </ul>
                      </div>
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
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      <div className="no-print fixed bottom-5 right-4 z-[80] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:right-6">
        <button
          type="button"
          onClick={openDrawer}
          data-tour="floating-companion"
          className="group relative grid h-16 w-16 place-items-center rounded-full border border-white/80 bg-white shadow-[0_18px_45px_rgba(47,93,124,0.28)] ring-1 ring-calm-700/10 transition duration-200 ease-out hover:scale-105 hover:shadow-[0_22px_55px_rgba(47,93,124,0.34)] focus:outline-none focus:ring-4 focus:ring-calm-300/70 active:scale-95 sm:h-[72px] sm:w-[72px]"
          aria-label="Open Health Companion"
        >
          <span className="absolute inset-1 rounded-full bg-gradient-to-br from-white via-sand-50 to-calm-50" />
          <span className="absolute inset-0 rounded-full border border-white/70" />
          <Image
            src="/brand/logo-mark.svg"
            alt=""
            width={56}
            height={56}
            aria-hidden="true"
            className="relative h-12 w-12 rounded-full object-contain drop-shadow-sm sm:h-14 sm:w-14"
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
