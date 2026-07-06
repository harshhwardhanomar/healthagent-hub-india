"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import EmergencyBanner from "@/components/EmergencyBanner";
import { detectEmergency } from "@/lib/emergency";
import { runMockCouncil, AGENTS } from "@/lib/mockCouncil";
import { CouncilSession, AgentOutput } from "@/lib/types";

const AGENT_EMOJI: Record<string, string> = Object.fromEntries(
  AGENTS.map((a) => [a.name, a.emoji])
);

export default function CouncilPage() {
  const { activeMember } = useMember();
  const [question, setQuestion] = useState("");
  const [sessions, setSessions] = useState<CouncilSession[]>([]);
  const [thinking, setThinking] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [consented, setConsented] = useState<boolean | null>(null);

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
    // Check AI consent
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
      setConsented(data ? data.granted : null);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember || !question.trim()) return;

    // Safety gate: emergency detection stops the normal AI flow
    if (detectEmergency(question)) {
      setEmergency(true);
      const supabase = createClient();
      await supabase.from("council_sessions").insert({
        family_member_id: activeMember.id,
        user_question: question,
        status: "stopped_emergency",
      });
      setQuestion("");
      await load();
      return;
    }

    setEmergency(false);
    setThinking(true);
    const supabase = createClient();
    const { data: session } = await supabase
      .from("council_sessions")
      .insert({
        family_member_id: activeMember.id,
        user_question: question,
        status: "completed",
      })
      .select()
      .single();

    // Mock AI — replace with real LLM later
    const outputs = runMockCouncil(question);
    await supabase.from("agent_outputs").insert(
      outputs.map((o) => ({
        council_session_id: (session as CouncilSession).id,
        ...o,
      }))
    );

    // Small delay so the "thinking" state feels natural
    await new Promise((r) => setTimeout(r, 900));
    setQuestion("");
    setThinking(false);
    await load();
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Health Council"
        subtitle={`Four helpers look at your question from different angles — for ${activeMember.full_name}. They inform and prepare you; they never diagnose.`}
      />

      {consented === false && (
        <div className="card border-amber-200 bg-amber-50 text-sm text-amber-800">
          AI Council consent is switched off in Settings. Turn it on to ask
          questions.
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {AGENTS.map((a) => (
          <div key={a.name} className="card text-center py-4">
            <div className="text-2xl">{a.emoji}</div>
            <div className="text-sm font-medium mt-1">{a.label}</div>
            <div className="text-xs text-slate-500">{a.blurb}</div>
          </div>
        ))}
      </div>

      {emergency && <EmergencyBanner />}

      <form onSubmit={ask} className="card space-y-3">
        <label className="label">
          What would you like the council to look at?
        </label>
        <textarea
          className="input"
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. Amma feels giddy in the mornings. What should we track and ask her doctor?"
          disabled={consented === false}
        />
        <button
          className="btn-primary"
          disabled={thinking || consented === false || !question.trim()}
        >
          {thinking ? "The council is thinking…" : "Ask the council"}
        </button>
        <p className="text-xs text-slate-400">
          Mock AI responses in this version — no real AI model is connected yet.
        </p>
      </form>

      <div className="space-y-5">
        {sessions.map((s) => (
          <div key={s.id} className="space-y-3">
            <div className="flex justify-end">
              <div className="max-w-lg rounded-2xl rounded-br-md bg-calm-600 text-white px-4 py-3 text-sm">
                {s.user_question}
                <div className="text-[10px] text-calm-100 mt-1">
                  {new Date(s.created_at).toLocaleString("en-IN")}
                </div>
              </div>
            </div>
            {s.status === "stopped_emergency" ? (
              <div className="max-w-lg rounded-2xl bg-alert-soft border border-alert-strong/30 px-4 py-3 text-sm text-slate-700">
                ⚠️ This question was flagged as possibly urgent. The council was
                paused and emergency guidance was shown instead.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-3">
                {(s.agent_outputs ?? []).map((o: AgentOutput, i) => (
                  <div key={i} className="card">
                    <div className="text-sm font-semibold text-calm-800 mb-1.5">
                      {AGENT_EMOJI[o.agent_name] ?? "💬"} {o.agent_label}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {o.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
