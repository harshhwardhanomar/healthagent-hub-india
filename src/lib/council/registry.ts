// Medical Council registry (mission M-012) — mock/rule-based, no LLM.
// Defines every agent the council can field, and the shared topic detection
// that routing, recommendations and discovery all use (one source of truth).
//
// HARD RULES (ADR-002, ADR-005):
// - Safety Guard is a pipeline stage that ALWAYS runs first (not selectable).
// - General Physician ALWAYS responds.
// - Orchestrator selects at most SPECIALIST_CAP specialists — never all agents.
// - No diagnosis. No prescription. Ever.

export const SPECIALIST_CAP = 5; // hard maximum ever allowed
export const SPECIALIST_TARGET = 3; // normal selection size

// Word-boundary keyword matching, shared by every domain/topic detector below
// and by src/lib/council/router.ts. Plain `text.includes(keyword)` is unsafe
// for short keywords: e.g. "sti" (sexual_health) is a substring of the
// ordinary word "question", so a naive check misroutes any general question
// to Sexual Health. \b ensures a keyword only matches as a whole word/phrase.
export function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function matchesKeyword(text: string, keyword: string) {
  const trimmed = keyword.trim();
  if (!trimmed) return false;
  return new RegExp(`\\b${escapeRegExp(trimmed)}\\b`, "i").test(text);
}

export type AgentKind =
  | "pipeline" // safety guard, orchestrator, quality checker — infrastructure, always on
  | "core" // general physician — always responds
  | "specialist" // routed by domain
  | "support"; // companion, discovery, doctor-summary — always-on helpers

export type Domain =
  | "dermatology"
  | "dental"
  | "gynecology"
  | "pediatrics"
  | "sexual_health"
  | "psychology"
  | "psychiatry"
  | "cardiology"
  | "endocrinology"
  | "orthopedics"
  | "gastroenterology"
  | "nephrology"
  | "neurology"
  | "pulmonology"
  | "internal_medicine"
  | "nutrition"
  | "ayurveda"
  | "general";

export type AgentDef = {
  id: string;
  label: string;
  emoji: string;
  kind: AgentKind;
  domain: Domain | null;
  /** Sensitive-topic agents: sessions flagged, content never surfaces elsewhere without explicit action. */
  sensitive: boolean;
};

export const REGISTRY: AgentDef[] = [
  // Pipeline (always run, in fixed order — not selectable by routing)
  { id: "safety_guard", label: "Safety Guard", emoji: "🛡️", kind: "pipeline", domain: null, sensitive: false },
  { id: "orchestrator", label: "Orchestrator", emoji: "🎛️", kind: "pipeline", domain: null, sensitive: false },
  { id: "quality_checker", label: "Quality Checker", emoji: "✅", kind: "pipeline", domain: null, sensitive: false },
  // Core
  { id: "general_physician", label: "General Physician", emoji: "🩺", kind: "core", domain: "general", sensitive: false },
  // Specialists (routed)
  { id: "internal_medicine", label: "Internal Medicine", emoji: "🏥", kind: "specialist", domain: "internal_medicine", sensitive: false },
  { id: "dermatology", label: "Dermatologist", emoji: "🧴", kind: "specialist", domain: "dermatology", sensitive: false },
  { id: "dentist", label: "Dentist", emoji: "🦷", kind: "specialist", domain: "dental", sensitive: false },
  { id: "gynecologist", label: "Gynecologist", emoji: "🌸", kind: "specialist", domain: "gynecology", sensitive: true },
  { id: "pediatrician", label: "Pediatrician", emoji: "🧸", kind: "specialist", domain: "pediatrics", sensitive: false },
  { id: "sexual_health", label: "Sexual Health Specialist", emoji: "🔒", kind: "specialist", domain: "sexual_health", sensitive: true },
  { id: "psychologist", label: "Psychologist", emoji: "🌤️", kind: "specialist", domain: "psychology", sensitive: true },
  { id: "psychiatrist", label: "Psychiatrist", emoji: "🧠", kind: "specialist", domain: "psychiatry", sensitive: true },
  { id: "cardiologist", label: "Cardiologist", emoji: "❤️", kind: "specialist", domain: "cardiology", sensitive: false },
  { id: "endocrinologist", label: "Endocrinologist", emoji: "🧬", kind: "specialist", domain: "endocrinology", sensitive: false },
  { id: "orthopedic", label: "Orthopedic", emoji: "🦴", kind: "specialist", domain: "orthopedics", sensitive: false },
  { id: "gastroenterologist", label: "Gastroenterologist", emoji: "🫁", kind: "specialist", domain: "gastroenterology", sensitive: false },
  { id: "nephrologist", label: "Nephrologist", emoji: "💧", kind: "specialist", domain: "nephrology", sensitive: false },
  { id: "neurologist", label: "Neurologist", emoji: "⚡", kind: "specialist", domain: "neurology", sensitive: false },
  { id: "pulmonologist", label: "Pulmonologist", emoji: "🌬️", kind: "specialist", domain: "pulmonology", sensitive: false },
  { id: "nutrition", label: "Nutrition", emoji: "🥗", kind: "specialist", domain: "nutrition", sensitive: false },
  { id: "ayurveda_wellness", label: "Ayurveda & Wellness", emoji: "🌿", kind: "specialist", domain: "ayurveda", sensitive: false },
  // Support (always-on helpers, not counted against the specialist cap)
  { id: "health_companion", label: "Health Companion", emoji: "🤗", kind: "support", domain: null, sensitive: false },
  { id: "hidden_symptom_discovery", label: "Symptom Discovery", emoji: "🔍", kind: "support", domain: null, sensitive: false },
  { id: "doctor_summary", label: "Doctor Summary Prep", emoji: "📄", kind: "support", domain: null, sensitive: false },
];

export const AGENT_BY_ID = Object.fromEntries(REGISTRY.map((a) => [a.id, a]));

// ---------------------------------------------------------------------------
// Shared topic detection — keyword scoring per domain (English + Hinglish).
// One map, used by the orchestrator, the specialist recommendation and the
// hidden-symptom discovery so they never disagree about what a question is about.
// ---------------------------------------------------------------------------

export const DOMAIN_KEYWORDS: Record<Exclude<Domain, "general">, string[]> = {
  dermatology: ["skin", "rash", "itch", "acne", "pimple", "eczema", "khujli", "daane", "dry skin", "hair fall", "grey hair", "gray hair", "white hair", "safed baal", "safed bal", "scalp"],
  dental: ["tooth", "teeth", "gum", "dant", "daant", "cavity", "toothache", "mouth ulcer", "bad breath"],
  gynecology: ["period", "periods", "menstrual", "cycle", "pregnan", "mahwari", "white discharge", "pcos", "menopause"],
  pediatrics: ["child", "baby", "infant", "toddler", "bachcha", "beta ", "beti ", "school", "vaccin"],
  sexual_health: ["sexual", "intimacy", "erection", "libido", "sti", "std", "contracept", "condom"],
  psychology: ["stress", "anxiety", "worried", "tension", "mood", "sad", "low feeling", "overthink", "neend", "sleep problem", "insomnia"],
  psychiatry: ["depression", "panic attack", "hopeless", "mental illness", "hallucin", "can't cope"],
  cardiology: ["bp", "blood pressure", "palpitation", "cholesterol", "heart", "dil "],
  endocrinology: ["sugar", "diabetes", "thyroid", "hba1c", "insulin", "hormone", "weight gain", "weight loss"],
  orthopedics: ["joint", "knee", "bone", "back pain", "neck pain", "ghutna", "haddi", "sprain", "shoulder"],
  gastroenterology: ["stomach", "pet ", "acidity", "gas", "constipation", "loose motion", "diarrhea", "vomit", "indigestion", "ulcer"],
  nephrology: ["kidney", "urine", "peshab", "burning urination", "swelling feet", "creatinine"],
  neurology: ["headache", "migraine", "dizzy", "giddy", "chakkar", "numb", "tingling", "memory", "tremor"],
  pulmonology: ["cough", "khansi", "wheez", "asthma", "phlegm", "cold ", "sneez"],
  internal_medicine: ["fever", "bukhar", "fatigue", "tired", "thakan", "weakness", "body pain", "viral"],
  nutrition: ["diet", "food", "khana", "nutrition", "appetite", "eating", "vitamin"],
  ayurveda: ["ayurved", "ayurvedic", "indian wisdom", "charak", "charaka", "samhita", "patanjali", "bhagavad gita", "gita", "swami rama", "himalayan", "home remedy", "gharelu", "kadha", "herbal", "yoga", "meditation", "grey hair", "gray hair", "white hair", "safed baal", "safed bal", "palitya", "khalitya"],
};

/** Score each domain by keyword hits; returns domains sorted by score (highest first). */
export function detectDomains(text: string): { domain: Domain; score: number; hits: string[] }[] {
  const t = ` ${text.toLowerCase()} `;
  const out: { domain: Domain; score: number; hits: string[] }[] = [];
  (Object.keys(DOMAIN_KEYWORDS) as Exclude<Domain, "general">[]).forEach((d) => {
    const hits = DOMAIN_KEYWORDS[d].filter((k) => matchesKeyword(t, k));
    if (hits.length > 0) out.push({ domain: d, score: hits.length, hits });
  });
  out.sort((a, b) => b.score - a.score || a.domain.localeCompare(b.domain));
  return out;
}
