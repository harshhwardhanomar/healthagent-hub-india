"use client";

// Floating Health Companion — REAL-MODEL chat drawer (founder decision
// 2026-07-10: Companion goes real-AI first, Council stays mock).
//
// The model lives server-side behind /api/companion, which enforces IN ORDER:
// auth → consent (fail-closed) → deterministic emergency gate → model call →
// deterministic output safety check. This client ALSO pre-checks emergencies
// before sending (belt and braces) and renders the banner on either signal.
// Nothing is saved from this drawer — every action hands off to a page that
// asks the user to review and confirm.

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EmergencyBanner from "@/components/EmergencyBanner";
import { useMember } from "@/components/MemberContext";
import { detectEmergency, isMentalHealthEmergency } from "@/lib/emergency";
import { AgentDef } from "@/lib/council/registry";
import { fullSelectableAgents, quickExpertAgents } from "@/lib/council/router";
import {
  CompactIndianWisdom,
  compactIndianWisdomForConcern,
} from "@/lib/indianWisdom";

const CONSENT_BLOCKED_COPY =
  "Turn on AI Council consent in Settings to use this feature.";
const GREETING = "What would you like help with today?";
const DISCLAIMER =
  "General guidance—not a diagnosis. Check treatment changes with a qualified professional.";
const BRAND_LOGO = "/brand/logo-full.png"; // the ONE brand mark, everywhere.
const FALLBACK_NOTE =
  "The smart companion is offline right now. You can still use the guided intake on the Companion page.";
const WISDOM_PROMPT_KEY = "hah_wisdom_prompt_v1";
const AYURVEDA_AGENT_ID = "ayurveda_wellness";
const AYURVEDA_AGENT_LABEL = "Ayurveda & Wellness";

type ThreadMsg = {
  role: "user" | "assistant";
  content: string;
  kind?: "chat" | "wisdom";
  wisdom?: CompactIndianWisdom;
  wisdomConcern?: string;
};

// ---- Suggested-action protocol -------------------------------------------
// The model may end a reply with a tag like [[ACTION:log_meal]] (instructed
// in COMPANION_SYSTEM_PROMPT). We strip it from the visible text and map it
// to a real button via the FIXED table below. Unknown slugs are ignored —
// the model can never inject arbitrary navigation.
const ACTION_RE = /\n?\s*\[\[\s*ACTION\s*:\s*([a-z_]+)\s*\]\]\s*$/i;

const OKAY_USER_TEXT = "I'm okay for now 👍";
const OKAY_REPLY = "Take care. I’m here whenever you need me.";

function transcriptNotes(thread: ThreadMsg[], guide: string | null) {
  const lines = thread.filter((m) => m.kind !== "wisdom").map(
    (m) => `${m.role === "user" ? "You" : "Companion"}: ${m.content}`
  );
  return [
    guide ? `Companion guide: ${guide}.` : null,
    "Conversation notes:",
    ...lines,
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 2000);
}

export default function FloatingHealthCompanion() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeMember } = useMember();
  const [consented, setConsented] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [showAllExperts, setShowAllExperts] = useState(false);
  const [input, setInput] = useState("");
  const [thread, setThread] = useState<ThreadMsg[]>([]);
  const [guide, setGuide] = useState<string | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const [offline, setOffline] = useState(false);
  const [emergencyVariant, setEmergencyVariant] = useState<"general" | "mental_health" | null>(null);
  const [photoMessage, setPhotoMessage] = useState("");
  const [suggestedAction, setSuggestedAction] = useState<string | null>(null);
  const [okayClicked, setOkayClicked] = useState(false);
  const [wisdomEnabled, setWisdomEnabled] = useState(false);
  const shownWisdomTopicsRef = useRef<Set<string>>(new Set());
  const endRef = useRef<HTMLDivElement | null>(null);

  const quickExperts = useMemo(() => quickExpertAgents(), []);
  const allExperts = useMemo(() => fullSelectableAgents(), []);
  const started = thread.length > 0;
  const hasReply = thread.some((m) => m.role === "assistant");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [thread, thinking, emergencyVariant]);

  useEffect(() => {
    setWisdomEnabled(localStorage.getItem(WISDOM_PROMPT_KEY) !== "off");
  }, []);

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
    setThread([]);
    setGuide(null);
    setSelectedAgentId(null);
    setThinking(false);
    setOffline(false);
    setEmergencyVariant(null);
    setPhotoMessage("");
    setShowAllExperts(false);
    setSuggestedAction(null);
    setOkayClicked(false);
    shownWisdomTopicsRef.current.clear();
    setWisdomEnabled(localStorage.getItem(WISDOM_PROMPT_KEY) !== "off");
  }

  // FIXED slug → button map. The router targets are real app pages only.
  function actionForSlug(slug: string): { label: string; go: () => void } | null {
    const nav = (path: string) => () => {
      router.push(path);
      setOpen(false);
    };
    switch (slug) {
      case "log_symptom":
        return { label: "📝 Save as symptom entry", go: saveAsSymptom };
      case "add_photo":
        return { label: "📷 Add a symptom photo", go: nav("/photos?draft=companion") };
      case "log_meal":
        return { label: "🍽️ Log this meal", go: nav("/lifestyle") };
      case "log_vitals":
        return { label: "📈 Log vitals / readings", go: nav("/labs") };
      case "add_report":
        return { label: "🧾 Add a lab report", go: nav("/labs") };
      case "add_medicine":
        return { label: "💊 Add medicine / prescription", go: nav("/medicines") };
      case "family_members":
        return { label: "👨‍👩‍👧 Family members", go: nav("/members") };
      case "doctor_summary":
        return { label: "🩺 Prepare doctor summary", go: prepareSummary };
      case "ai_council":
        return { label: "🤝 Ask the AI Council", go: askCouncil };
      default:
        return null;
    }
  }

  function clickOkay() {
    if (thinking || okayClicked) return;
    setOkayClicked(true);
    setSuggestedAction(null);
    // Deterministic closing exchange — no model call needed (or wanted).
    setThread((t) => [
      ...t,
      { role: "user", content: OKAY_USER_TEXT },
      { role: "assistant", content: OKAY_REPLY },
    ]);
  }

  async function sendToModel(nextThread: ThreadMsg[], guideLabel: string | null) {
    setThinking(true);
    try {
      const res = await fetch("/api/companion", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: nextThread
            .filter((message) => message.kind !== "wisdom")
            .map(({ role, content }) => ({ role, content })),
          guide: guideLabel,
        }),
      });
      if (res.status === 403) {
        setConsented(false);
        return;
      }
      const data = (await res.json().catch(() => null)) as {
        reply?: string;
        emergency?: "general" | "mental_health";
        fallback?: boolean;
      } | null;
      if (!data) {
        setOffline(true);
        return;
      }
      if (data.emergency) {
        setEmergencyVariant(data.emergency);
        return;
      }
      if (data.fallback || !data.reply) {
        setOffline(true);
        return;
      }
      // Extract a trailing [[ACTION:x]] tag (if any) → suggested button.
      let reply = (data.reply as string).trim();
      const actionMatch = reply.match(ACTION_RE);
      if (actionMatch) {
        reply = reply.replace(ACTION_RE, "").trim();
        setSuggestedAction(actionMatch[1].toLowerCase());
      } else {
        setSuggestedAction(null);
      }
      const latestConcern = latestUserConcernFrom(nextThread);
      const compactWisdom = compactIndianWisdomForConcern(latestConcern);
      const shouldShowWisdom = Boolean(
        compactWisdom &&
          localStorage.getItem(WISDOM_PROMPT_KEY) !== "off" &&
          guideLabel !== AYURVEDA_AGENT_LABEL &&
          !shownWisdomTopicsRef.current.has(compactWisdom.topicKey)
      );
      if (shouldShowWisdom && compactWisdom) {
        shownWisdomTopicsRef.current.add(compactWisdom.topicKey);
      }
      const wisdomMessage: ThreadMsg | null =
        shouldShowWisdom && compactWisdom
          ? {
              role: "assistant",
              content: compactWisdom.summary,
              kind: "wisdom",
              wisdom: compactWisdom,
              wisdomConcern: latestConcern,
            }
          : null;
      setThread((t) => [
        ...t,
        { role: "assistant", content: reply },
        ...(wisdomMessage ? [wisdomMessage] : []),
      ]);
      setWisdomEnabled(localStorage.getItem(WISDOM_PROMPT_KEY) !== "off");
    } catch {
      setOffline(true);
    } finally {
      setThinking(false);
    }
  }

  function submitMessage(text: string, guideLabel: string | null = guide) {
    const cleaned = text.trim();
    if (!cleaned || thinking) return;
    // Client-side emergency pre-check (the server re-checks regardless).
    if (detectEmergency(cleaned)) {
      setEmergencyVariant(isMentalHealthEmergency(cleaned) ? "mental_health" : "general");
      return;
    }
    const nextThread: ThreadMsg[] = [...thread, { role: "user", content: cleaned }];
    setThread(nextThread);
    setInput("");
    setSuggestedAction(null);
    setOkayClicked(false);
    void sendToModel(nextThread, guideLabel);
  }

  function send(e: FormEvent) {
    e.preventDefault();
    if (consented !== true) return;
    submitMessage(input);
  }

  function selectExpert(agent: AgentDef) {
    if (thinking) return;
    setGuide(agent.label);
    setSelectedAgentId(agent.id);
    setShowAllExperts(false);
    const opening =
      input.trim() || `I'd like to talk to a ${agent.label.toLowerCase()}.`;
    submitMessage(opening, agent.label);
  }

  function handlePhoto(file: File | null) {
    if (!file) return;
    setPhotoMessage(
      "Photo selected. Continue in Symptom Photos to save it privately after confirmation."
    );
    sessionStorage.setItem(
      "healthagent.photoDraft",
      JSON.stringify({
        caption: input.trim() || thread.find((m) => m.role === "user")?.content || "Companion symptom photo",
        context: "Started from Health Companion drawer. User must upload and confirm in Symptom Photos.",
        fileName: file.name,
      })
    );
  }

  function goToPhotos() {
    router.push("/photos?draft=companion");
    setOpen(false);
  }

  function firstConcern() {
    return thread.find((m) => m.role === "user")?.content ?? "";
  }

  function latestUserConcernFrom(items: ThreadMsg[]) {
    return [...items].reverse().find((m) => m.role === "user")?.content ?? "";
  }

  function saveAsSymptom() {
    if (!started) return;
    sessionStorage.setItem(
      "healthagent.symptomDraft",
      JSON.stringify({
        description: firstConcern(),
        body_area: guide ?? "",
        severity: 3,
        duration_text: "",
        triggers: "",
        notes: transcriptNotes(thread, guide),
      })
    );
    router.push("/symptoms?draft=companion");
    setOpen(false);
  }

  function askCouncil() {
    if (!started) return;
    sessionStorage.setItem(
      "healthagent.councilDraft",
      `${firstConcern()}\n\n${transcriptNotes(thread, guide)}`
    );
    router.push("/council?draft=companion");
    setOpen(false);
  }

  function prepareSummary() {
    if (!started) return;
    sessionStorage.setItem(
      "healthagent.summaryRemembered",
      `${firstConcern()}\n\n${transcriptNotes(thread, guide)}`
    );
    router.push("/summary?draft=companion");
    setOpen(false);
  }

  function openWisdom(concern = latestUserConcernFrom(thread) || firstConcern()) {
    sessionStorage.setItem("healthagent.wisdomDraft", concern);
    router.push("/wisdom?from=companion");
    setOpen(false);
  }

  function stopWisdomPrompts() {
    localStorage.setItem(WISDOM_PROMPT_KEY, "off");
    setWisdomEnabled(false);
  }

  function askAyurvedaFollowUp(concern = latestUserConcernFrom(thread) || firstConcern()) {
    if (thinking) return;
    setGuide(AYURVEDA_AGENT_LABEL);
    setSelectedAgentId(AYURVEDA_AGENT_ID);
    const opening = `Tell me more about the Indian Wisdom perspective on: ${concern}`;
    submitMessage(opening, AYURVEDA_AGENT_LABEL);
  }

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
            className="animate-drawer-in absolute bottom-0 right-0 flex max-h-[calc(100dvh-1rem)] w-full flex-col overflow-hidden rounded-t-[2rem] border border-sky-100 bg-gradient-to-b from-sky-50 via-white to-white shadow-[0_-18px_60px_rgba(47,93,124,0.18)] md:bottom-5 md:right-5 md:h-[min(780px,calc(100dvh-2.5rem))] md:w-[480px] md:rounded-[2rem]"
            aria-label="Health Companion drawer"
          >
            <div className="flex items-center justify-between gap-3 border-b border-sky-100 bg-sky-50/90 px-4 py-3 backdrop-blur">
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
                {started && !emergencyVariant && (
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
                  {!started && (
                    <div className="rounded-3xl border border-sky-100 bg-white/75 p-4 text-sm leading-6 text-slate-700 shadow-sm">
                      <p className="font-medium text-calm-900">{GREETING}</p>
                      {activeMember && (
                        <p className="mt-2 text-xs text-slate-500">For {activeMember.full_name}.</p>
                      )}
                    </div>
                  )}

                  {started && (
                    <div className="space-y-2">
                      {guide && (
                        <div className="text-xs font-semibold uppercase tracking-wide text-calm-700">
                          Talking with: {guide} guide
                        </div>
                      )}
                      {thread.map((m, i) => {
                        if (m.kind === "wisdom" && m.wisdom) {
                          return (
                            <article
                              key={i}
                              className="animate-in mr-auto max-w-[94%] rounded-3xl rounded-bl-lg border border-orange-200 bg-gradient-to-br from-orange-50 via-[#fffaf1] to-white p-4 text-sm text-slate-700 shadow-sm"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-orange-700">
                                    Indian Wisdom
                                  </p>
                                  <h3 className="mt-1 font-semibold text-slate-900">
                                    {m.wisdom.title.replace("Indian Wisdom · ", "")}
                                  </h3>
                                </div>
                                <span className="rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-semibold text-orange-800 ring-1 ring-orange-100">
                                  Source-aware
                                </span>
                              </div>
                              <p className="mt-2 leading-5">{m.wisdom.summary}</p>
                              <p className="mt-2 rounded-2xl bg-white/80 px-3 py-2 leading-5">
                                <strong>Try:</strong> {m.wisdom.action}
                              </p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  className="rounded-full bg-orange-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-700"
                                  onClick={() => askAyurvedaFollowUp(m.wisdomConcern)}
                                >
                                  Ask Wisdom Guide
                                </button>
                                <button
                                  type="button"
                                  className="rounded-full border border-orange-200 bg-white px-3 py-2 text-xs font-semibold text-orange-900"
                                  onClick={() => openWisdom(m.wisdomConcern)}
                                >
                                  Continue in Wisdom
                                </button>
                              </div>
                              <details className="mt-3 text-xs text-slate-500">
                                <summary className="cursor-pointer font-semibold text-slate-600">
                                  Sources &amp; safety
                                </summary>
                                <div className="mt-2 space-y-2 border-t border-orange-100 pt-2 leading-5">
                                  {m.wisdom.citations.map((citation) => (
                                    <a
                                      key={citation.url}
                                      href={citation.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="block font-medium text-calm-700 underline decoration-calm-200 underline-offset-2"
                                    >
                                      {citation.label}
                                    </a>
                                  ))}
                                  <p>{m.wisdom.caution}</p>
                                  {wisdomEnabled && (
                                    <button type="button" className="font-semibold underline" onClick={stopWisdomPrompts}>
                                      Hide future Wisdom suggestions
                                    </button>
                                  )}
                                </div>
                              </details>
                            </article>
                          );
                        }

                        return (
                          <div
                            key={i}
                            className={`animate-in max-w-[88%] whitespace-pre-line rounded-3xl px-4 py-2.5 text-sm leading-6 ${
                              m.role === "user"
                                ? "ml-auto rounded-br-lg bg-calm-600 text-white"
                                : "mr-auto rounded-bl-lg border border-sky-100 bg-white/90 text-slate-700 shadow-sm"
                            }`}
                          >
                            {m.content}
                          </div>
                        );
                      })}
                      {thinking && (
                        <div className="mr-auto max-w-[85%] rounded-3xl rounded-bl-lg border border-sand-200 bg-sand-50/80 px-4 py-2.5 text-sm text-slate-400">
                          <span className="inline-flex gap-1">
                            <span className="animate-pulse">●</span>
                            <span className="animate-pulse [animation-delay:150ms]">●</span>
                            <span className="animate-pulse [animation-delay:300ms]">●</span>
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {offline && (
                    <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                      <p>{FALLBACK_NOTE}</p>
                      <button
                        type="button"
                        className="btn-secondary mt-3"
                        onClick={() => {
                          router.push("/companion");
                          setOpen(false);
                        }}
                      >
                        Open guided intake
                      </button>
                    </div>
                  )}

                  {hasReply && (
                    <div className="animate-in space-y-3 rounded-3xl border border-sky-100 bg-white/90 p-3 shadow-sm">
                      {(() => {
                        const action = suggestedAction ? actionForSlug(suggestedAction) : null;
                        if (!action || thinking) return null;
                        return (
                          <button
                            type="button"
                            className="btn-primary w-full animate-in"
                            onClick={action.go}
                          >
                            {action.label} →
                          </button>
                        );
                      })()}
                      {!okayClicked && !thinking && (
                        <button
                          type="button"
                          className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-calm-800 hover:bg-sky-100"
                          onClick={clickOkay}
                        >
                          {OKAY_USER_TEXT}
                        </button>
                      )}
                      <details className="rounded-2xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs">
                        <summary className="cursor-pointer font-semibold text-slate-600">More actions</summary>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" className="btn-secondary" onClick={saveAsSymptom}>
                            Save symptom
                          </button>
                          <button type="button" className="btn-secondary" onClick={askCouncil}>
                            Ask AI Council
                          </button>
                          <button type="button" className="btn-secondary" onClick={prepareSummary}>
                            Doctor summary
                          </button>
                        </div>
                      </details>
                      <p className="text-xs leading-5 text-slate-500">
                        {DISCLAIMER} Nothing saves until you confirm.
                      </p>
                    </div>
                  )}

                  {!offline && (
                    <form onSubmit={send} className="sticky bottom-0 z-10 space-y-3 rounded-3xl border border-sky-100 bg-white/95 p-3 shadow-[0_-10px_30px_rgba(47,93,124,0.08)] backdrop-blur">
                      {!started && (
                        <label className="label" htmlFor="floating-companion-input">
                          Tell the companion
                        </label>
                      )}
                      <textarea
                        id="floating-companion-input"
                        className="input min-h-[72px]"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                          // Chat-standard keys: Enter sends, Shift+Enter = new line.
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            if (consented === true) submitMessage(input);
                          }
                        }}
                        placeholder={
                          started
                            ? "Type your reply… (Enter to send, Shift+Enter for a new line)"
                            : "Describe how you're feeling, a symptom, or ask a question…"
                        }
                      />
                      <div className="flex flex-wrap gap-2">
                        <button type="submit" className="btn-primary" disabled={!input.trim() || thinking}>
                          {started ? "Send" : "Submit"}
                        </button>
                        {!started && (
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

                  {!started && (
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
