"use client";

// AI Health Council — expanded mock registry (missions M-011/M-012/M-013).
// Gates run first (consent, emergency), then the rule-based engine routes to
// General Physician + max selected specialists. No real LLM is connected.

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import EmergencyBanner from "@/components/EmergencyBanner";
import { detectEmergency, isMentalHealthEmergency } from "@/lib/emergency";
import { runCouncil } from "@/lib/council/engine";
import { REGISTRY, SPECIALIST_CAP } from "@/lib/council/registry";
import { CouncilSession, AgentOutput } from "@/lib/types";
import { Bi } from "@/lib/i18n";

// Special agent_output rows that carry structured JSON in `content`.
const REC_AGENT = "specialist_recommendation";
const DISCOVERY_AGENT = "hidden_symptom_discovery";
const PREP_AGENT = "doctor_prep";
const QC_AGENT = "quality_checker";
const AI_COUNCIL_CONSENT_BLOCKED_COPY =
  "To use Health Companion / AI Council, please turn on AI Council consent in Settings.";

function calcAgeYears(dob: string | null): number | null {
  if (!dob) return null;
  return Math.floor(
    (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000)
  );
}

function tryParse<T>(s: string): T | null {
  try {
    return JSON.parse(s) as T;
  } catch {
    return null;
  }
}

const URGENCY_STYLE: Record<string, string> = {
  routine: "bg-sand-100 text-slate-600",
  soon: "bg-amber-100 text-amber-800",
  urgent: "bg-orange-100 text-orange-800",
  emergency: "bg-red-100 text-red-700",
};

export default function CouncilPage() {
  const { activeMember } = useMember();
  const [question, setQuestion] = useState("");
  const [sessions, setSessions] = useState<CouncilSession[]>([]);
  const [thinking, setThinking] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [emergencyVariant, setEmergencyVariant] = useState<"general" | "mental_health">("general");
  const [consented, setConsented] = useState<boolean | null>(null);
  const [rememberedBySession, setRememberedBySession] = useState<Record<string, string>>({});

  async function load() {
    if (!activeMember) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("council_sessions")
      .select("*, agent_outputs(*)")
      .eq("family_member_id", activeMember.id)
      .order("created_at", { ascending: false })
      .limit(10);
    setSessions((data as CouncilSession[]) ?? []);
  }

  useEffect(() => {
    load();
    const draft = sessionStorage.getItem("healthagent.councilDraft");
    if (draft) {
      setQuestion(draft);
      sessionStorage.removeItem("healthagent.councilDraft");
    }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  async function runCouncilQuestion(userQuestion: string) {
    const cleanQuestion = userQuestion.trim();
    if (!activeMember || !cleanQuestion || consented !== true) return;

    // Emergency gate — before anything else, always.
    if (detectEmergency(cleanQuestion)) {
      setEmergency(true);
      setEmergencyVariant(isMentalHealthEmergency(cleanQuestion) ? "mental_health" : "general");
      const supabase = createClient();
      await supabase.from("council_sessions").insert({
        family_member_id: activeMember.id,
        user_question: cleanQuestion,
        status: "stopped_emergency",
      });
      setQuestion("");
      await load();
      return;
    }

    setEmergency(false);
    setThinking(true);
    const supabase = createClient();

    // Light context for routing/discovery: recent symptom text + photo presence.
    const [recentSymptoms, photoCount] = await Promise.all([
      supabase
        .from("symptoms")
        .select("description, body_area")
        .eq("family_member_id", activeMember.id)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("symptom_photos")
        .select("id", { count: "exact", head: true })
        .eq("family_member_id", activeMember.id),
    ]);

    const result = runCouncil({
      question: cleanQuestion,
      ageYears: calcAgeYears(activeMember.date_of_birth),
      recentSymptomText: ((recentSymptoms.data as { description: string; body_area: string | null }[]) ?? [])
        .map((s) => `${s.description} ${s.body_area ?? ""}`)
        .join(" "),
      hasPhotos: (photoCount.count ?? 0) > 0,
    });

    const { data: session } = await supabase
      .from("council_sessions")
      .insert({
        family_member_id: activeMember.id,
        user_question: cleanQuestion,
        status: result.status === "stopped_emergency" ? "stopped_emergency" : "completed",
      })
      .select()
      .single();

    // Flatten the structured result into agent_outputs rows.
    const rows: Omit<AgentOutput, "id">[] = result.messages.map((m) => ({
      council_session_id: (session as CouncilSession).id,
      agent_name: m.agentId,
      agent_label: m.agentLabel,
      content: m.text,
    }));
    if (result.recommendation)
      rows.push({
        council_session_id: (session as CouncilSession).id,
        agent_name: REC_AGENT,
        agent_label: "Suggested specialist to consider",
        content: JSON.stringify(result.recommendation),
      });
    if (result.discoveryQuestions.length > 0)
      rows.push({
        council_session_id: (session as CouncilSession).id,
        agent_name: DISCOVERY_AGENT,
        agent_label: "Helpful details to note down",
        content: JSON.stringify(result.discoveryQuestions),
      });
    if (result.doctorPrep.length > 0)
      rows.push({
        council_session_id: (session as CouncilSession).id,
        agent_name: PREP_AGENT,
        agent_label: "Before the doctor visit",
        content: JSON.stringify(result.doctorPrep),
      });
    rows.push({
      council_session_id: (session as CouncilSession).id,
      agent_name: QC_AGENT,
      agent_label: "Quality Checker",
      content: JSON.stringify(result.qualityCheck),
    });
    await supabase.from("agent_outputs").insert(rows);

    await new Promise((r) => setTimeout(r, 700));
    setQuestion("");
    setThinking(false);
    await load();
  }

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    await runCouncilQuestion(question);
  }

  async function rerunWithRemembered(session: CouncilSession) {
    const remembered = (rememberedBySession[session.id] ?? "").trim();
    if (!remembered) return;
    await runCouncilQuestion(
      `${session.user_question}\n\nAdditional remembered information: ${remembered}`
    );
    setRememberedBySession((prev) => ({ ...prev, [session.id]: "" }));
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  const specialists = REGISTRY.filter((a) => a.kind === "specialist");

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Health Council"
        subtitle={`A ${specialists.length + 1}-member council for ${activeMember.full_name} — only the relevant members answer each question (max ${SPECIALIST_CAP} specialists). They inform and prepare you; they never diagnose or prescribe.`}
      />

      {consented !== true && (
        <div className="card border-amber-200/80 bg-amber-50/90 text-sm font-medium leading-6 text-amber-900">
          {AI_COUNCIL_CONSENT_BLOCKED_COPY}
        </div>
      )}

      {emergency && <EmergencyBanner variant={emergencyVariant} />}

      <form onSubmit={ask} className="card space-y-4 border-calm-100 bg-white/90">
        <label className="label">
          <Bi k="council.question" />
        </label>
        <textarea
          className="input"
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. Amma feels giddy in the mornings. What should we track and ask her doctor?"
          disabled={consented !== true}
        />
        <button
          className="btn-primary"
          disabled={thinking || consented !== true || !question.trim()}
        >
          {thinking ? <Bi k="council.thinking" /> : <Bi k="council.ask" />}
        </button>
        <p className="text-xs text-slate-400">
          Rule-based mock council in this version — no real AI model is
          connected yet. The Safety Guard reviews every question first.
        </p>
      </form>

      <div className="space-y-5">
        {sessions.map((s) => {
          const outputs = s.agent_outputs ?? [];
          const agentMsgs = outputs.filter(
            (o) => ![REC_AGENT, DISCOVERY_AGENT, PREP_AGENT, QC_AGENT].includes(o.agent_name)
          );
          const rec = outputs.find((o) => o.agent_name === REC_AGENT);
          const disc = outputs.find((o) => o.agent_name === DISCOVERY_AGENT);
          const prep = outputs.find((o) => o.agent_name === PREP_AGENT);
          const recData = rec
            ? tryParse<{ specialty: string; reason: string; urgency: string; urgencyNote: string; gpFallback: string }>(rec.content)
            : null;
          const discData = disc
            ? tryParse<{ question: string; why: string }[]>(disc.content)
            : null;
          const prepData = prep ? tryParse<string[]>(prep.content) : null;

          return (
            <div key={s.id} className="space-y-3">
              <div className="flex justify-end">
                <div className="max-w-lg rounded-3xl rounded-br-md bg-calm-700 px-4 py-3 text-sm leading-6 text-white shadow-[0_12px_28px_rgba(47,93,124,0.18)]">
                  {s.user_question}
                  <div className="text-[10px] text-calm-100 mt-1">
                    {new Date(s.created_at).toLocaleString("en-IN")}
                  </div>
                </div>
              </div>

              {s.status === "stopped_emergency" ? (
                <div className="max-w-lg rounded-3xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-slate-700">
                  ⚠️ This question was flagged as possibly urgent. The council
                  was paused and emergency guidance was shown instead.
                </div>
              ) : (
                <>
                  <div className="grid md:grid-cols-2 gap-3">
                    {agentMsgs.map((o, i) => (
                      <div key={i} className="card border-white/80 bg-white/90">
                        <div className="text-sm font-semibold text-calm-800 mb-1.5">
                          {o.agent_label}
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {o.content}
                        </p>
                      </div>
                    ))}
                  </div>

                  {recData && (
                    <div className="card border-calm-100 bg-gradient-to-br from-white/90 to-calm-50/70">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-calm-800">
                        🧭 Suggested specialist to consider
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${URGENCY_STYLE[recData.urgency] ?? URGENCY_STYLE.routine}`}
                        >
                          {recData.urgency}
                        </span>
                      </div>
                      <p className="text-sm mt-1.5">
                        <span className="font-medium">{recData.specialty}</span>{" "}
                        — {recData.reason}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {recData.urgencyNote}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {recData.gpFallback}
                      </p>
                    </div>
                  )}

                  {discData && discData.length > 0 && (
                    <div className="card border-white/80 bg-white/90">
                      <div className="text-sm font-semibold text-calm-800 mb-1.5">
                        Helpful details to note down (for your doctor, not for
                        self-diagnosis)
                      </div>
                      <ul className="space-y-1.5">
                        {discData.map((q, i) => (
                          <li key={i} className="text-sm text-slate-600">
                            • {q.question}
                            <span className="block text-xs text-slate-400">
                              {q.why}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {prepData && prepData.length > 0 && (
                    <div className="card border-white/80 bg-white/90">
                      <div className="text-sm font-semibold text-calm-800 mb-1.5">
                        Before the doctor visit
                      </div>
                      <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                        {prepData.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="card space-y-3 border-sand-200/80 bg-sand-50/70">
                    <label className="label" htmlFor={`remembered-${s.id}`}>
                      Anything else you remembered?
                    </label>
                    <textarea
                      id={`remembered-${s.id}`}
                      className="input bg-white"
                      rows={3}
                      value={rememberedBySession[s.id] ?? ""}
                      onChange={(e) =>
                        setRememberedBySession((prev) => ({
                          ...prev,
                          [s.id]: e.target.value,
                        }))
                      }
                      placeholder="Add a detail you remembered after reading this, then rerun the same safe preparation flow."
                      disabled={thinking || consented !== true}
                    />
                    <p className="text-xs text-slate-500">
                      This updates the preparation summary. It does not diagnose or prescribe.
                    </p>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => rerunWithRemembered(s)}
                      disabled={
                        thinking ||
                        consented !== true ||
                        !(rememberedBySession[s.id] ?? "").trim()
                      }
                    >
                      Update and rerun
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
