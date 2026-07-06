// Mock AI Council — no real LLM. Four "agents" produce canned,
// keyword-aware responses. Replace this module with real LLM calls later.

import { AgentOutput } from "./types";

type Topic = "sugar" | "bp" | "stomach" | "skin" | "sleep" | "pain" | "fever" | "general";

function detectTopic(q: string): Topic {
  const t = q.toLowerCase();
  if (/(sugar|diabet|hba1c|glucose)/.test(t)) return "sugar";
  if (/(bp|blood pressure|hypertension|giddi|dizz)/.test(t)) return "bp";
  if (/(stomach|acidity|gas|digest|constipat|loose motion|diarrh)/.test(t)) return "stomach";
  if (/(rash|skin|itch|allerg)/.test(t)) return "skin";
  if (/(sleep|tired|fatigue|energy)/.test(t)) return "sleep";
  if (/(pain|ache|headache|back|knee|joint)/.test(t)) return "pain";
  if (/(fever|cold|cough|throat)/.test(t)) return "fever";
  return "general";
}

const RESPONSES: Record<Topic, Record<string, string>> = {
  sugar: {
    general_care:
      "Blood sugar levels move with food, activity, sleep, stress, and medicine timing. A useful habit is noting readings at the same times each day (fasting and 2 hours after a main meal) so patterns become visible. Bring these notes to the doctor — they help far more than single readings. This is general information, not a diagnosis.",
    nutrition:
      "Common India-friendly steps people discuss with their doctor or dietician: smaller portions of rice with more vegetables and dal, whole grains like millets (ragi, bajra), avoiding sugary drinks, and not skipping meals when on diabetes medicines. A dietician can personalise this.",
    lifestyle:
      "A 30-minute walk after dinner, consistent sleep timing, and gentle activity after meals are commonly recommended habits. Track how readings change on active vs. inactive days — that pattern is useful for the doctor.",
    doctor_prep:
      "For your next visit, carry: recent sugar readings with dates and times, the latest HbA1c report, and the full medicine list with timings. Ask: Is the current dose right for these readings? Should we test HbA1c again? Any signs of low sugar to watch for?",
  },
  bp: {
    general_care:
      "Blood pressure and giddiness can be influenced by medicine timing, hydration, salt intake, sleep, and how quickly one stands up. Recording BP at rest, at the same times daily, on both good and bad days, gives the doctor real patterns to work with. This is information for your doctor, not a diagnosis.",
    nutrition:
      "People managing BP often discuss with their doctor: reducing added salt and pickles/papads, more fruits and vegetables, and enough water through the day. Sudden diet changes are best done under guidance.",
    lifestyle:
      "Rising slowly from bed or a chair, regular walks, limiting late-night screen time, and simple breathing exercises are gentle habits worth trying. Note when the symptom happens — time of day, before/after food or medicine.",
    doctor_prep:
      "Carry: a week of BP readings (with times), current medicine list, and a note of when giddiness happens. Ask: Could medicine timing be adjusted? Should BP be checked lying and standing? Are any tests needed?",
  },
  stomach: {
    general_care:
      "Stomach discomfort is often related to meal timing, spice, stress, and sleep. A simple food-and-symptom diary for a week usually reveals triggers and is very helpful to show a doctor. If symptoms persist beyond two weeks, worsen, or come with weight loss or blood, see a doctor promptly.",
    nutrition:
      "Common gentle steps: earlier and lighter dinners, less oily/spicy food for a few days, curd or buttermilk with meals, and smaller frequent meals rather than large ones. Note which foods coincide with discomfort.",
    lifestyle:
      "Avoid lying down within 2 hours of dinner, keep regular meal times, and manage stress with short walks or breathing exercises. Track whether symptoms are worse on stressful or late-night days.",
    doctor_prep:
      "Carry: the food-and-symptom diary, list of any antacids or medicines taken, and dates when it started. Ask: Do I need any tests? Is this related to food, stress, or medicines? What warning signs should send me back sooner?",
  },
  skin: {
    general_care:
      "For rashes and skin changes, what helps a doctor most is the story: when it started, where it spread, what makes it itch more, and clear photos over time. Avoid scratching and new products on the area. If there is fast spreading, swelling of face/lips, or breathing trouble, treat it as urgent.",
    nutrition:
      "If a food trigger is suspected, keep a simple diary of foods eaten in the 24 hours before flare-ups. Do not remove major food groups on your own — discuss any elimination with a doctor first, especially for children.",
    lifestyle:
      "Loose cotton clothing, mild soap, lukewarm (not hot) baths, and keeping fingernails short (for children) reduce irritation. Note if flare-ups follow park visits, new detergents, or specific seasons.",
    doctor_prep:
      "Carry: dated photos of the rash, the list of soaps/creams/detergents used, and any allergy history. Ask: Is testing needed? What should we apply or avoid? When should we come back if it doesn't settle?",
  },
  sleep: {
    general_care:
      "Tiredness has many everyday causes — sleep quality, stress, diet, low activity — and sometimes medical ones a doctor can test for (like thyroid, anemia, or vitamin levels, which are common concerns in India). A two-week sleep and energy diary is a great starting point for a doctor visit.",
    nutrition:
      "Regular meals with iron-rich foods (greens, dals, jaggery in moderation), enough water, and limiting late caffeine (tea/coffee after 5 pm) are common suggestions. A doctor can check if supplements are actually needed.",
    lifestyle:
      "A fixed wake-up time, sunlight in the morning, winding down screens an hour before bed, and 20–30 minutes of daily movement often improve energy over 2–3 weeks. Track sleep hours in the lifestyle log.",
    doctor_prep:
      "Carry: your sleep/energy diary and any old lab reports. Ask: Should we test thyroid, hemoglobin, B12, or vitamin D? Could any current medicine cause tiredness? What target sleep routine do you suggest?",
  },
  pain: {
    general_care:
      "For aches and pains, useful details are: exact location, what movement or time of day makes it worse, and what gives relief. Rest, gentle movement, and noting the pattern for a week gives the doctor a clear picture. Sudden severe pain, pain with fever, or pain after injury deserves a prompt visit.",
    nutrition:
      "Staying hydrated and maintaining a balanced diet with enough calcium and protein (dal, milk, eggs as applicable) supports muscles and joints. A doctor can advise if vitamin D testing is worthwhile — deficiency is common in India.",
    lifestyle:
      "Gentle stretching, posture checks (especially for desk work), warm compress for muscle-type pain, and avoiding long sitting stretches can help. Note activities that trigger or relieve the pain.",
    doctor_prep:
      "Carry: a pain diary (when, where, how strong out of 10), and any medicines or balms used. Ask: Do we need any scan or test? Is physiotherapy useful here? What exercises are safe to start?",
  },
  fever: {
    general_care:
      "For fever, cough, and cold, track temperature readings with times, fluid intake, and any new symptoms. Most viral illnesses settle with rest and fluids in a few days. High fever beyond 3 days, breathing difficulty, drowsiness, or a very young child with fever needs a doctor promptly.",
    nutrition:
      "Warm fluids — water, rasam, soups, ORS if there is dehydration risk — and light, easy-to-digest food help. Avoid self-prescribing antibiotics; they don't work on viral infections and need a doctor's judgement.",
    lifestyle:
      "Rest is the main medicine. Keep the room ventilated, use a separate towel to limit spread at home, and note temperature morning and evening in the vitals log.",
    doctor_prep:
      "Carry: the temperature log, list of medicines already taken, and any recent travel or contact history. Ask: Are any tests needed (e.g., for dengue/typhoid in season)? What warning signs mean we should return immediately?",
  },
  general: {
    general_care:
      "Thanks for sharing. The most useful next step is to record the details in the symptom tracker — when it started, how strong it is, and what changes it. Patterns over days help a doctor far more than a single description. This app shares information and preparation support, not a diagnosis.",
    nutrition:
      "Steady routines help almost every concern: regular home-cooked meals, enough water (6–8 glasses), and limited packaged/fried food. If you suspect food plays a role, a one-week food diary is a simple, powerful tool.",
    lifestyle:
      "Sleep (7–8 hours), daily movement (even a 20-minute walk), and small stress breaks are foundations worth checking first. Log these in the lifestyle tracker so trends become visible.",
    doctor_prep:
      "Whenever you visit a doctor, carry: the symptom history from this app, current medicines with doses, allergy list, and recent lab reports. Ask: What could commonly explain this? Which tests, if any, are needed? What signs mean I should return sooner?",
  },
};

export const AGENTS: { name: string; label: string; emoji: string; blurb: string }[] = [
  { name: "general_care", label: "General Care", emoji: "🩺", blurb: "Everyday health context" },
  { name: "nutrition", label: "Nutrition", emoji: "🥗", blurb: "Food and diet habits" },
  { name: "lifestyle", label: "Lifestyle", emoji: "🚶", blurb: "Sleep, activity, stress" },
  { name: "doctor_prep", label: "Doctor Prep", emoji: "📋", blurb: "Questions and documents for your visit" },
];

export function runMockCouncil(question: string): AgentOutput[] {
  const topic = detectTopic(question);
  return AGENTS.map((a) => ({
    agent_name: a.name,
    agent_label: a.label,
    content: RESPONSES[topic][a.name],
  }));
}
