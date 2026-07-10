import { detectEmergency, isMentalHealthEmergency } from "@/lib/emergency";
import {
  AGENT_BY_ID,
  AgentDef,
  DOMAIN_KEYWORDS,
  Domain,
  REGISTRY,
  detectDomains,
  matchesKeyword,
} from "./registry";

export type SpecialistRoute =
  | {
      status: "emergency";
      emergencyVariant: "general" | "mental_health";
      agent: null;
      domain: null;
      reason: string;
      message: string;
    }
  | {
      status: "routed";
      emergencyVariant: null;
      agent: AgentDef;
      domain: Domain;
      reason: string;
      message: string;
    };

const GENERAL_MESSAGE =
  "I'll start with general questions — I can bring in a specialist as we go.";

const DOMAIN_AGENT_ID: Record<Domain, string> = {
  dermatology: "dermatology",
  dental: "dentist",
  gynecology: "gynecologist",
  pediatrics: "pediatrician",
  sexual_health: "sexual_health",
  psychology: "psychologist",
  psychiatry: "psychiatrist",
  cardiology: "cardiologist",
  endocrinology: "endocrinologist",
  orthopedics: "orthopedic",
  gastroenterology: "gastroenterologist",
  nephrology: "nephrologist",
  neurology: "neurologist",
  pulmonology: "pulmonologist",
  internal_medicine: "internal_medicine",
  nutrition: "nutrition",
  ayurveda: "ayurveda_wellness",
  general: "general_physician",
};

const EXPLICIT_REQUESTS: Partial<Record<Domain, string[]>> = {
  psychology: [
    "therapist",
    "psychologist",
    "counsellor",
    "counselor",
    "mental health expert",
    "talk to someone",
    "stress doctor",
  ],
  dermatology: ["skin doctor", "dermatologist", "dermat", "hair doctor", "skin specialist"],
  ayurveda: ["ayurveda doctor", "ayurvedic doctor", "ayurvedic practitioner", "vaidya", "indian wisdom", "charaka", "charak samhita"],
  orthopedics: ["bone doctor", "orthopedic", "orthopaedic", "ortho", "joint doctor"],
  pediatrics: ["child doctor", "pediatrician", "paediatrician", "baby doctor"],
  gynecology: ["gynecologist", "gynaecologist", "lady doctor", "women's health doctor"],
  dental: ["dentist", "dental doctor", "tooth doctor"],
  cardiology: ["cardiologist", "heart doctor"],
  endocrinology: ["diabetes doctor", "sugar doctor", "thyroid doctor", "endocrinologist"],
  gastroenterology: ["stomach doctor", "gastroenterologist", "gastro doctor"],
  neurology: ["neurologist", "brain doctor", "nerve doctor"],
  pulmonology: ["lung doctor", "pulmonologist", "chest doctor"],
  nephrology: ["kidney doctor", "nephrologist"],
  sexual_health: ["sexual health specialist"],
  nutrition: ["nutritionist", "dietician", "dietitian"],
};

const DOMAIN_EXTRA_KEYWORDS: Partial<Record<Exclude<Domain, "general">, string[]>> = {
  dermatology: ["skin", "hair", "rash", "scalp", "baal", "jhad", "khujli"],
  psychology: [
    "lonely",
    "agitated",
    "hopeless",
    "can't sleep from worry",
    "cannot sleep from worry",
    "crying",
    "akela",
    "akeli",
    "udaas",
    "ghabrahat",
    "anxious",
    "anxiety",
    "sad",
    "stress",
    "neend",
    "low mood",
  ],
  orthopedics: ["joint", "knee", "back", "haddi", "ghutna", "bone"],
  pediatrics: ["child", "bachcha", "bachchi", "baby", "infant"],
  gynecology: ["period", "pregnancy", "pregnant", "mahwari", "cycle"],
  dental: ["tooth", "teeth", "gum", "daant", "dant", "masooda"],
  cardiology: ["heart", "bp", "palpitation", "dil"],
  endocrinology: ["sugar", "diabetes", "thyroid", "hormone"],
  gastroenterology: ["stomach", "pet", "acidity", "gas", "constipation", "vomit"],
  nephrology: ["kidney", "urine", "peshab", "creatinine"],
  neurology: ["headache", "migraine", "chakkar", "numb", "tingling"],
  pulmonology: ["cough", "khansi", "asthma", "wheeze", "breathing"],
  sexual_health: ["sexual", "intimacy", "sti", "std", "libido"],
  nutrition: ["diet", "food", "khana", "appetite"],
  ayurveda: ["ayurved", "ayurvedic", "indian wisdom", "charak", "charaka", "samhita", "patanjali", "gita", "vaidya", "home remedy", "gharelu", "yoga", "meditation", "grey hair", "gray hair", "white hair", "safed baal", "safed bal", "palitya", "khalitya"],
  internal_medicine: ["fever", "bukhar", "fatigue", "weakness", "body pain"],
  psychiatry: ["panic attack", "hallucin", "mental illness"],
};

function includesAny(text: string, words: string[]) {
  return words.some((word) => matchesKeyword(text, word));
}

export function agentForDomain(domain: Domain): AgentDef {
  return AGENT_BY_ID[DOMAIN_AGENT_ID[domain]] ?? AGENT_BY_ID.general_physician;
}

export function routeToSpecialist(text: string): SpecialistRoute {
  const padded = ` ${text.toLowerCase()} `;

  if (detectEmergency(text)) {
    return {
      status: "emergency",
      emergencyVariant: isMentalHealthEmergency(text) ? "mental_health" : "general",
      agent: null,
      domain: null,
      reason: "Emergency or crisis language detected before routing.",
      message: "Emergency guidance shown. Normal companion flow is paused.",
    };
  }

  for (const [domain, terms] of Object.entries(EXPLICIT_REQUESTS) as [Domain, string[]][]) {
    if (includesAny(padded, terms)) {
      const agent = agentForDomain(domain);
      return {
        status: "routed",
        emergencyVariant: null,
        agent,
        domain,
        reason: `Explicit request matched ${domain}.`,
        message: `Talking with: ${agent.label} intake`,
      };
    }
  }

  if (includesAny(padded, DOMAIN_EXTRA_KEYWORDS.psychology ?? [])) {
    const agent = agentForDomain("psychology");
    return {
      status: "routed",
      emergencyVariant: null,
      agent,
      domain: "psychology",
      reason: "Emotional-distress language routes to Psychology first.",
      message: `Talking with: ${agent.label} intake`,
    };
  }

  for (const [domain, terms] of Object.entries(DOMAIN_EXTRA_KEYWORDS) as [Exclude<Domain, "general">, string[]][]) {
    if (domain === "psychology") continue;
    if (includesAny(padded, terms)) {
      const agent = agentForDomain(domain);
      return {
        status: "routed",
        emergencyVariant: null,
        agent,
        domain,
        reason: `Keyword match routed to ${domain}.`,
        message: `Talking with: ${agent.label} intake`,
      };
    }
  }

  const detected = detectDomains(text)[0];
  if (detected) {
    const agent = agentForDomain(detected.domain);
    return {
      status: "routed",
      emergencyVariant: null,
      agent,
      domain: detected.domain,
      reason: `Registry keyword match: ${detected.hits.join(", ")}.`,
      message: `Talking with: ${agent.label} intake`,
    };
  }

  return {
    status: "routed",
    emergencyVariant: null,
    agent: agentForDomain("general"),
    domain: "general",
    reason: "No specialist keyword matched.",
    message: GENERAL_MESSAGE,
  };
}

export const QUICK_EXPERT_IDS = [
  "dermatology",
  "ayurveda_wellness",
  "psychologist",
  "general_physician",
  "orthopedic",
  "pediatrician",
  "gynecologist",
  "dentist",
];

export function quickExpertAgents() {
  return QUICK_EXPERT_IDS.map((id) => REGISTRY.find((a) => a.id === id)).filter(Boolean) as AgentDef[];
}

export function fullSelectableAgents() {
  return REGISTRY.filter((a) => a.kind === "core" || a.kind === "specialist");
}

export function keywordsForDomain(domain: Domain) {
  if (domain === "general") return [];
  return [...(DOMAIN_KEYWORDS[domain] ?? []), ...(DOMAIN_EXTRA_KEYWORDS[domain] ?? [])];
}
