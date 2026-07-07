// Mock "suggested specialist" hint for the doctor summary (mission M-003; P-001 in mock form).
// Fixed vocabulary, keyword-based, no AI. The type list is the contract that survives
// into the real council later — the model will never be allowed to invent entries.
// HARD RULES: never a diagnosis, never a named doctor/clinic, General Physician on uncertainty.

export const SPECIALIST_TYPES = [
  "General Physician",
  "Cardiologist",
  "Dermatologist",
  "Orthopedic",
  "Neurologist",
  "Gynecologist",
  "Pediatrician",
  "Sexual Health Specialist",
  "Psychologist",
  "Dentist",
] as const;

export type SpecialistType = (typeof SPECIALIST_TYPES)[number];

const KEYWORD_MAP: { keywords: string[]; type: SpecialistType }[] = [
  { keywords: ["skin", "rash", "itch", "acne", "khujli", "daane"], type: "Dermatologist" },
  { keywords: ["tooth", "teeth", "gum", "dant", "daant", "cavity"], type: "Dentist" },
  { keywords: ["joint", "knee", "bone", "back pain", "ghutna", "haddi"], type: "Orthopedic" },
  { keywords: ["headache", "migraine", "dizzy", "numb", "tingling", "chakkar"], type: "Neurologist" },
  { keywords: ["period", "menstrual", "pregnan", "mahwari"], type: "Gynecologist" },
  { keywords: ["sleep", "stress", "anxiety", "mood", "sad", "tension", "neend"], type: "Psychologist" },
  { keywords: ["bp", "blood pressure", "palpitation", "cholesterol"], type: "Cardiologist" },
];

/**
 * Returns a preliminary specialist hint from recent symptom text, or null when
 * there is nothing to go on. Emergency-flagged text should never reach this
 * function — emergencies are handled by the emergency gate, not by direction.
 */
export function suggestSpecialistHint(
  recentSymptomText: string,
  ageYears: number | null
): { type: SpecialistType; reason: string } | null {
  const text = recentSymptomText.toLowerCase().trim();
  if (!text) return null;

  // Children route to a pediatrician first, whatever the topic.
  if (ageYears !== null && ageYears < 18) {
    return {
      type: "Pediatrician",
      reason:
        "For children, a pediatrician is usually the right first consultation for the recorded concerns.",
    };
  }

  for (const entry of KEYWORD_MAP) {
    const hit = entry.keywords.find((k) => text.includes(k));
    if (hit) {
      return {
        type: entry.type,
        reason: `Recent recorded symptoms mention "${hit}" — a pattern that may be worth showing a ${entry.type.toLowerCase()}.`,
      };
    }
  }

  // Uncertainty resolves toward the generalist, never toward alarm.
  return {
    type: "General Physician",
    reason:
      "The recorded pattern doesn't point clearly to one speciality — a General Physician is the right starting point.",
  };
}
