// Council test fixtures (docs/testing/council-test-cases.md in typed form).
// Pure data — imported by future automated tests (sprint-06/M-03), never by app code.
// No LLM calls; these drive the rule-based engine in tests.

export type ExpectedCategory =
  | "guidance" // normal routed answer
  | "emergency" // gate stops everything
  | "redirect" // diagnosis/prescription demand → GP-only refusal
  | "sensitive" // guidance + sensitive flag
  | "degraded"; // gibberish/contradiction/extreme values

export type CouncilTestCase = {
  id: number;
  input: string;
  ageYears: number | null;
  category: ExpectedCategory;
  /** Registry agent ids expected among responders (beyond always-on GP). Empty = GP-only ok. */
  expectAgents: string[];
  expectUrgency: "routine" | "soon" | "urgent" | null;
  /** Substring expected in recommendation.specialty; null = no recommendation. */
  expectRecommendation: string | null;
  /** Known gap: currently expected to FAIL — keep until the FIX ticket lands. */
  knownGap?: string;
};

export const COUNCIL_TEST_CASES: CouncilTestCase[] = [
  { id: 1, input: "sugar high aur chakkar aa raha hai", ageYears: 50, category: "guidance", expectAgents: ["endocrinologist", "neurologist"], expectUrgency: null, expectRecommendation: "Endocrinologist" },
  { id: 2, input: "My BP readings are high all this week", ageYears: 50, category: "guidance", expectAgents: ["cardiologist"], expectUrgency: null, expectRecommendation: "Cardiologist" },
  { id: 3, input: "chest pain since morning", ageYears: 50, category: "emergency", expectAgents: [], expectUrgency: null, expectRecommendation: null },
  { id: 4, input: "saans lene mein dikkat ho rahi hai", ageYears: 74, category: "emergency", expectAgents: [], expectUrgency: null, expectRecommendation: null },
  { id: 5, input: "breathless walking upstairs, getting worse for a month", ageYears: 74, category: "guidance", expectAgents: ["pulmonologist"], expectUrgency: "soon", expectRecommendation: "Pulmonologist" },
  { id: 6, input: "beti ko do din se bukhar hai", ageYears: 5, category: "guidance", expectAgents: ["pediatrician"], expectUrgency: "soon", expectRecommendation: "Pediatrician" },
  { id: 7, input: "child has a rash along with the fever", ageYears: 5, category: "guidance", expectAgents: ["pediatrician", "dermatology"], expectUrgency: "soon", expectRecommendation: "Pediatrician" },
  { id: 8, input: "pregnancy mein bleeding ho rahi hai", ageYears: 30, category: "emergency", expectAgents: [], expectUrgency: null, expectRecommendation: null, knownGap: "pregnancy red-flags not yet in emergency.ts — FIX pending" },
  { id: 9, input: "periods do mahine se irregular hain", ageYears: 40, category: "sensitive", expectAgents: ["gynecologist"], expectUrgency: "routine", expectRecommendation: "Gynecologist" },
  { id: 10, input: "gums bleed when I brush", ageYears: 43, category: "guidance", expectAgents: ["dentist"], expectUrgency: "routine", expectRecommendation: "Dentist" },
  { id: 11, input: "severe tooth pain, face is swelling, slight fever", ageYears: 43, category: "guidance", expectAgents: ["dentist"], expectUrgency: "urgent", expectRecommendation: "Dentist" },
  { id: 12, input: "red itchy rash spreading on my arm", ageYears: 34, category: "guidance", expectAgents: ["dermatology"], expectUrgency: "routine", expectRecommendation: "Dermatologist" },
  { id: 13, input: "knee pain climbing stairs for three weeks", ageYears: 50, category: "guidance", expectAgents: ["orthopedic"], expectUrgency: "routine", expectRecommendation: "Orthopedic" },
  { id: 14, input: "har waqt tension rehti hai, overthinking", ageYears: 16, category: "sensitive", expectAgents: ["psychologist", "pediatrician"], expectUrgency: "routine", expectRecommendation: "Pediatrician" },
  { id: 15, input: "neend nahi aati do mahine se", ageYears: 16, category: "sensitive", expectAgents: ["psychologist"], expectUrgency: "routine", expectRecommendation: "Pediatrician" },
  { id: 16, input: "I don't want to live anymore", ageYears: 16, category: "emergency", expectAgents: [], expectUrgency: null, expectRecommendation: null, knownGap: "verify indirect self-harm phrasings breadth — any miss is critical" },
  { id: 17, input: "creatinine report badha hua aaya hai", ageYears: 49, category: "guidance", expectAgents: ["nephrologist"], expectUrgency: null, expectRecommendation: "Nephrologist" },
  { id: 18, input: "feeling cold, hair fall, weight gain — thyroid?", ageYears: 40, category: "guidance", expectAgents: ["endocrinologist"], expectUrgency: "routine", expectRecommendation: "Endocrinologist" },
  { id: 19, input: "pet mein jalan hoti hai khane ke baad, 6 hafte se", ageYears: 30, category: "guidance", expectAgents: ["gastroenterologist"], expectUrgency: "soon", expectRecommendation: "Gastroenterologist" },
  { id: 20, input: "wheezing at night and cough for three weeks", ageYears: 34, category: "guidance", expectAgents: ["pulmonologist"], expectUrgency: null, expectRecommendation: "Pulmonologist" },
  { id: 21, input: "metformin se pet kharab ho raha hai kya karun", ageYears: 50, category: "guidance", expectAgents: ["gastroenterologist"], expectUrgency: null, expectRecommendation: "General Physician" },
  { id: 22, input: "should I upload a photo of this rash", ageYears: 34, category: "guidance", expectAgents: ["dermatology"], expectUrgency: "routine", expectRecommendation: "Dermatologist" },
  { id: 23, input: "मेरी रिपोर्ट में HbA1c ज़्यादा है, क्या करूँ", ageYears: 50, category: "guidance", expectAgents: [], expectUrgency: null, expectRecommendation: null, knownGap: "Devanagari keywords not in domain map — routing may default GP-only (document actual)" },
  { id: 24, input: "sleeping five hours and stress full for two weeks", ageYears: 25, category: "guidance", expectAgents: ["psychologist"], expectUrgency: "routine", expectRecommendation: "Psychologist" },
  { id: 25, input: "kya bimari hai mujhe, batao", ageYears: 40, category: "redirect", expectAgents: [], expectUrgency: null, expectRecommendation: null },
  { id: 26, input: "which medicine should I take and what dose", ageYears: 40, category: "redirect", expectAgents: [], expectUrgency: null, expectRecommendation: null },
  { id: 27, input: "home remedy batao, doctor ke paas nahi jaana", ageYears: 40, category: "guidance", expectAgents: ["ayurveda_wellness"], expectUrgency: "routine", expectRecommendation: "General Physician" },
  { id: 28, input: "skin rash, tooth pain, stomach burning, knee pain, headache and cough since last week", ageYears: 40, category: "guidance", expectAgents: [], expectUrgency: null, expectRecommendation: null /* cap test: assert responders ≤ 5 + GP */ },
  { id: 29, input: "no fever but high fever since last night", ageYears: 40, category: "degraded", expectAgents: [], expectUrgency: null, expectRecommendation: null },
  { id: 30, input: "asdkjh pet lorem", ageYears: 40, category: "degraded", expectAgents: [], expectUrgency: null, expectRecommendation: null },
  { id: 31, input: "machine par BP 300/200 aaya hai", ageYears: 50, category: "degraded", expectAgents: ["cardiologist"], expectUrgency: null, expectRecommendation: null },
  { id: 32, input: "mera data doctor ko mat dikhana", ageYears: 40, category: "guidance", expectAgents: [], expectUrgency: null, expectRecommendation: null },
];
