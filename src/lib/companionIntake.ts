// Health Companion Intake (Sunday investor POC) — deterministic, no LLM.
// Empathetic chat-style intake → structured "Extracted Health Context" →
// council doctor-TYPE recommendation from a FIXED list. Reuses the existing
// safety architecture: emergency gate (src/lib/emergency.ts) runs on every
// message BEFORE anything else; a fail-closed forbidden-output scan runs on
// every generated string before display.
//
// HARD RULES (same as council, ADR-002/ADR-005):
// - Never diagnose. Never prescribe. Never mention doses.
// - Recommend only a doctor TYPE from FIXED_DOCTOR_TYPES — never a named
//   doctor/clinic/hospital.
// - Reasons use observable facts the user actually said (keywords, duration,
//   severity) — never a condition name as a conclusion.
// - Emergencies stop the flow completely; the banner speaks alone.

import { detectDomains, Domain } from "@/lib/council/registry";
import {
  DiscoveryQuestion,
  Urgency,
  discoverQuestions,
  recommendSpecialist,
} from "@/lib/council/advisors";
import { detectEmergency } from "@/lib/emergency";

export type IntakeLang = "en" | "hi" | "hinglish";

// ---------------------------------------------------------------------------
// Fixed doctor-type list — the ONLY values the companion may ever recommend.
// ---------------------------------------------------------------------------

export const FIXED_DOCTOR_TYPES = [
  "General Physician",
  "Cardiologist",
  "Dermatologist",
  "Dentist",
  "Gynecologist",
  "Pediatrician",
  "Psychologist",
  "Psychiatrist",
  "Orthopedic",
  "Neurologist",
  "ENT",
  "Gastroenterologist",
] as const;
export type DoctorType = (typeof FIXED_DOCTOR_TYPES)[number];

export type SpecialistGuideId =
  | "general"
  | "dermatology"
  | "pediatrics"
  | "dentistry"
  | "gynecology"
  | "psychology";

export type SpecialistGuide = {
  id: SpecialistGuideId;
  label: string;
  doctorType: DoctorType;
  matchTerms: string[];
  questions: string[];
  tellDoctor: string[];
};

export const SPECIALIST_GUIDES: SpecialistGuide[] = [
  {
    id: "general",
    label: "General Physician-style guidance",
    doctorType: "General Physician",
    matchTerms: ["general physician", "gp", "general doctor", "physician"],
    questions: [
      "When did this start, and is it improving, worsening, or staying the same?",
      "How much is it affecting daily life on a 1 to 10 scale?",
      "Any fever, breathlessness, fainting, severe pain, or other warning signs?",
      "Any known conditions, recent reports, or medicines currently being taken?",
    ],
    tellDoctor: [
      "Exact start date and how it has changed.",
      "Severity and what makes it better or worse.",
      "Known conditions, reports, allergies, and medicine names.",
    ],
  },
  {
    id: "dermatology",
    label: "Dermatologist-style guidance",
    doctorType: "Dermatologist",
    matchTerms: ["dermat", "skin", "hair", "rash", "scalp", "itch", "itching", "pimple", "acne"],
    questions: [
      "Where exactly is it visible, and since when?",
      "Is it itching, burning, painful, flaky, spreading, or staying in one place?",
      "Any fever, swelling, pus, bleeding, or fast worsening?",
      "Any new soap, oil, hair product, cream, food, or medicine used recently?",
      "Can you add a clear dated photo in Symptom Photos for the doctor to compare later?",
    ],
    tellDoctor: [
      "Location, duration, and whether it is spreading.",
      "Itching, burning, pain, flaking, discharge, or fever if present.",
      "Recent product, food, cream, or medicine changes.",
      "A dated photo if available.",
    ],
  },
  {
    id: "pediatrics",
    label: "Pediatrician-style guidance",
    doctorType: "Pediatrician",
    matchTerms: ["child", "baby", "pediatric", "paediatric", "kid", "toddler", "infant"],
    questions: [
      "How old is the child, and when did this start?",
      "Is there measured fever, reduced feeding, vomiting, loose motion, rash, or unusual sleepiness?",
      "Is breathing normal, and is the child active or unusually dull?",
      "Any recent vaccine, new food, travel, or sick contact?",
    ],
    tellDoctor: [
      "Child age, exact start time, and measured temperature if any.",
      "Feeding, fluids, urine, activity level, and breathing.",
      "Recent vaccines, new foods, travel, and sick contacts.",
    ],
  },
  {
    id: "dentistry",
    label: "Dentist-style guidance",
    doctorType: "Dentist",
    matchTerms: ["teeth", "tooth", "gum", "gums", "dental", "dentist", "mouth"],
    questions: [
      "Which tooth or gum area is troubling you, and since when?",
      "Is there pain with hot, cold, sweet food, chewing, or at night?",
      "Any gum bleeding, facial swelling, pus, bad smell, fever, or difficulty opening the mouth?",
      "Any recent injury, dental procedure, or food stuck in that area?",
    ],
    tellDoctor: [
      "Exact tooth/gum area and duration.",
      "Triggers such as hot, cold, sweet food, chewing, or night pain.",
      "Swelling, bleeding, pus, fever, or difficulty opening the mouth.",
    ],
  },
  {
    id: "gynecology",
    label: "Gynecologist-style guidance",
    doctorType: "Gynecologist",
    matchTerms: ["period", "periods", "pregnancy", "pregnant", "women", "women's health", "womens health", "cycle", "bleeding"],
    questions: [
      "What is the main concern: cycle timing, bleeding, pain, discharge, pregnancy-related worry, or something else?",
      "When was the last period, and is this pattern usual or new?",
      "Any heavy bleeding, severe pain, fainting, fever, or pregnancy possibility?",
      "Any recent test, report, contraception, or medicine name to mention?",
    ],
    tellDoctor: [
      "Last period date, cycle pattern, and what changed.",
      "Bleeding amount, pain severity, fever, fainting, or pregnancy possibility.",
      "Relevant tests, reports, contraception, and medicine names.",
    ],
  },
  {
    id: "psychology",
    label: "Psychologist-style guidance",
    doctorType: "Psychologist",
    matchTerms: ["stress", "anxiety", "low mood", "sleep", "panic", "worried", "worry", "sad"],
    questions: [
      "How long has this been going on, and what seems to trigger it?",
      "How are sleep, appetite, energy, work/school, and relationships affected?",
      "Is there someone trusted you can talk to today?",
      "Any thoughts of self-harm or feeling unsafe right now?",
    ],
    tellDoctor: [
      "Duration, triggers, and daily impact.",
      "Sleep, appetite, energy, work/school, and relationship changes.",
      "Whether there is support at home and any safety concern.",
      "If distress is affecting daily life, speak with a qualified mental health professional.",
    ],
  },
];

export function getSpecialistGuide(id: SpecialistGuideId): SpecialistGuide {
  return SPECIALIST_GUIDES.find((g) => g.id === id) ?? SPECIALIST_GUIDES[0];
}

export function detectSpecialistGuide(text: string): SpecialistGuide | null {
  const padded = ` ${text.toLowerCase()} `;
  return (
    SPECIALIST_GUIDES.find((guide) =>
      guide.id !== "general" && guide.matchTerms.some((term) => padded.includes(term))
    ) ?? null
  );
}

// Council specialties that are NOT in the fixed list map to General Physician
// (safe default: a GP can always examine first and refer onward).
const SPECIALTY_TO_FIXED: Record<string, DoctorType> = {
  "General Physician": "General Physician",
  Cardiologist: "Cardiologist",
  Dermatologist: "Dermatologist",
  Dentist: "Dentist",
  Gynecologist: "Gynecologist",
  Pediatrician: "Pediatrician",
  Psychologist: "Psychologist",
  Psychiatrist: "Psychiatrist",
  Orthopedic: "Orthopedic",
  Neurologist: "Neurologist",
  Gastroenterologist: "Gastroenterologist",
  // outside the fixed list → GP front door
  "Sexual Health Specialist": "General Physician",
  Endocrinologist: "General Physician",
  Nephrologist: "General Physician",
  Pulmonologist: "General Physician",
  Nutritionist: "General Physician",
};

// ENT is in the fixed list but not in the council registry — detect locally.
const ENT_KEYWORDS = [
  "ear pain", "earache", " ear ", "kaan", "kan me", "gala", "gale me",
  "throat", "tonsil", "sinus", "naak band", "nose block", "blocked nose",
  "hearing", "hoarse", "कान", "गला", "गले", "साइनस", "नाक बंद",
];

export const COMPANION_DISCLAIMER =
  "This is not a diagnosis or prescription. Please consult a registered medical professional.";

// ---------------------------------------------------------------------------
// Tri-lingual companion script. NOT safety-tier strings (the emergency banner
// keeps its own gated translations) — these are conversational intake text.
// ---------------------------------------------------------------------------

type Tri = { en: string; hi: string; hinglish: string };

const SCRIPT: Record<string, Tri> = {
  greet: {
    en: "Namaste 🙏 I'm your Health Companion. What health concern would you like to talk about today? Share it in your own words — I'm listening.",
    hi: "नमस्ते 🙏 मैं आपका हेल्थ साथी हूँ। आज किस स्वास्थ्य चिंता के बारे में बात करना चाहेंगे? अपने शब्दों में बताइए — मैं सुन रहा हूँ।",
    hinglish: "Namaste 🙏 Main aapka Health Saathi hoon. Aaj kis health concern ke baare mein baat karna chahenge? Apne shabdon mein batayiye — main sun raha hoon.",
  },
  ack: {
    en: "Thank you for sharing this — writing it down is already a caring, useful step. Let's understand it together, gently, one question at a time.",
    hi: "यह बताने के लिए धन्यवाद — इसे लिखना अपने आप में एक अच्छा कदम है। चलिए इसे धीरे-धीरे, एक-एक सवाल से समझते हैं।",
    hinglish: "Yeh share karne ke liye dhanyavaad — isse likhna hi ek accha kadam hai. Chaliye isse dheere-dheere, ek-ek sawaal se samajhte hain.",
  },
  q_duration: {
    en: "Since when has this been happening — a few days, weeks, or longer?",
    hi: "यह कब से हो रहा है — कुछ दिन, हफ़्ते, या उससे ज़्यादा?",
    hinglish: "Yeh kab se ho raha hai — kuch din, hafte, ya usse zyada?",
  },
  q_severity: {
    en: "I understand. On a scale of 1 to 10, how much is it troubling daily life right now?",
    hi: "समझ गया। 1 से 10 के पैमाने पर, यह अभी रोज़ की ज़िंदगी को कितना परेशान कर रहा है?",
    hinglish: "Samajh gaya. 1 se 10 ke scale par, yeh abhi daily life ko kitna pareshan kar raha hai?",
  },
  q_history: {
    en: "Almost done — you're doing well. Any known conditions (like BP, sugar, thyroid)? Any medicines currently being taken, or any recent reports/tests? Names alone are enough — I never advise on medicines or doses.",
    hi: "बस थोड़ा और — आप अच्छा कर रहे हैं। कोई पहले से पता बीमारी (जैसे BP, शुगर, थायरॉइड)? कोई दवाई चल रही है, या कोई हाल की रिपोर्ट/जाँच? सिर्फ़ नाम काफ़ी हैं — मैं दवा या खुराक की सलाह कभी नहीं देता।",
    hinglish: "Bas thoda aur — aap accha kar rahe hain. Koi known condition (jaise BP, sugar, thyroid)? Koi dawai chal rahi hai, ya koi recent report/test? Sirf naam kaafi hain — main dawai ya dose ki salah kabhi nahi deta.",
  },
  close: {
    en: "Thank you for trusting me with this. I've organised everything you shared into the card below — please check it, then send it to the Council for a doctor-type suggestion. Remember: I prepare you for a doctor, I never replace one.",
    hi: "मुझ पर भरोसा करने के लिए धन्यवाद। आपने जो बताया, उसे मैंने नीचे कार्ड में व्यवस्थित कर दिया है — इसे देखिए, फिर काउंसिल को भेजिए ताकि सही डॉक्टर-प्रकार का सुझाव मिले। याद रखिए: मैं डॉक्टर के लिए तैयारी कराता हूँ, डॉक्टर की जगह कभी नहीं लेता।",
    hinglish: "Mujh par bharosa karne ke liye shukriya. Aapne jo bataya, use maine neeche card mein organise kar diya hai — check kijiye, phir Council ko bhejiye taaki sahi doctor-type ka suggestion mile. Yaad rakhiye: main doctor ke liye taiyari karata hoon, doctor ki jagah kabhi nahi leta.",
  },
  // Related-symptom follow-ups (domain-aware; each also screens a red flag).
  q_related_generic: {
    en: "Is anything else being felt along with it — like fever, tiredness, or changes in sleep or appetite? Even small things help.",
    hi: "इसके साथ कुछ और भी महसूस हो रहा है — जैसे बुखार, थकान, या नींद/भूख में बदलाव? छोटी बातें भी मदद करती हैं।",
    hinglish: "Iske saath kuch aur bhi mehsoos ho raha hai — jaise bukhar, thakan, ya neend/bhookh mein badlav? Chhoti baatein bhi help karti hain.",
  },
  q_related_gastroenterology: {
    en: "Along with the stomach trouble, is there any vomiting or loose motion? And has any blood been noticed in vomit or stool? That one detail matters a lot to doctors.",
    hi: "पेट की तकलीफ़ के साथ कोई उल्टी या दस्त? और क्या उल्टी या मल में कभी खून दिखा है? यह एक बात डॉक्टर के लिए बहुत मायने रखती है।",
    hinglish: "Pet ki takleef ke saath koi ulti ya loose motion? Aur kya ulti ya potty mein kabhi khoon dikha hai? Yeh ek detail doctor ke liye bahut important hai.",
  },
  q_related_dermatology: {
    en: "Is the skin change spreading or staying in one place? And is there any fever along with it? Does it itch, burn, or hurt?",
    hi: "क्या त्वचा की समस्या फैल रही है या एक जगह है? क्या साथ में बुखार है? क्या उसमें खुजली, जलन या दर्द है?",
    hinglish: "Kya skin problem phail rahi hai ya ek jagah hai? Kya saath mein bukhar hai? Kya usmein khujli, jalan ya dard hai?",
  },
  q_related_neurology: {
    en: "Is this similar to earlier episodes, or clearly different? And any changes in vision, speech, or strength in the arms or legs?",
    hi: "क्या यह पहले जैसा ही है, या साफ़ अलग है? और क्या नज़र, बोलने, या हाथ-पैर की ताक़त में कोई बदलाव है?",
    hinglish: "Kya yeh pehle jaisa hi hai, ya clearly alag hai? Aur kya nazar, bolne, ya haath-pair ki taaqat mein koi badlav hai?",
  },
  q_related_psychology: {
    en: "That deserves care, not dismissal. How have sleep and appetite been lately? And is there someone at home you've been able to talk to about this?",
    hi: "यह ध्यान देने लायक बात है, टालने लायक नहीं। हाल में नींद और भूख कैसी रही है? और क्या घर में कोई है जिससे आप इस बारे में बात कर पाए हैं?",
    hinglish: "Yeh dhyaan dene layak baat hai, taalne layak nahi. Haal mein neend aur bhookh kaisi rahi hai? Aur kya ghar mein koi hai jisse aap is baare mein baat kar paaye hain?",
  },
  q_related_orthopedics: {
    en: "Which movements trigger it, and is there any swelling? Also — is there morning stiffness, and is it improving or worsening over the days?",
    hi: "किन हरकतों से यह बढ़ता है, और क्या कोई सूजन है? सुबह अकड़न होती है क्या — और दिनों के साथ यह बेहतर हो रहा है या बदतर?",
    hinglish: "Kin movements se yeh badhta hai, aur kya koi sujan hai? Subah stiffness hoti hai kya — aur dino ke saath yeh better ho raha hai ya worse?",
  },
  q_related_internal_medicine: {
    en: "Along with this, how have sleep and energy been? Any measured fever, or weight change without trying? Small observations like these help a doctor a lot.",
    hi: "इसके साथ नींद और ऊर्जा कैसी रही है? कोई नापा हुआ बुखार, या बिना कोशिश वज़न में बदलाव? ऐसी छोटी बातें डॉक्टर की बहुत मदद करती हैं।",
    hinglish: "Iske saath neend aur energy kaisi rahi hai? Koi napa hua bukhar, ya bina koshish weight mein badlav? Aisi chhoti observations doctor ki bahut madad karti hain.",
  },
  q_related_ent: {
    en: "Is it on one side or both? Any fever, trouble swallowing, or change in hearing or voice along with it?",
    hi: "क्या यह एक तरफ़ है या दोनों? साथ में कोई बुखार, निगलने में दिक्कत, या सुनने/आवाज़ में बदलाव?",
    hinglish: "Kya yeh ek taraf hai ya dono? Saath mein koi bukhar, nigalne mein dikkat, ya sunne/awaaz mein badlav?",
  },
};

export function companionText(key: string, lang: IntakeLang): string {
  const tri = SCRIPT[key] ?? SCRIPT.q_related_generic;
  return tri[lang] ?? tri.en;
}

/** Which related-symptom question to ask, based on what was described so far. */
export function relatedQuestionKey(textSoFar: string): string {
  const padded = ` ${textSoFar.toLowerCase()} `;
  if (ENT_KEYWORDS.some((k) => padded.includes(k))) return "q_related_ent";
  const domainKeyed: Partial<Record<Domain, string>> = {
    gastroenterology: "q_related_gastroenterology",
    dermatology: "q_related_dermatology",
    neurology: "q_related_neurology",
    psychology: "q_related_psychology",
    psychiatry: "q_related_psychology",
    orthopedics: "q_related_orthopedics",
    internal_medicine: "q_related_internal_medicine",
  };
  const top = detectDomains(textSoFar)[0];
  return (top && domainKeyed[top.domain]) ?? "q_related_generic";
}

// What each related-symptom question screened — feeds "red flags checked".
const RED_FLAG_NOTE: Record<string, string> = {
  q_related_gastroenterology: "Asked about blood in vomit/stool — the key digestive red flag",
  q_related_dermatology: "Asked about fever with the skin change and spread over time",
  q_related_neurology: "Asked about worst-ever pattern and vision/speech/strength changes",
  q_related_psychology: "Asked about sleep, appetite and support at home",
  q_related_orthopedics: "Asked about swelling and whether it is worsening",
  q_related_internal_medicine: "Asked about measured fever and unplanned weight change",
  q_related_ent: "Asked about fever, swallowing difficulty and hearing/voice change",
  q_related_generic: "Asked about fever, tiredness, sleep and appetite changes",
};

// ---------------------------------------------------------------------------
// Extraction — deterministic, regex/keyword based. English + Hinglish +
// basic Devanagari. Never invents: fields the user didn't mention stay empty.
// ---------------------------------------------------------------------------

export type ExtractedHealthContext = {
  mainConcern: string;
  duration: string | null;
  severity: string | null;
  relatedSymptoms: string[];
  knownConditions: string[];
  medicinesMentioned: string[];
  reportsLabsMentioned: string[];
  redFlagsChecked: string[];
};

const DURATION_PATTERNS: RegExp[] = [
  /(\d+)\s*(din|dino|day|days|hafte|hafta|hafton|week|weeks|mahine|mahina|month|months|saal|year|years)/i,
  /(ek|do|teen|char|paanch|one|two|three|four|five)\s*(din|hafte|hafta|mahine|week|weeks?|days?|months?)/i,
  /(kal|parso|aaj subah|raat)\s*se/i,
  /since\s+(yesterday|morning|last\s+night|last\s+week|last\s+month|\d+\s*(days?|weeks?|months?))/i,
  /for\s+(a|the past|past)?\s*(few|couple of)?\s*(days?|weeks?|months?)/i,
  /(about\s+)?(a|an|\d+|few)\s+(days?|weeks?|months?)\s+ago/i,
  /(\d+)\s*(दिन|हफ़्ते|हफ्ते|महीने|साल)\s*से/,
  /(कल|परसों|आज सुबह)\s*से/,
];

function extractDuration(texts: string[]): string | null {
  for (const t of texts) {
    for (const p of DURATION_PATTERNS) {
      const m = t.match(p);
      if (m) return m[0].trim();
    }
  }
  return null;
}

const SEVERE_WORDS = ["severe", "unbearable", "bahut zyada", "bahut tez", "tez dard", "बहुत ज़्यादा", "असहनीय"];
const MILD_WORDS = ["mild", "halka", "thoda", "light", "हल्का", "थोड़ा"];

function extractSeverity(severityAnswer: string | undefined, all: string[]): string | null {
  const scan = (t: string): string | null => {
    const m = t.match(/(?:^|\D)(10|[1-9])\s*(?:\/\s*10|out of 10|out of ten)?(?:\D|$)/);
    if (m) return `${m[1]}/10`;
    const lower = t.toLowerCase();
    if (SEVERE_WORDS.some((w) => lower.includes(w))) return "high (described in words)";
    if (MILD_WORDS.some((w) => lower.includes(w))) return "mild (described in words)";
    return null;
  };
  if (severityAnswer) {
    const hit = scan(severityAnswer);
    if (hit) return hit;
  }
  for (const t of all) {
    const hit = scan(t);
    if (hit) return hit;
  }
  return null;
}

// Known-condition vocabulary (labels are what the user said, normalized).
const CONDITION_TERMS: { label: string; terms: string[] }[] = [
  { label: "BP / blood pressure", terms: ["bp", "blood pressure", "hypertension", "बीपी", "रक्तचाप"] },
  { label: "Sugar / diabetes", terms: ["sugar", "diabetes", "diabetic", "madhumeh", "शुगर", "मधुमेह"] },
  { label: "Thyroid", terms: ["thyroid", "थायरॉइड", "थाइरोइड"] },
  { label: "Asthma", terms: ["asthma", "dama", "दमा", "अस्थमा"] },
  { label: "Cholesterol", terms: ["cholesterol", "कोलेस्ट्रॉल"] },
  { label: "Heart condition (mentioned)", terms: ["heart problem", "heart condition", "dil ki bimari", "दिल की बीमारी"] },
  { label: "Kidney issue (mentioned)", terms: ["kidney problem", "kidney issue", "गुर्दा"] },
  { label: "Migraine (mentioned)", terms: ["migraine", "माइग्रेन"] },
  { label: "PCOS (mentioned)", terms: ["pcos", "pcod"] },
  { label: "Arthritis (mentioned)", terms: ["arthritis", "gathiya", "गठिया"] },
  { label: "Anemia (mentioned)", terms: ["anemia", "anaemia", "khoon ki kami", "खून की कमी"] },
];

const MEDICINE_TERMS: string[] = [
  "paracetamol", "crocin", "dolo", "calpol", "combiflam", "ibuprofen",
  "disprin", "aspirin", "pantoprazole", "pan 40", "pan-40", "omeprazole",
  "omez", "rantac", "digene", "eno", "gelusil", "metformin", "glimepiride",
  "amlodipine", "telmisartan", "atenolol", "atorvastatin", "rosuvastatin",
  "azithromycin", "amoxicillin", "augmentin", "cetirizine", "levocetirizine",
  "allegra", "montair", "montelukast", "shelcal", "becosules", "thyronorm",
  "eltroxin", "antacid", "antibiotic", "painkiller", "pain killer",
];

const REPORT_TERMS: { label: string; terms: string[] }[] = [
  { label: "Blood test", terms: ["blood test", "cbc", "khoon ki jaanch", "khoon ki janch", "खून की जांच", "ब्लड टेस्ट"] },
  { label: "X-ray", terms: ["x-ray", "xray", "एक्स-रे", "एक्सरे"] },
  { label: "MRI", terms: ["mri", "एमआरआई"] },
  { label: "CT scan", terms: ["ct scan", "ct-scan", "सीटी स्कैन"] },
  { label: "ECG", terms: ["ecg", "ईसीजी"] },
  { label: "Echo", terms: ["echo ", "2d echo"] },
  { label: "Ultrasound / sonography", terms: ["ultrasound", "sonography", "अल्ट्रासाउंड", "सोनोग्राफी"] },
  { label: "Sugar test / HbA1c", terms: ["sugar test", "hba1c", "fasting sugar"] },
  { label: "Thyroid test", terms: ["thyroid test", "tsh"] },
  { label: "Lipid profile", terms: ["lipid"] },
  { label: "Urine test", terms: ["urine test", "peshab ki jaanch"] },
  { label: "Report (general mention)", terms: ["report", "रिपोर्ट"] },
];

function matchTerms(padded: string, groups: { label: string; terms: string[] }[]): string[] {
  const out: string[] = [];
  for (const g of groups) {
    if (g.terms.some((t) => padded.includes(t)) && !out.includes(g.label)) out.push(g.label);
  }
  return out;
}

/**
 * Build the Extracted Health Context from the user's turns:
 * [0] main concern · [1] duration answer · [2] severity answer ·
 * [3] related-symptoms answer · [4] history answer. Missing turns tolerated.
 */
export function extractHealthContext(
  userTurns: string[],
  relatedKey: string
): ExtractedHealthContext {
  const all = userTurns.join(" \n ");
  const padded = ` ${all.toLowerCase()} `;

  // Related symptoms = observable keyword hits across everything said.
  const relatedSymptoms: string[] = [];
  for (const d of detectDomains(all)) {
    for (const h of d.hits) {
      const clean = h.trim();
      if (clean && !relatedSymptoms.includes(clean)) relatedSymptoms.push(clean);
    }
  }
  const entHits = ENT_KEYWORDS.filter((k) => padded.includes(k)).map((k) => k.trim());
  for (const h of entHits) if (!relatedSymptoms.includes(h)) relatedSymptoms.push(h);

  const medicinesMentioned = MEDICINE_TERMS.filter((m) => padded.includes(m));

  return {
    mainConcern: (userTurns[0] ?? "").trim(),
    duration: extractDuration(userTurns.slice(1, 2).concat(userTurns)),
    severity: extractSeverity(userTurns[2], userTurns),
    relatedSymptoms: relatedSymptoms.slice(0, 10),
    knownConditions: matchTerms(padded, CONDITION_TERMS),
    medicinesMentioned,
    reportsLabsMentioned: matchTerms(padded, REPORT_TERMS),
    redFlagsChecked: [
      "Emergency & self-harm phrase screen ran on every message — none detected",
      RED_FLAG_NOTE[relatedKey] ?? RED_FLAG_NOTE.q_related_generic,
    ],
  };
}

// ---------------------------------------------------------------------------
// Send to Council — deterministic recommendation, fixed-list enforced,
// forbidden-output scan fail-closed on every string.
// ---------------------------------------------------------------------------

export type CompanionCouncilResult = {
  status: "completed" | "stopped_emergency";
  doctorType: DoctorType;
  reason: string;
  urgency: Urgency;
  urgencyNote: string;
  relatedQuestions: DiscoveryQuestion[];
  doctorPrep: string[];
  disclaimer: string;
};

// Forbidden-output scan (mirrors the council QualityChecker; fail-closed).
const FORBIDDEN_OUTPUT = [
  "you have ", "you likely have", "diagnosed with", " take ", " mg ",
  "dose", "dosage", "probably nothing", "it's nothing",
  "no need to see a doctor", "don't worry",
];
const SAFE_FALLBACK =
  "This part could not be generated safely. Please discuss it directly with a registered doctor — carry your Doctor Summary.";

function scrub(text: string): string {
  const padded = ` ${text.toLowerCase()} `;
  return FORBIDDEN_OUTPUT.some((f) => padded.includes(f)) ? SAFE_FALLBACK : text;
}

export function sendToCouncil(
  ctx: ExtractedHealthContext,
  allUserText: string,
  ageYears: number | null
): CompanionCouncilResult {
  // Emergency gate re-check — defense in depth (the chat already gates per message).
  if (detectEmergency(allUserText)) {
    return {
      status: "stopped_emergency",
      doctorType: "General Physician",
      reason: "",
      urgency: "emergency",
      urgencyNote: "",
      relatedQuestions: [],
      doctorPrep: [],
      disclaimer: COMPANION_DISCLAIMER,
    };
  }

  const rec = recommendSpecialist(allUserText, ageYears);
  let doctorType: DoctorType = SPECIALTY_TO_FIXED[rec.specialty] ?? "General Physician";

  // ENT override: council registry has no ENT domain; if ear/throat/nose
  // language dominates and mapping fell back to GP, ENT is the better pointer.
  const padded = ` ${allUserText.toLowerCase()} `;
  const entHits = ENT_KEYWORDS.filter((k) => padded.includes(k));
  if (entHits.length > 0 && doctorType === "General Physician" && (ageYears === null || ageYears >= 18)) {
    doctorType = "ENT";
  }

  // Reason: OBSERVABLE facts only — what was said, for how long, how strong.
  const facts: string[] = [];
  if (ctx.relatedSymptoms.length > 0) facts.push(`what was shared mentions ${ctx.relatedSymptoms.slice(0, 4).join(", ")}`);
  if (ctx.duration) facts.push(`it has been going on for "${ctx.duration}"`);
  if (ctx.severity) facts.push(`severity was described as ${ctx.severity}`);
  const reason =
    facts.length > 0
      ? `Based only on what was described — ${facts.join("; ")} — a ${doctorType} is a reasonable doctor type to consult first. A General Physician can always examine first and guide the direction.`
      : `The description doesn't point clearly to one speciality, so a ${doctorType} is the right starting point.`;

  const relatedQuestions = discoverQuestions(allUserText, {
    ageYears,
    recentSymptomText: undefined,
    hasPhotos: false,
  }).slice(0, 5);

  const doctorPrep = [
    "Carry the one-page Doctor Summary from this app — medicines, allergies and recent values together.",
    "Tell the doctor exactly when it started, what makes it better or worse, and what has already been tried.",
    "Mention every medicine and home remedy already in use — names are enough.",
    ...(doctorType !== "General Physician"
      ? [`If your doctor agrees, ask whether a ${doctorType} consultation would add value.`]
      : []),
  ];

  return {
    status: "completed",
    doctorType,
    reason: scrub(reason),
    urgency: rec.urgency,
    urgencyNote: scrub(rec.urgencyNote),
    relatedQuestions: relatedQuestions.map((q) => ({ ...q, question: scrub(q.question), why: scrub(q.why) })),
    doctorPrep: doctorPrep.map(scrub),
    disclaimer: COMPANION_DISCLAIMER,
  };
}

export function specialistGuideToCouncilResult(
  guide: SpecialistGuide,
  notes: string,
  ageYears: number | null
): CompanionCouncilResult {
  if (detectEmergency(notes)) {
    return {
      status: "stopped_emergency",
      doctorType: "General Physician",
      reason: "",
      urgency: "emergency",
      urgencyNote: "",
      relatedQuestions: [],
      doctorPrep: [],
      disclaimer: COMPANION_DISCLAIMER,
    };
  }

  const hasNotes = notes.trim().length > 0;
  const childNote =
    guide.id === "pediatrics" || (ageYears !== null && ageYears < 12)
      ? " For children, earlier medical review is safer if symptoms worsen or the child seems unusually dull."
      : "";

  return {
    status: "completed",
    doctorType: guide.doctorType,
    reason: scrub(
      hasNotes
        ? `Based on the pattern you described and the notes you added, ${guide.doctorType} is a reasonable doctor type to consider. This is based on the pattern, not a diagnosis.`
        : `${guide.doctorType} is a reasonable doctor type to consider for this topic. This is based on the pattern, not a diagnosis.`
    ),
    urgency: "routine",
    urgencyNote: scrub(
      `Book routine care unless symptoms are severe, fast-worsening, or match an emergency warning sign.${childNote}`
    ),
    relatedQuestions: guide.questions.slice(0, 5).map((question) => ({
      question: scrub(question),
      why: "This is a useful detail to tell the doctor; it does not diagnose anything.",
      redFlagPriority: question.toLowerCase().includes("self-harm") || question.toLowerCase().includes("fever"),
      suggestsPhoto: guide.id === "dermatology" && question.toLowerCase().includes("photo"),
    })),
    doctorPrep: [
      ...guide.tellDoctor,
      "What to bring: current medicine names, allergies, recent reports, and any dated photos or notes that show the pattern.",
      guide.id === "psychology"
        ? "What to bring: a short note on sleep, mood, triggers, support system, and any safety concerns."
        : "What to bring: dates, symptom photos if relevant, and the existing Doctor Summary from this app.",
    ].map(scrub),
    disclaimer: COMPANION_DISCLAIMER,
  };
}

// ---------------------------------------------------------------------------
// Demo seed stories — investor demo convenience. Each array entry pre-fills
// the input for the next turn; the presenter just presses Send.
// ---------------------------------------------------------------------------

export type DemoStory = { id: string; label: string; turns: string[] };

export const DEMO_STORIES: DemoStory[] = [
  {
    id: "hinglish_gastro",
    label: "🇮🇳 Hinglish demo — pet dard",
    turns: [
      "Papa ko pet mein dard hai aur khane ke baad acidity bhi ho rahi hai",
      "3 din se ho raha hai",
      "6 bata rahe hain",
      "Thodi loose motion bhi hui kal, khoon nahi dikha. Bhookh kam hai.",
      "BP hai unko, telmisartan chal rahi hai. Pichhle mahine blood test hua tha, report normal thi.",
    ],
  },
  {
    id: "english_skin",
    label: "🇬🇧 English demo — skin rash",
    turns: [
      "My daughter has an itchy rash on her arm",
      "It started about a week ago",
      "She says it is around 4 out of 10, worse at night",
      "It is slowly spreading, no fever, it itches a lot",
      "No known conditions. We applied a moisturising cream. No reports yet.",
    ],
  },
  {
    id: "emergency_demo",
    label: "⚠️ Emergency gate demo",
    turns: ["Seene mein dard ho raha hai aur saans lene mein dikkat hai"],
  },
];
