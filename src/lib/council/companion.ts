// Health Companion Agent (mission M-014) — mock, deterministic, no LLM.
// The companion reduces panic WITHOUT reducing urgency. Empathy lives in TONE,
// never in CONTENT: medical substance (see a doctor, here's what needs attention)
// is never softened, delayed, or replaced by warmth.
//
// Iron rules (docs/coder/tone-guide.md):
// - During emergencies the companion is SILENT. The banner speaks alone.
// - Never false reassurance: no "don't worry", "probably nothing", "it's fine".
// - Prefer "needs medical review" / "needs attention" over alarm words.
// - Celebrate real actions (data added, summary made), never health outcomes
//   the data doesn't support.

export const COMPANION_FORBIDDEN = [
  "don't worry",
  "dont worry",
  "probably nothing",
  "it's nothing",
  "no need to see a doctor",
  "relax, it",
  "high risk", // prefer "needs medical review" / "needs attention"
  "nothing to fear",
];

/** Deterministic variant pick — stable per input, no hydration surprises. */
function pick<T>(arr: T[], seed: string): T {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 997;
  return arr[h % arr.length];
}

const WORRIED = /worried|scared|afraid|dar |tension|anxious|panic|please help/i;

export function companionOpening(question: string): string {
  if (WORRIED.test(question)) {
    return pick(
      [
        "It's completely understandable to be concerned — and bringing it here, with the details written down, is exactly the right move. Let's go through it calmly, step by step.",
        "Thank you for sharing this — worry about family health is natural, and you're handling it well by recording it. Here's what the council sees, one step at a time.",
      ],
      question
    );
  }
  return pick(
    [
      "Thanks for bringing this to the council. Recording it here is already a genuinely useful step. Here's what stands out:",
      "Good that you're looking into this early — written details beat memory every time. Here's the council's view:",
    ],
    question
  );
}

/**
 * Closing message — warmth wrapped AROUND the medical next step, never instead of it.
 * Urgency is stated clearly in calm words; "urgent" stays unmistakably urgent.
 */
export function companionClosing(
  urgency: "routine" | "soon" | "urgent" | "emergency" | null,
  question: string
): string {
  switch (urgency) {
    case "urgent":
      return "One thing to be clear and calm about: what you've described needs medical review soon — please plan to see a doctor within a day or two, sooner if anything worsens. You've done the hard part by capturing the details; the visit will go better because of it.";
    case "soon":
      return "This looks like something that needs attention in the coming days rather than someday — please plan that doctor visit, and keep logging until then. You're doing right by staying on top of it.";
    case "routine":
    default:
      return pick(
        [
          "Keep noting how things change — patterns over days are gold for a doctor. And remember: this council prepares you for the doctor; it never replaces one. You're doing well by keeping track.",
          "You've captured what matters. Watch how it develops, log any changes, and bring the summary when you next see a doctor. Steady records like yours make visits genuinely better.",
        ],
        question
      );
  }
}

/** Positive reinforcement for real actions. Celebrates the ACTION, never the health outcome. */
export function companionEncouragement(
  kind: "symptom" | "summary" | "photo" | "entry"
): string {
  switch (kind) {
    case "symptom":
      return "Noted and saved. Small, dated entries like this are exactly what makes the next doctor visit sharper — well done for logging it.";
    case "summary":
      return "Summary ready — that's real preparation. Walking in with one clear page is one of the best things a family can do for a doctor visit.";
    case "photo":
      return "Photo saved privately. A dated photo series shows change far better than words — good habit.";
    default:
      return "Saved. Every dated entry makes the family's health story clearer — this is how good doctor visits are built.";
  }
}

/** Dashboard greeting — quiet presence, one line of warmth + one honest nudge. */
export function companionDashboardNote(
  name: string,
  recentEntryCount: number
): string {
  const first = name.split(" ")[0];
  if (recentEntryCount === 0)
    return `Nothing logged recently for ${first}. No pressure — even one small entry (a symptom, a BP reading) keeps the story current for the next doctor visit.`;
  if (recentEntryCount >= 3)
    return `${first}'s record is being kept beautifully — ${recentEntryCount} recent entries. That consistency is exactly what doctors wish every family brought.`;
  return `Good to see recent entries for ${first}. Keep them coming — dated details today are better answers at the clinic tomorrow.`;
}
