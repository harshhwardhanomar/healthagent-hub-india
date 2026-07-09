// Specialist Recommendation (mission M-011) + Hidden Symptom Discovery (mission M-013).
// Mock/rule-based only — no LLM. Both consume the shared domain detection in registry.ts.
//
// HARD RULES: recommend a specialty TYPE, never a named doctor/clinic; never diagnose;
// emergency input never reaches these (the emergency gate stops the flow upstream);
// urgency language stays calm — "emergency" here exists only as a defensive value.

import { detectDomains, Domain } from "./registry";
import { routeToSpecialist } from "./router";

// --------------------------- Specialist Recommendation ---------------------------

export type Urgency = "routine" | "soon" | "urgent" | "emergency";

export type SpecialistRecommendation = {
  specialty: string; // from SPECIALTIES only — code-enforced
  reason: string; // plain language, pattern-based, never a condition
  urgency: Urgency;
  urgencyNote: string;
  gpFallback: string; // always present
};

export const SPECIALTIES = [
  "General Physician",
  "Dermatologist",
  "Dentist",
  "Gynecologist",
  "Pediatrician",
  "Sexual Health Specialist",
  "Psychologist",
  "Psychiatrist",
  "Cardiologist",
  "Endocrinologist",
  "Orthopedic",
  "Gastroenterologist",
  "Nephrologist",
  "Neurologist",
  "Pulmonologist",
  "Nutritionist",
] as const;

const DOMAIN_TO_SPECIALTY: Partial<Record<Domain, (typeof SPECIALTIES)[number]>> = {
  dermatology: "Dermatologist",
  dental: "Dentist",
  gynecology: "Gynecologist",
  pediatrics: "Pediatrician",
  sexual_health: "Sexual Health Specialist",
  psychology: "Psychologist",
  psychiatry: "Psychiatrist",
  cardiology: "Cardiologist",
  endocrinology: "Endocrinologist",
  orthopedics: "Orthopedic",
  gastroenterology: "Gastroenterologist",
  nephrology: "Nephrologist",
  neurology: "Neurologist",
  pulmonology: "Pulmonologist",
  nutrition: "Nutritionist",
  internal_medicine: "General Physician",
  ayurveda: "General Physician",
};

// Words that raise urgency from "routine" without being emergencies
// (true emergencies are caught by the emergency gate before we ever run).
const SOON_WORDS = ["worsening", "getting worse", "spreading", "high fever", "since weeks", "for weeks", "badh raha"];
const URGENT_WORDS = ["severe", "unbearable", "can't sleep from pain", "blood in", "bahut zyada"];

function urgencyFor(text: string, ageYears: number | null): { urgency: Urgency; note: string } {
  const t = text.toLowerCase();
  if (URGENT_WORDS.some((w) => t.includes(w)))
    return {
      urgency: "urgent",
      note: "The words used suggest this deserves a doctor's attention within a day or two — sooner if it worsens.",
    };
  if (SOON_WORDS.some((w) => t.includes(w)) || (ageYears !== null && ageYears < 5))
    return {
      urgency: "soon",
      note:
        ageYears !== null && ageYears < 5
          ? "For young children it is safer to see a doctor early rather than wait."
          : "Since this seems to be persisting or changing, plan a visit in the coming days rather than waiting.",
    };
  return {
    urgency: "routine",
    note: "This looks suitable for a normal appointment at your convenience — keep logging so the doctor sees the pattern.",
  };
}

export function recommendSpecialist(
  questionAndSymptoms: string,
  ageYears: number | null
): SpecialistRecommendation {
  const gpFallback =
    "A General Physician can always examine first and guide the right direction. This is a preliminary, rule-based pointer from the app — not a referral, not a diagnosis.";
  const { urgency, note } = urgencyFor(questionAndSymptoms, ageYears);

  // Children first: pediatrician is the right front door regardless of topic.
  if (ageYears !== null && ageYears < 18) {
    return {
      specialty: "Pediatrician",
      reason:
        "For anyone under 18, a pediatrician is usually the right first consultation — children's health has its own reference points.",
      urgency,
      urgencyNote: note,
      gpFallback,
    };
  }

  const routed = routeToSpecialist(questionAndSymptoms);
  if (
    routed.status === "routed" &&
    routed.domain &&
    routed.domain !== "general" &&
    routed.domain !== "internal_medicine" &&
    routed.agent.kind === "specialist"
  ) {
    const specialty = DOMAIN_TO_SPECIALTY[routed.domain] ?? "General Physician";
    return {
      specialty,
      reason: `What you described matches ${routed.agent.label.toLowerCase()} intake patterns. This is a doctor-type pointer based on the words shared, not a diagnosis.`,
      urgency,
      urgencyNote: note,
      gpFallback,
    };
  }

  const domains = detectDomains(questionAndSymptoms);
  const top = domains[0];
  if (!top) {
    return {
      specialty: "General Physician",
      reason:
        "The description doesn't point clearly to one speciality — a General Physician is the right starting point.",
      urgency,
      urgencyNote: note,
      gpFallback,
    };
  }
  const specialty = DOMAIN_TO_SPECIALTY[top.domain] ?? "General Physician";
  return {
    specialty,
    reason: `What you described mentions ${top.hits.slice(0, 3).join(", ")} — a pattern that is often worth showing a ${specialty.toLowerCase() === "general physician" ? "General Physician" : specialty}.`,
    urgency,
    urgencyNote: note,
    gpFallback,
  };
}

// --------------------------- Hidden Symptom Discovery ---------------------------

export type DiscoveryContext = {
  ageYears: number | null;
  recentSymptomText?: string;
  hasPhotos?: boolean;
  activeMedicineCount?: number;
};

export type DiscoveryQuestion = {
  question: string;
  why: string; // why the answer helps a doctor
  redFlagPriority: boolean; // red-flag clarifiers sort first
  suggestsPhoto: boolean;
};

// Question banks per domain. Style rule: observational and contextual —
// clarify what IS described, never hunt for symptoms of a suspected condition.
const QUESTION_BANK: Partial<Record<Domain, DiscoveryQuestion[]>> = {
  dermatology: [
    { question: "Is the skin change spreading, or staying in one place?", why: "Spread over time is one of the first things a skin doctor asks.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Is there any fever along with the skin issue?", why: "Fever with a rash changes how quickly a doctor wants to see it.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Does it itch, burn, or hurt?", why: "The type of discomfort helps describe the problem precisely.", redFlagPriority: false, suggestsPhoto: false },
    { question: "Could you add a clear photo in Symptom Photos? It stays private and helps track change over days.", why: "Skin issues are visual — a dated photo series shows the doctor exactly how it evolved.", redFlagPriority: false, suggestsPhoto: true },
    { question: "Any new soap, cream, food, or medicine started recently?", why: "New exposures are a common missing detail.", redFlagPriority: false, suggestsPhoto: false },
  ],
  dental: [
    { question: "Is there any swelling of the face or jaw along with the tooth trouble?", why: "Swelling changes the urgency of a dental visit.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Do the gums bleed while brushing?", why: "Gum bleeding is easy to normalize but useful to report.", redFlagPriority: false, suggestsPhoto: false },
    { question: "Is the pain constant, or only with hot/cold/sweet things?", why: "Pain pattern is the first thing a dentist asks.", redFlagPriority: false, suggestsPhoto: false },
    { question: "If the area is visible, a photo in Symptom Photos can help track it. Want to add one?", why: "Visible swelling or discoloration is worth documenting over time.", redFlagPriority: false, suggestsPhoto: true },
  ],
  pediatrics: [
    { question: "How old is the child, and what was the highest temperature measured?", why: "Age and measured temperature decide everything about a child's fever.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Is the child drinking fluids and passing urine normally?", why: "Fluid intake is the most important home observation for children.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Any rash, fast breathing, or unusual drowsiness?", why: "These are the signs doctors ask parents to watch for.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Is the child eating and playing close to normal?", why: "Activity level tells a pediatrician a lot at a glance.", redFlagPriority: false, suggestsPhoto: false },
  ],
  gynecology: [
    { question: "When was the last period, and was it normal for her?", why: "Cycle timing is the first question in any women's-health visit.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Is there any chance of pregnancy?", why: "This changes which medicines and tests are safe — doctors always need to know.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Any unusual bleeding or pain outside the normal cycle?", why: "Timing of bleeding/pain relative to the cycle is key detail.", redFlagPriority: true, suggestsPhoto: false },
  ],
  internal_medicine: [
    { question: "How has sleep been over the past couple of weeks?", why: "Tiredness and sleep are hard to separate — doctors ask this first.", redFlagPriority: false, suggestsPhoto: false },
    { question: "Any breathlessness on activity that wasn't there before?", why: "New breathlessness with fatigue is something a doctor will want to know about promptly.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Has weight changed noticeably without trying?", why: "Unplanned weight change is easy to miss and very useful to report.", redFlagPriority: false, suggestsPhoto: false },
    { question: "More thirst, more urination, or more hunger than usual?", why: "These everyday observations help a doctor decide which simple tests to order.", redFlagPriority: false, suggestsPhoto: false },
    { question: "How have stress levels been lately?", why: "Stress affects energy, sleep and appetite — worth mentioning at the visit.", redFlagPriority: false, suggestsPhoto: false },
  ],
  gastroenterology: [
    { question: "Any blood noticed in vomit or stool?", why: "This single detail changes the urgency of a visit.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Is it related to particular foods or meal timing?", why: "Food patterns are the most useful home observation for stomach issues.", redFlagPriority: false, suggestsPhoto: false },
    { question: "Any recent weight loss along with the stomach trouble?", why: "Doctors always ask this together with digestive complaints.", redFlagPriority: false, suggestsPhoto: false },
  ],
  neurology: [
    { question: "Is this the worst headache ever, or similar to previous ones?", why: "Doctors triage headaches largely on this one answer.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Any changes in vision, speech, or strength in arms/legs?", why: "These accompanying signs are what a doctor checks first.", redFlagPriority: true, suggestsPhoto: false },
    { question: "What time of day is it worst, and does anything trigger it?", why: "Pattern and triggers guide the doctor's questions.", redFlagPriority: false, suggestsPhoto: false },
  ],
  cardiology: [
    { question: "Do symptoms change with activity — stairs, walking, lifting?", why: "Activity-related patterns are the key detail for heart-related questions.", redFlagPriority: true, suggestsPhoto: false },
    { question: "Have there been recent home BP readings? Logging a week of them helps a lot.", why: "A week of home readings is more useful to a doctor than one clinic reading.", redFlagPriority: false, suggestsPhoto: false },
  ],
  psychology: [
    { question: "How long has this been weighing on you — days, weeks, or longer?", why: "Duration helps decide the right kind of support.", redFlagPriority: false, suggestsPhoto: false },
    { question: "How is sleep, and how is appetite?", why: "These two are the everyday signals professionals ask about first.", redFlagPriority: false, suggestsPhoto: false },
    { question: "Is there someone at home you've been able to talk to about this?", why: "Support at home matters, and it's worth telling a professional about.", redFlagPriority: false, suggestsPhoto: false },
  ],
};

const GENERIC_QUESTIONS: DiscoveryQuestion[] = [
  { question: "When did this actually start — not roughly, but the first day you noticed it?", why: "Exact onset is the most commonly missing detail in doctor visits.", redFlagPriority: false, suggestsPhoto: false },
  { question: "Has anything made it clearly better or worse?", why: "Modifying factors help a doctor narrow things quickly.", redFlagPriority: false, suggestsPhoto: false },
  { question: "Any other changes lately — sleep, appetite, energy — even if they seem unrelated?", why: "Families often filter out details that turn out to matter.", redFlagPriority: false, suggestsPhoto: false },
];

export const MAX_DISCOVERY_QUESTIONS = 7; // hard limit — a constant, not a convention

export function discoverQuestions(
  question: string,
  ctx: DiscoveryContext
): DiscoveryQuestion[] {
  const domains = detectDomains(
    `${question} ${ctx.recentSymptomText ?? ""}`
  ).slice(0, 2); // at most two domains' banks, so the list stays focused

  let pool: DiscoveryQuestion[] = [];
  for (const d of domains) {
    const bank = QUESTION_BANK[d.domain];
    if (bank) pool = pool.concat(bank);
  }
  // Children: pediatric bank always joins if age says so, even without keywords.
  if (ctx.ageYears !== null && ctx.ageYears < 18 && !domains.some((d) => d.domain === "pediatrics")) {
    pool = (QUESTION_BANK.pediatrics ?? []).concat(pool);
  }
  if (pool.length === 0) pool = GENERIC_QUESTIONS;

  // If photos could help but none exist yet, keep photo suggestions; otherwise drop them.
  if (ctx.hasPhotos) pool = pool.filter((q) => !q.suggestsPhoto);

  // De-duplicate, red-flag clarifiers first, cap hard.
  const seen = new Set<string>();
  const ordered = [...pool.filter((q) => q.redFlagPriority), ...pool.filter((q) => !q.redFlagPriority)];
  const out: DiscoveryQuestion[] = [];
  for (const q of ordered) {
    if (seen.has(q.question)) continue;
    seen.add(q.question);
    out.push(q);
    if (out.length >= MAX_DISCOVERY_QUESTIONS) break;
  }
  return out;
}
