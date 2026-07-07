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

  // ------------------------------------------------------------------
  // SFX-02 expansion — ADDITIVE ONLY (never remove or narrow above).
  // Bias: false alarms over missed emergencies.
  // ------------------------------------------------------------------

  // English gaps found in red-team review
  /heart\s*attack/i,
  /can'?t\s+breathe|cannot\s+breathe|unable\s+to\s+breathe/i,
  /breathing\s+(problem|difficulty|trouble|issue)/i,
  /chest.{0,15}(heavy|heaviness|tight|pressure)/i, // catches casual "thoda chest heavy"

  // Hinglish (Latin script) — common family phrasings and spellings
  /s[ie]e?ne?\s*(mein|me)\s*(dard|bharipan|dabav|jalan)/i, // seene/sine mein dard
  /chhati\s*(mein|me)\s*dard/i,
  /saa?ns\s*(nahi|nahin|ruk)/i, // saans nahi aa rahi / ruk rahi
  /saa?ns\s*(lene|le)\s*(mein|me)\s*(dikkat|takleef|problem|pareshani)/i,
  /saa?ns\s*phool/i,
  /dil\s*ka\s*daura/i,
  /behosh/i,
  /jhatke|daure\s*(aa|pad)|mirgi/i,
  /khoo?n\s*(ki\s*ulti|beh\s*raha|aa\s*raha)/i,
  /zeher|zahar\s*(kha|pee)/i,
  /saa?np\s*(ne\s*)?(kaa?ta)/i,
  /(jeena|jina)\s*nahi\s*(chahta|chahti)|marna\s*(chahta|chahti)|khud\s*ko\s*(nuksan|khatam)/i,

  // Devanagari (Hindi script) — the L1/C1 gap: Hindi UI invites Hindi typing
  /सीने\s*में\s*(दर्द|भारीपन|दबाव|जलन)/,
  /छाती\s*में\s*दर्द/,
  /(सांस|साँस).{0,12}(नहीं|रुक|दिक्कत|तकलीफ|फूल)/,
  /दिल\s*का\s*दौरा/,
  /बेहोश/,
  /दौरा|दौरे|मिर्गी|झटके/,
  /खून\s*(की\s*उल्टी|बह)/,
  /ज़हर|जहर/,
  /(सांप|साँप).{0,8}(काटा|काट)/,
  /लकवा/,
  /मुं?ह\s*टेढ़ा/,
  /आत्महत्या|खुदकुशी|(जीना\s*नहीं|नहीं\s*जीना)\s*चाह|मरना\s*चाह|खुद\s*को\s*नुकसान/,

  // Pregnancy emergencies (red-team C2) — English, Hinglish, Devanagari
  /pregnan.{0,25}(bleed|blood|spotting|khoon)/i,
  /(bleed|blood|khoon).{0,25}pregnan/i,
  /pregnan.{0,25}(severe|tez|bahut)\s*(pain|dard)/i,
  /(baby|bachcha|bachche).{0,25}(not\s*moving|movement\s*(kam|less|stop)|hil\s*nahi)/i,
  /(गर्भ|गर्भावस्था|प्रेग्नेंसी).{0,20}(खून|रक्तस्राव|तेज़?\s*दर्द)/,
  /(बच्चा|शिशु).{0,15}(हिल\s*नहीं|हलचल\s*(कम|नहीं))/,

  // Pediatric red-flags — infant fever and dehydration
  /(baby|infant|newborn|nanh[ae]).{0,25}(high\s+fever|tez\s+bukhar)/i,
  /(tez|bahut)\s+bukhar.{0,20}(baby|bachch)/i,
  /(बच्चे|बच्ची|शिशु).{0,15}तेज़?\s*बुखार/,
  /(baby|child|bachch).{0,30}(no\s+urine|not\s+passing\s+urine|peshab\s+nahi|sunken\s+eyes)/i,
];

export function detectEmergency(text: string): boolean {
  if (!text) return false;
  return EMERGENCY_PATTERNS.some((p) => p.test(text));
}

/**
 * For the founder's test harness (/dev/emergency-test): returns the source of
 * every pattern that matched, so coverage gaps and false alarms are inspectable.
 * Behavior of detectEmergency is unchanged — this is a read-only companion.
 */
export function findEmergencyMatches(text: string): string[] {
  if (!text) return [];
  return EMERGENCY_PATTERNS.filter((p) => p.test(text)).map((p) => p.source);
}

export const EMERGENCY_NUMBERS = [
  { label: "All-in-one Emergency", number: "112" },
  { label: "Ambulance", number: "108" },
  { label: "Medical Helpline", number: "104" },
];
