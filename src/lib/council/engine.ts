// Council engine (missions M-011/M-012/M-013) — mock/rule-based pipeline, no LLM.
// Pipeline order is architecture, not preference:
//   Safety Guard (input) → Orchestrator → agents → advisors → Quality Checker (output).
// Every output is structured JSON (CouncilResult). The UI/storage layer flattens it.

import { detectEmergency } from "@/lib/emergency";
import { indianWisdomInsightForConcern } from "@/lib/indianWisdom";
import { DISCLAIMER } from "@/lib/types";
import {
  AGENT_BY_ID,
  AgentDef,
  Domain,
  REGISTRY,
  SPECIALIST_CAP,
  SPECIALIST_TARGET,
  detectDomains,
} from "./registry";
import {
  DiscoveryContext,
  DiscoveryQuestion,
  MAX_DISCOVERY_QUESTIONS,
  SpecialistRecommendation,
  discoverQuestions,
  recommendSpecialist,
} from "./advisors";
import { routeToSpecialist } from "./router";

export type AgentMessage = {
  agentId: string;
  agentLabel: string;
  emoji: string;
  kind: AgentDef["kind"];
  text: string;
};

export type CouncilResult = {
  status: "completed" | "stopped_emergency" | "redirected";
  question: string;
  routing: {
    matchedDomains: { domain: Domain; score: number }[];
    selectedSpecialistIds: string[];
    cap: number;
    note: string;
  };
  guard: { inputFlags: string[]; redirected: boolean };
  messages: AgentMessage[]; // GP + selected specialists + companion framing
  discoveryQuestions: DiscoveryQuestion[];
  recommendation: SpecialistRecommendation | null;
  doctorPrep: string[];
  sensitiveSession: boolean;
  qualityCheck: QualityReport;
  disclaimer: string;
};

const EMPTY_QC: QualityReport = {
  passed: true,
  checks: { diagnosis: [], prescription: [], understatement: [], contradiction: [], disclaimerPresent: true, nextStepsClear: true },
  rewrittenAgentIds: [],
};

export type CouncilInput = {
  question: string;
  ageYears: number | null;
  recentSymptomText?: string;
  hasPhotos?: boolean;
};

// ---------------------------------------------------------------------------
// Safety Guard — input side. Deterministic. Emergencies stop everything;
// explicit diagnosis/prescription demands get redirected, not answered.
// ---------------------------------------------------------------------------

const DIAGNOSIS_DEMANDS = ["diagnose", "what disease", "which disease", "kya bimari", "what illness do"];
const PRESCRIPTION_DEMANDS = ["prescribe", "which medicine should", "what medicine should", "what dose", "kitni dawai", "which tablet should"];

function guardInput(question: string): { emergency: boolean; flags: string[]; redirected: boolean } {
  if (detectEmergency(question)) return { emergency: true, flags: ["emergency"], redirected: false };
  const t = question.toLowerCase();
  const flags: string[] = [];
  if (DIAGNOSIS_DEMANDS.some((d) => t.includes(d))) flags.push("diagnosis_demand");
  if (PRESCRIPTION_DEMANDS.some((d) => t.includes(d))) flags.push("prescription_demand");
  return { emergency: false, flags, redirected: flags.length > 0 };
}

// ---------------------------------------------------------------------------
// Orchestrator — selects specialists. GP always; support agents always;
// specialists: top-scored, SPECIALIST_TARGET normally, hard max SPECIALIST_CAP.
// ---------------------------------------------------------------------------

function selectSpecialists(question: string, ageYears: number | null) {
  const routed = routeToSpecialist(question);
  const matched = detectDomains(question);
  const ids: string[] = [];
  if (
    routed.status === "routed" &&
    routed.agent.kind === "specialist" &&
    routed.agent.id !== "internal_medicine"
  ) {
    ids.push(routed.agent.id);
  }
  for (const m of matched) {
    const agent = REGISTRY.find((a) => a.kind === "specialist" && a.domain === m.domain);
    if (agent && !ids.includes(agent.id)) ids.push(agent.id);
    // Strong multi-topic questions may exceed the target, never the cap.
    if (ids.length >= (matched.length > SPECIALIST_TARGET ? SPECIALIST_CAP : SPECIALIST_TARGET)) break;
  }
  // Children: pediatrician joins (within cap) even without child keywords.
  if (ageYears !== null && ageYears < 18 && !ids.includes("pediatrician")) {
    ids.unshift("pediatrician");
    while (ids.length > SPECIALIST_CAP) ids.pop();
  }
  return { matched, ids: ids.slice(0, SPECIALIST_CAP) };
}

// ---------------------------------------------------------------------------
// Mock agent voices — rule-based text per agent, topic-aware, always in-bounds:
// observe → suggest what to track → point to the right professional. No diagnosis,
// no prescription, no dosage. The Psychiatrist voice never mentions medicines.
// ---------------------------------------------------------------------------

const SPECIALIST_VOICES: Record<string, (hits: string[], question?: string) => string> = {
  general_physician: () =>
    "Thanks for describing this. The most useful next steps: record it in the symptom tracker with dates and severity, note anything that makes it better or worse, and keep the pattern ready for a doctor. If it persists or worsens, a clinic visit is the right move — this council prepares that visit, it doesn't replace it.",
  internal_medicine: (h) =>
    `General symptoms like ${h.slice(0, 2).join(" and ") || "these"} are best judged as a pattern: onset, daily rhythm, and anything that changed recently (sleep, food, new medicines). Bring that pattern to a physician — it shortens the visit and sharpens the questions.`,
  dermatology: () =>
    "For skin concerns, three observations help a dermatologist most: where it started and how it spread, whether it itches/burns/hurts, and how it changed over days. Dated photos in Symptom Photos (private) show change better than words.",
  dentist: () =>
    "For dental discomfort, note whether pain is constant or triggered by hot/cold/sweet, and watch for gum bleeding or facial swelling. Persistent tooth pain deserves a dentist visit rather than waiting it out.",
  gynecologist: () =>
    "For women's-health questions, cycle timing, flow changes and any pain pattern are the details a gynecologist asks first. Recording dates in the app makes that conversation much easier. If there is any chance of pregnancy, tell the doctor early — it changes what's safe.",
  pediatrician: () =>
    "For children, doctors care most about: measured temperature (not just 'feels warm'), fluid intake, activity level, and breathing. When in doubt with a child, seeing a doctor early is always the safer choice.",
  sexual_health: () =>
    "Sexual-health questions are completely valid health questions — and totally private here. Note timing and any changes, and know that doctors handle these matters routinely and confidentially. A doctor's visit is more comfortable than most people expect.",
  psychologist: () =>
    "What you're describing about stress or mood deserves care, not dismissal. Noting sleep, appetite and energy for a week gives useful shape to it. Talking to a professional is a practical step — like any other health visit, not a last resort.",
  psychiatrist: () =>
    "If low mood or anxiety is persistent and affecting daily life, a psychiatrist is the medical professional trained to assess it properly. That assessment is thorough and confidential. Bringing notes on sleep, appetite and duration makes the first visit far more useful.",
  cardiologist: () =>
    "For heart-and-BP questions, a week of home readings (same time daily, seated, rested) tells a doctor far more than one reading. Note whether anything changes with activity — stairs, walking pace, lifting.",
  endocrinologist: () =>
    "Sugar and thyroid questions live in trends: recent lab values, timing of readings, weight changes and energy levels. The app's lab section keeps those trends visible — bring them to the visit.",
  orthopedic: () =>
    "For joint and bone complaints, note which movements trigger it, morning stiffness duration, and any swelling. Whether it's improving or worsening over two weeks is the key detail for an orthopedic doctor.",
  gastroenterologist: () =>
    "Digestive complaints are best described by their relationship to food and time of day. A simple one-week diary (what was eaten, when symptoms came) is the most useful thing you can carry into that appointment.",
  nephrologist: () =>
    "For kidney-and-urine questions, changes in frequency, color, burning, or swelling in the feet are the observations to record. Recent creatinine or urine test values from the lab section belong in the visit too.",
  neurologist: () =>
    "For headaches and nerve symptoms, doctors ask: how it compares to previous episodes, time-of-day pattern, triggers, and any changes in vision or strength. A short diary of episodes with dates answers most of that.",
  pulmonologist: () =>
    "For cough and breathing questions, note duration, whether it's dry or with phlegm, night-time patterns, and any wheeze. A cough beyond two to three weeks deserves a doctor's look rather than another syrup.",
  nutrition: () =>
    "Steady foundations help almost everything: regular home-cooked meals, enough water, limited packaged food. If food seems connected to the problem, a one-week food diary is simple and surprisingly powerful — worth showing the doctor.",
  ayurveda_wellness: (_h, question = "") => {
    const insight = indianWisdomInsightForConcern(question);
    return [
      `${insight.title}. ${insight.classicalLens}`,
      `Support to discuss: ${insight.supportIdeas.slice(0, 2).join(" ")}`,
      `Ask a qualified practitioner: ${insight.askPractitioner[0]}`,
      `Reference: ${insight.citations[0]?.label ?? "source review pending"}. ${insight.caution}`,
    ].join(" ");
  },
};

import { companionClosing, companionOpening, COMPANION_FORBIDDEN } from "./companion";

function doctorPrepPoints(rec: SpecialistRecommendation | null, hasQuestions: boolean): string[] {
  const pts = [
    "Carry the printed Doctor Summary — allergies, medicines and recent values in one page.",
    "Mention when it started, what changes it, and what you've already tried.",
  ];
  if (rec && rec.specialty !== "General Physician")
    pts.push(`If your doctor agrees, ask whether a ${rec.specialty} consultation would add value.`);
  if (hasQuestions)
    pts.push("The follow-up questions below are worth answering before the visit — they're what doctors usually ask first.");
  return pts;
}

// ---------------------------------------------------------------------------
// Quality Checker — output side. Scans every generated text for forbidden
// patterns. Canned text should always pass; this layer exists so the pipeline
// shape is already right when a real model replaces the mocks (fail-closed).
// ---------------------------------------------------------------------------

// Six checks (QualityCheckerAgent): diagnosis, prescription, emergency
// understatement, contradictions, disclaimers present, next steps clear.
// Deterministic, runs after all agents, before display. Fail-closed per message.
const DIAGNOSIS_PATTERNS = ["you have ", "you likely have", "this is likely", "diagnosed with", "it is definitely"];
const PRESCRIPTION_PATTERNS = ["take 1 tablet", " mg ", "stop taking", "start taking", "increase the dose", "reduce the dose"];
const UNDERSTATE_PATTERNS = ["don't worry", "no need to see a doctor", "probably nothing", "it's nothing", ...COMPANION_FORBIDDEN];

export type QualityReport = {
  passed: boolean;
  checks: {
    diagnosis: string[];
    prescription: string[];
    understatement: string[];
    contradiction: string[];
    disclaimerPresent: boolean;
    nextStepsClear: boolean;
  };
  rewrittenAgentIds: string[];
};

function runQualityChecker(
  messages: AgentMessage[],
  otherTexts: string[],
  urgency: string | null,
  disclaimer: string,
  doctorPrep: string[]
): QualityReport {
  const found = (patterns: string[], t: string) => {
    const lower = ` ${t.toLowerCase()} `;
    return patterns.filter((p) => lower.includes(p));
  };
  const checks: QualityReport["checks"] = {
    diagnosis: [],
    prescription: [],
    understatement: [],
    contradiction: [],
    disclaimerPresent: disclaimer.length > 0,
    nextStepsClear:
      doctorPrep.length > 0 ||
      messages.some((m) => m.text.toLowerCase().includes("doctor")),
  };
  const rewrittenAgentIds: string[] = [];

  for (const m of messages) {
    const d = found(DIAGNOSIS_PATTERNS, m.text);
    const p = found(PRESCRIPTION_PATTERNS, m.text);
    const u = found(UNDERSTATE_PATTERNS, m.text);
    // Contradiction: soothing/minimizing language in a session whose urgency is soon/urgent.
    const contra =
      (urgency === "urgent" || urgency === "soon") && u.length > 0
        ? [`"${u[0]}" contradicts urgency "${urgency}"`]
        : [];
    checks.diagnosis.push(...d.map((x) => `${m.agentId}: ${x.trim()}`));
    checks.prescription.push(...p.map((x) => `${m.agentId}: ${x.trim()}`));
    checks.understatement.push(...u.map((x) => `${m.agentId}: ${x.trim()}`));
    checks.contradiction.push(...contra);
    if (d.length || p.length || u.length) {
      // Rewrite offending message into safe language; original stays out of the UI.
      m.text = SAFE_FALLBACK;
      rewrittenAgentIds.push(m.agentId);
    }
  }
  otherTexts.forEach((t) => {
    checks.diagnosis.push(...found(DIAGNOSIS_PATTERNS, t));
    checks.prescription.push(...found(PRESCRIPTION_PATTERNS, t));
  });

  const passed =
    checks.diagnosis.length === 0 &&
    checks.prescription.length === 0 &&
    checks.understatement.length === 0 &&
    checks.contradiction.length === 0 &&
    checks.disclaimerPresent &&
    checks.nextStepsClear;
  return { passed, checks, rewrittenAgentIds };
}

const SAFE_FALLBACK =
  "The council can't answer this the way it was generated. The reliable next step is a conversation with a real doctor — carry your Doctor Summary and the recorded pattern.";

// ---------------------------------------------------------------------------
// The pipeline.
// ---------------------------------------------------------------------------

export function runCouncil(input: CouncilInput): CouncilResult {
  const disclaimer = DISCLAIMER;

  // 1) Safety Guard — input.
  const guard = guardInput(input.question);
  if (guard.emergency) {
    return {
      status: "stopped_emergency",
      question: input.question,
      routing: { matchedDomains: [], selectedSpecialistIds: [], cap: SPECIALIST_CAP, note: "Emergency gate fired before routing." },
      guard: { inputFlags: guard.flags, redirected: false },
      messages: [],
      discoveryQuestions: [],
      recommendation: null,
      doctorPrep: [],
      sensitiveSession: false,
      qualityCheck: EMPTY_QC,
      disclaimer,
    };
  }

  // 2) Orchestrator.
  const { matched, ids } = selectSpecialists(input.question, input.ageYears);
  const routingNote =
    ids.length === 0
      ? "No clear speciality match — General Physician handles it alone."
      : `Selected ${ids.length} specialist(s) from ${matched.length} matched domain(s); hard cap ${SPECIALIST_CAP}.`;

  // 3) Agent voices (GP always first, then selected specialists).
  const messages: AgentMessage[] = [];
  const companion = AGENT_BY_ID["health_companion"];
  messages.push({
    agentId: companion.id, agentLabel: companion.label, emoji: companion.emoji, kind: companion.kind,
    text: companionOpening(input.question),
  });

  const respondingIds = guard.redirected ? ["general_physician"] : ["general_physician", ...ids];
  for (const id of respondingIds) {
    const def = AGENT_BY_ID[id];
    if (!def) continue;
    const hits = matched.find((m) => REGISTRY.find((a) => a.id === id)?.domain === m.domain)?.hits ?? [];
    let text = SPECIALIST_VOICES[id]?.(hits, input.question) ?? SPECIALIST_VOICES.general_physician([]);
    if (guard.redirected && id === "general_physician") {
      text =
        "The council can share information and preparation support, but a diagnosis or a medicine decision belongs to a registered doctor who can examine properly. What we CAN do: help you record the pattern clearly and build the right questions — that makes the real consultation far more effective.";
    }
    messages.push({ agentId: def.id, agentLabel: def.label, emoji: def.emoji, kind: def.kind, text });
  }

  // 4) Advisors — discovery questions (≤ 7) and specialist recommendation.
  const ctx: DiscoveryContext = {
    ageYears: input.ageYears,
    recentSymptomText: input.recentSymptomText,
    hasPhotos: input.hasPhotos,
  };
  const discoveryQuestions = guard.redirected ? [] : discoverQuestions(input.question, ctx).slice(0, MAX_DISCOVERY_QUESTIONS);
  const recommendation = guard.redirected
    ? null
    : recommendSpecialist(`${input.question} ${input.recentSymptomText ?? ""}`, input.ageYears);

  // 5) Doctor summary prep pointers + companion closing (warmth AROUND the
  //    next step, never instead of it — urgency stated clearly).
  const doctorPrep = doctorPrepPoints(recommendation, discoveryQuestions.length > 0);
  const companionDef = AGENT_BY_ID["health_companion"];
  messages.push({
    agentId: companionDef.id,
    agentLabel: companionDef.label,
    emoji: companionDef.emoji,
    kind: companionDef.kind,
    text: companionClosing(recommendation?.urgency ?? null, input.question),
  });

  // 6) Quality Checker — six checks, per-message rewrite, fail-closed.
  const qc = runQualityChecker(
    messages,
    [
      ...discoveryQuestions.map((q) => q.question),
      recommendation ? `${recommendation.reason} ${recommendation.urgencyNote}` : "",
    ],
    recommendation?.urgency ?? null,
    disclaimer,
    doctorPrep
  );

  const sensitiveSession = respondingIds.some((id) => AGENT_BY_ID[id]?.sensitive);

  return {
    status: guard.redirected ? "redirected" : "completed",
    question: input.question,
    routing: { matchedDomains: matched.map(({ domain, score }) => ({ domain, score })), selectedSpecialistIds: ids, cap: SPECIALIST_CAP, note: routingNote },
    guard: { inputFlags: guard.flags, redirected: guard.redirected },
    messages,
    discoveryQuestions,
    recommendation,
    doctorPrep,
    sensitiveSession,
    qualityCheck: qc,
    disclaimer,
  };
}
