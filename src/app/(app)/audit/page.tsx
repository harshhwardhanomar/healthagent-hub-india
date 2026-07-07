"use client";

// Council Session Audit View (mission M-015) — founder/debug view.
// Read-only: routing, agent outputs, recommendation, discovery, quality checks,
// emergency stops. Lives inside the authenticated app; RLS scopes all queries
// to this account. Audit trails are read, never edited.

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { AGENT_BY_ID } from "@/lib/council/registry";
import { CouncilSession } from "@/lib/types";

const SPECIAL = ["specialist_recommendation", "hidden_symptom_discovery", "doctor_prep", "quality_checker"];

function parse<T>(s: string | undefined): T | null {
  if (!s) return null;
  try {
    return JSON.parse(s) as T;
  } catch {
    return null;
  }
}

export default function AuditPage() {
  const { members } = useMember();
  const [sessions, setSessions] = useState<(CouncilSession & { family_member_id: string })[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const memberName = (id: string) =>
    members.find((m) => m.id === id)?.full_name ?? "Unknown member";

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      // No member filter on purpose: the founder audits the whole household.
      // RLS still restricts everything to this account's rows.
      const { data } = await supabase
        .from("council_sessions")
        .select("*, agent_outputs(*)")
        .order("created_at", { ascending: false })
        .limit(50);
      setSessions((data as (CouncilSession & { family_member_id: string })[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const visible = sessions.filter(
    (s) => statusFilter === "all" || s.status === statusFilter
  );
  const emergencies = sessions.filter((s) => s.status === "stopped_emergency").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Council Audit"
        subtitle="Founder view — every council session, what ran, what was flagged. Read-only."
      />

      <div className="flex flex-wrap items-center gap-2 text-sm">
        {["all", "completed", "stopped_emergency"].map((f) => (
          <button
            key={f}
            onClick={() => setStatusFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              statusFilter === f
                ? "bg-calm-700 text-white"
                : "bg-sand-100 text-slate-600"
            }`}
          >
            {f === "all" ? `All (${sessions.length})` : f === "completed" ? "Completed" : `⚠ Emergency stops (${emergencies})`}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading sessions…</p>
      ) : visible.length === 0 ? (
        <div className="card text-sm text-slate-500">No sessions match.</div>
      ) : (
        visible.map((s) => {
          const outputs = s.agent_outputs ?? [];
          const agentRows = outputs.filter((o) => !SPECIAL.includes(o.agent_name));
          const rec = parse<{ specialty: string; reason: string; urgency: string }>(
            outputs.find((o) => o.agent_name === "specialist_recommendation")?.content
          );
          const disc = parse<{ question: string }[]>(
            outputs.find((o) => o.agent_name === "hidden_symptom_discovery")?.content
          );
          const qc = parse<{
            passed: boolean;
            checks: Record<string, unknown>;
            rewrittenAgentIds: string[];
          }>(outputs.find((o) => o.agent_name === "quality_checker")?.content);
          const sensitive = agentRows.some((o) => AGENT_BY_ID[o.agent_name]?.sensitive);
          const isEmergency = s.status === "stopped_emergency";

          return (
            <details
              key={s.id}
              className={`card ${isEmergency ? "border-red-300 bg-red-50/50" : ""}`}
            >
              <summary className="cursor-pointer text-sm">
                <span className="font-medium">
                  {isEmergency ? "⚠ " : ""}
                  {memberName(s.family_member_id)}
                </span>{" "}
                · <span className="text-slate-500">{new Date(s.created_at).toLocaleString("en-IN")}</span>{" "}
                · <span className={isEmergency ? "text-red-700 font-medium" : "text-slate-500"}>{s.status}</span>
                {sensitive && (
                  <span className="ml-2 rounded-full bg-purple-100 text-purple-700 px-2 py-0.5 text-[11px]">sensitive — expand deliberately</span>
                )}
                {qc && !qc.passed && (
                  <span className="ml-2 rounded-full bg-orange-100 text-orange-700 px-2 py-0.5 text-[11px]">QC flags</span>
                )}
                <span className="block text-xs text-slate-500 mt-1 truncate">
                  “{s.user_question}”
                </span>
              </summary>

              <div className="mt-3 space-y-3 text-sm">
                <p className="text-slate-700">
                  <span className="font-medium">Question:</span> {s.user_question}
                </p>

                {isEmergency ? (
                  <p className="text-red-700">
                    Emergency gate fired — no agents ran. Session recorded as{" "}
                    <code>stopped_emergency</code>.
                  </p>
                ) : (
                  <>
                    <p className="text-xs text-slate-500">
                      <span className="font-medium">Active agents:</span>{" "}
                      {agentRows.map((o) => o.agent_label).join(" · ") || "—"}
                    </p>

                    <div className="space-y-2">
                      {agentRows.map((o, i) => (
                        <div key={i} className="rounded-lg bg-sand-50 p-2.5">
                          <div className="text-xs font-semibold text-calm-800">
                            {AGENT_BY_ID[o.agent_name]?.emoji ?? "💬"} {o.agent_label}
                            {qc?.rewrittenAgentIds?.includes(o.agent_name) && (
                              <span className="ml-2 text-orange-700">(rewritten by QC)</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{o.content}</p>
                        </div>
                      ))}
                    </div>

                    {rec && (
                      <p className="text-xs">
                        <span className="font-semibold">🧭 Recommendation:</span>{" "}
                        {rec.specialty} · urgency {rec.urgency} — {rec.reason}
                      </p>
                    )}
                    {disc && disc.length > 0 && (
                      <div className="text-xs">
                        <span className="font-semibold">🔍 Discovery questions ({disc.length}):</span>
                        <ul className="list-disc pl-5 text-slate-600">
                          {disc.map((q, i) => (
                            <li key={i}>{q.question}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {qc && (
                      <div className={`rounded-lg p-2.5 text-xs ${qc.passed ? "bg-green-50 text-green-800" : "bg-orange-50 text-orange-800"}`}>
                        <span className="font-semibold">✅ Quality Checker:</span>{" "}
                        {qc.passed ? "passed — all six checks clean" : "flags raised"}
                        {!qc.passed && (
                          <pre className="mt-1 whitespace-pre-wrap font-mono text-[10px]">
                            {JSON.stringify(qc.checks, null, 1)}
                          </pre>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </details>
          );
        })
      )}
    </div>
  );
}
