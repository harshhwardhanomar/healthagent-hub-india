// Simple keyword-based emergency detection for the POC.
// If any of these appear in a symptom or council question,
// the app shows an urgent warning and stops the normal AI flow.

const EMERGENCY_PATTERNS: RegExp[] = [
  /chest\s*pain/i,
  /pressure\s+in\s+(the\s+)?chest/i,
  /difficult(y)?\s+(in\s+)?breath/i,
  /breathless/i,
  /short(ness)?\s+of\s+breath/i,
  /unconscious/i,
  /faint(ed|ing)?/i,
  /seizure|fits|convulsion/i,
  /severe\s+bleeding/i,
  /blood\s+in\s+(vomit|stool|urine|cough)/i,
  /vomiting\s+blood/i,
  /stroke/i,
  /face\s+droop/i,
  /slurred\s+speech/i,
  /sudden\s+weakness/i,
  /one\s+side\s+(of\s+the\s+body\s+)?(weak|numb)/i,
  /suicid|self[-\s]?harm|end\s+my\s+life/i,
  /poison|overdose/i,
  /snake\s*bite/i,
  /severe\s+burn/i,
  /severe\s+allergic|anaphyla/i,
  /swelling\s+of\s+(the\s+)?(throat|tongue|face)/i,
  /not\s+breathing/i,
  /very\s+high\s+fever.*(baby|infant|newborn)/i,
  /stiff\s+neck.*fever|fever.*stiff\s+neck/i,
];

export function detectEmergency(text: string): boolean {
  if (!text) return false;
  return EMERGENCY_PATTERNS.some((p) => p.test(text));
}

export const EMERGENCY_NUMBERS = [
  { label: "All-in-one Emergency", number: "112" },
  { label: "Ambulance", number: "108" },
  { label: "Medical Helpline", number: "104" },
];
