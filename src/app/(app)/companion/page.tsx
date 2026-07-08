"use client";

// Health Companion intake (Sunday investor POC) — chat-style empathetic intake
// → Extracted Health Context card → Send to Council → doctor-TYPE suggestion.
// Deterministic, no LLM. Emergency gate runs on EVERY user message before
// anything else; when it fires, normal flow stops and the banner speaks alone.
// Companion bubbles are stored as script keys, so switching language mid-chat
// re-renders the whole conversation in the selected language (demo-friendly).

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import EmergencyBanner from "@/components/EmergencyBanner";
import { detectEmergency, isMentalHealthEmergency } from "@/lib/emergency";
import { useI18n, LANGUAGES, Language } from "@/lib/i18n";
import {
  CompanionCouncilResult,
  DEMO_STORIES,
  ExtractedHealthContext,
  SPECIALIST_GUIDES,
  SpecialistGuide,
  SpecialistGuideId,
  companionText,
  detectSpecialistGuide,
  extractHealthContext,
  getSpecialistGuide,
  relatedQuestionKey,
  sendToCouncil,
  specialistGuideToCouncilResult,
} from "@/lib/companionIntake";

type Msg = { role: "user"; text: string } | { role: "companion"; key: string };

const TOTAL_USER_TURNS = 5; // main concern + 4 answers
const AI_COUNCIL_CONSENT_BLOCKED_COPY =
  "To use Health Companion / AI Council, please turn on AI Council consent in Settings.";

function calcAgeYears(dob: string | null): number | null {
  if (!dob) return null;
  return Math.floor(
    (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000)
  );
}

const URGENCY_STYLE: Record<string, string> = {
  routine: "bg-sand-100 text-slate-600",
  soon: "bg-amber-100 text-amber-800",
  urgent: "bg-orange-100 text-orange-800",
  emergency: "bg-red-100 text-red-700",
};

export default function CompanionPage() {
  const { activeMember } = useMember();
  const { lang, setLang } = useI18n();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<"chat" | "review" | "council" | "emergency">("chat");
  const [emVariant, setEmVariant] = useState<"general" | "mental_health">("general");
  const [relKey, setRelKey] = useState("q_related_generic");
  const [ctx, setCtx] = useState<ExtractedHealthContext | null>(null);
  const [result, setResult] = useState<CompanionCouncilResult | null>(null);
  const [storyId, setStoryId] = useState<string | null>(null);
  const [consented, setConsented] = useState<boolean | null>(null);
  const [selectedGuide, setSelectedGuide] = useState<SpecialistGuide | null>(null);
  const [guideNotes, setGuideNotes] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const userTurns = msgs.filter((m) => m.role === "user") as { role: "user"; text: string }[];
  const allUserText = userTurns.map((m) => m.text).join(" \n ");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, phase]);

  // Same consent gate as the AI Council page.
  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("consents")
        .select("granted")
        .eq("user_id", user.id)
        .eq("consent_type", "ai_council")
        .maybeSingle();
      setConsented(data?.granted === true);
    })();
  }, []);

  function restart() {
    setMsgs([]);
    setInput("");
    setPhase("chat");
    setCtx(null);
    setResult(null);
    setStoryId(null);
    setRelKey("q_related_generic");
    setSelectedGuide(null);
    setGuideNotes("");
  }

  function startStory(id: string) {
    restart();
    setStoryId(id);
    const story = DEMO_STORIES.find((s) => s.id === id);
    if (story) setInput(story.turns[0] ?? "");
  }

  function selectGuide(id: SpecialistGuideId) {
    setSelectedGuide(getSpecialistGuide(id));
    setResult(null);
    if (phase === "review" || phase === "council") setPhase("chat");
  }

  function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || phase !== "chat" || consented !== true) return;

    // ── Emergency gate: ALWAYS first, on every message. Fires → full stop. ──
    if (detectEmergency(text)) {
      setMsgs((m) => [...m, { role: "user", text }]);
      setEmVariant(isMentalHealthEmergency(text) ? "mental_health" : "general");
      setPhase("emergency");
      setInput("");
      return;
    }

    const detectedGuide = detectSpecialistGuide(text);
    if (detectedGuide) {
      setSelectedGuide(detectedGuide);
      setResult(null);
    }

    const turnNo = userTurns.length + 1; // this message's user-turn number
    const next: Msg[] = [...msgs, { role: "user", text }];

    if (turnNo === 1) {
      next.push({ role: "companion", key: "ack" }, { role: "companion", key: "q_duration" });
    } else if (turnNo === 2) {
      next.push({ role: "companion", key: "q_severity" });
    } else if (turnNo === 3) {
      const k = relatedQuestionKey(`${allUserText} ${text}`);
      setRelKey(k);
      next.push({ role: "companion", key: k });
    } else if (turnNo === 4) {
      next.push({ role: "companion", key: "q_history" });
    } else if (turnNo >= TOTAL_USER_TURNS) {
      next.push({ role: "companion", key: "close" });
      const turns = [...userTurns.map((m) => m.text), text];
      setCtx(extractHealthContext(turns, relKey));
      setPhase("review");
    }

    setMsgs(next);
    // Demo story: pre-fill the next scripted answer so the presenter just sends.
    const story = storyId ? DEMO_STORIES.find((s) => s.id === storyId) : null;
    setInput(story?.turns[turnNo] ?? "");
  }

  function handleGuideNotes() {
    if (!selectedGuide || consented !== true) return;
    const combinedNotes = [allUserText, guideNotes.trim()].filter(Boolean).join("\n");
    if (detectEmergency(combinedNotes)) {
      setEmVariant(isMentalHealthEmergency(combinedNotes) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }
    const extracted = extractHealthContext(
      [...userTurns.map((m) => m.text), guideNotes.trim()].filter(Boolean),
      relatedQuestionKey(combinedNotes)
    );
    const r = specialistGuideToCouncilResult(
      selectedGuide,
      combinedNotes,
      calcAgeYears(activeMember?.date_of_birth ?? null)
    );
    if (r.status === "stopped_emergency") {
      setEmVariant(isMentalHealthEmergency(combinedNotes) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }
    setCtx(extracted);
    setResult(r);
    setPhase("council");
  }

  function handleSendToCouncil() {
    if (!ctx || consented !== true) return;
    const r = sendToCouncil(ctx, allUserText, calcAgeYears(activeMember?.date_of_birth ?? null));
    if (r.status === "stopped_emergency") {
      setEmVariant(isMentalHealthEmergency(allUserText) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }
    setResult(r);
    setPhase("council");
  }

  const dash = <span className="text-slate-400">— not mentioned</span>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="💬 Health Companion"
        subtitle={`An empathetic intake conversation${activeMember ? ` for ${activeMember.full_name}` : ""} — it organises what you share and points to the right doctor TYPE. It never diagnoses or prescribes.`}
      />

      {consented !== true && (
        <div className="card border-amber-200 bg-amber-50 text-sm text-amber-800">
          {AI_COUNCIL_CONSENT_BLOCKED_COPY}
        </div>
      )}

      {/* Language selector — English · हिन्दी · Hinglish */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Language:</span>
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            onClick={() => setLang(l.code as Language)}
            className={`rounded-full px-3 py-1 text-xs font-medium border ${
              lang === l.code
                ? "bg-calm-600 text-white border-calm-600"
                : "bg-white text-slate-600 border-sand-200 hover:bg-sand-50"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Demo seed stories */}
      {msgs.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {DEMO_STORIES.map((s) => (
            <button
              key={s.id}
              onClick={() => startStory(s.id)}
              className="rounded-xl border border-sand-200 bg-white px-3 py-1.5 text-xs text-slate-600 hover:bg-sand-50"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Call a specialist guide:</span>
        {SPECIALIST_GUIDES.map((guide) => (
          <button
            key={guide.id}
            type="button"
            onClick={() => selectGuide(guide.id)}
            disabled={consented !== true || phase === "emergency"}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
              selectedGuide?.id === guide.id
                ? "border-calm-600 bg-calm-600 text-white"
                : "border-sand-200 bg-white text-slate-600 hover:bg-sand-50"
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {guide.doctorType}
          </button>
        ))}
      </div>

      {/* Chat */}
      <div className="card space-y-3">
        {/* Greeting — rendered live so language switches apply retroactively */}
        <div className="flex">
          <div className="max-w-lg rounded-2xl rounded-bl-md bg-sand-100 px-4 py-3 text-sm text-slate-700">
            🤗 {companionText("greet", lang)}
          </div>
        </div>

        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-lg rounded-2xl rounded-br-md bg-calm-600 text-white px-4 py-3 text-sm">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={i} className="flex">
              <div className="max-w-lg rounded-2xl rounded-bl-md bg-sand-100 px-4 py-3 text-sm text-slate-700">
                🤗 {companionText(m.key, lang)}
              </div>
            </div>
          )
        )}

        {phase === "emergency" && <EmergencyBanner variant={emVariant} />}
        {phase === "emergency" && (
          <p className="text-xs text-slate-500">
            The companion conversation has been paused — this needs real-world help
            first. No recommendation will be shown.
          </p>
        )}

        {selectedGuide && phase !== "emergency" && (
          <div className="rounded-2xl border border-calm-200 bg-calm-50/70 p-4 text-sm text-slate-700 space-y-3">
            <div>
              <div className="text-xs font-semibold uppercase text-calm-700">
                {selectedGuide.label}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Mock specialist guide only, not a doctor consultation. It helps prepare notes for a doctor-type recommendation.
              </p>
            </div>
            <ol className="list-decimal space-y-1 pl-5">
              {selectedGuide.questions.slice(0, 5).map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
            <div className="space-y-2">
              <label htmlFor="guide-notes" className="block text-xs font-semibold text-slate-600">
                Notes from these questions
              </label>
              <textarea
                id="guide-notes"
                className="input min-h-[96px] w-full"
                value={guideNotes}
                onChange={(e) => setGuideNotes(e.target.value)}
                placeholder="Add what you want the guide to remember for this session..."
                disabled={consented !== true}
              />
              <button
                type="button"
                className="btn-primary"
                onClick={handleGuideNotes}
                disabled={consented !== true || !selectedGuide}
              >
                Use these notes for doctor-type guidance
              </button>
              <p className="text-xs text-slate-500">
                Doctor type only. This does not diagnose, prescribe, or suggest medicines.
              </p>
            </div>
          </div>
        )}

        {phase === "chat" && (
          <form onSubmit={send} className="flex gap-2 pt-2">
            <input
              className="input flex-1"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === "hi"
                  ? "यहाँ लिखिए…"
                  : lang === "hinglish"
                    ? "Yahan likhiye…"
                    : "Type here…"
              }
              aria-label="Message to Health Companion"
              disabled={consented !== true}
            />
            <button className="btn-primary" disabled={consented !== true || !input.trim()}>
              ➤
            </button>
          </form>
        )}
        <div ref={endRef} />
      </div>

      {/* Extracted Health Context */}
      {ctx && (phase === "review" || phase === "council") && (
        <div className="card border-calm-200 bg-calm-50/50 space-y-2">
          <h2 className="font-semibold text-calm-800">📋 Extracted Health Context</h2>
          <dl className="grid md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Main concern</dt>
              <dd className="font-medium">{ctx.mainConcern || dash}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Duration</dt>
              <dd className="font-medium">{ctx.duration ?? dash}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Severity</dt>
              <dd className="font-medium">{ctx.severity ?? dash}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Related symptoms (as mentioned)</dt>
              <dd className="font-medium">
                {ctx.relatedSymptoms.length ? ctx.relatedSymptoms.join(", ") : dash}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Known conditions</dt>
              <dd className="font-medium">
                {ctx.knownConditions.length ? ctx.knownConditions.join(", ") : dash}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Medicines mentioned (names only)</dt>
              <dd className="font-medium">
                {ctx.medicinesMentioned.length ? ctx.medicinesMentioned.join(", ") : dash}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Reports / labs mentioned</dt>
              <dd className="font-medium">
                {ctx.reportsLabsMentioned.length ? ctx.reportsLabsMentioned.join(", ") : dash}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Red flags checked</dt>
              <dd className="text-xs text-slate-600">
                {ctx.redFlagsChecked.map((r, i) => (
                  <div key={i}>✓ {r}</div>
                ))}
              </dd>
            </div>
          </dl>

          {consented !== true && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              {AI_COUNCIL_CONSENT_BLOCKED_COPY}
            </p>
          )}

          {phase === "review" && (
            <button
              className="btn-primary"
              onClick={handleSendToCouncil}
              disabled={consented !== true}
            >
              🤝 Send to Council
            </button>
          )}
        </div>
      )}

      {/* Council result */}
      {result && phase === "council" && (
        <div className="card space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-calm-800">🧭 Council suggestion</h2>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${URGENCY_STYLE[result.urgency] ?? URGENCY_STYLE.routine}`}
            >
              {result.urgency}
            </span>
          </div>

          <div>
            <div className="text-xs text-slate-500">Doctor type worth consulting</div>
            <div className="text-xl font-bold text-calm-800">{result.doctorType}</div>
            <div className="text-xs text-slate-500 mt-3">Why</div>
            <p className="text-sm text-slate-600 mt-1">{result.reason}</p>
            <p className="text-xs text-slate-500 mt-1">{result.urgencyNote}</p>
          </div>

          {result.relatedQuestions.length > 0 && (
            <div>
              <div className="text-sm font-semibold text-calm-800 mb-1.5">
                🔍 Related things worth noting (for your doctor, not for self-diagnosis)
              </div>
              <ul className="space-y-1.5">
                {result.relatedQuestions.map((q, i) => (
                  <li key={i} className="text-sm text-slate-600">
                    • {q.question}
                    <span className="block text-xs text-slate-400">{q.why}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <div className="text-sm font-semibold text-calm-800 mb-1.5">
              📄 What to tell the doctor
            </div>
            <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
              {result.doctorPrep.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>

          <p className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs font-medium text-slate-600">
            ⚕️ {result.disclaimer}
          </p>
        </div>
      )}

      {(phase !== "chat" || msgs.length > 0) && (
        <button onClick={restart} className="btn-secondary">
          ↺ Start a new conversation
        </button>
      )}
    </div>
  );
}
