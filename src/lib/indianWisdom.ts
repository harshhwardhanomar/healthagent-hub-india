export type WisdomTheme =
  | "daily-rhythm"
  | "emotional-balance"
  | "attention"
  | "rest"
  | "food-awareness";

export type WisdomLanguageStyle = "spiritual" | "secular" | "practical";

export type WisdomCard = {
  id: string;
  source: "Charaka Samhita" | "Patanjali Yoga Sutras" | "Bhagavad Gita" | "Swami Rama / Himalayan tradition" | "Reviewed meditation guide";
  title: string;
  theme: WisdomTheme;
  perspective: string;
  secularPerspective: string;
  practicalPrompt: string;
  classicalContext: string;
  modernEvidence: string;
  sourceNote: string;
  sourceUrl: string;
  caution: string;
};

export const WISDOM_THEME_LABELS: Record<WisdomTheme, string> = {
  "daily-rhythm": "Daily rhythm",
  "emotional-balance": "Emotional balance",
  attention: "Attention",
  rest: "Rest",
  "food-awareness": "Food awareness",
};

// Founder-test content only. These are deliberately short original summaries,
// not copied translations or clinical claims. Every card remains visibly
// marked for source-expert review in the UI before broader release.
export const INDIAN_WISDOM_CARDS: WisdomCard[] = [
  {
    id: "charaka-rhythm",
    source: "Charaka Samhita",
    title: "Let daily rhythm support you",
    theme: "daily-rhythm",
    perspective: "Ayurvedic writing gives importance to attentive daily conduct and routines that fit the person and season.",
    secularPerspective: "A predictable daily rhythm can make self-care easier to remember.",
    practicalPrompt: "What is one part of your day that would feel calmer with a more regular time?",
    classicalContext: "Classical Ayurveda perspective; Achara Rasayana/Sadvritta location and interpretation require expert confirmation.",
    modernEvidence: "This specific classical interpretation has not been clinically assessed in the app.",
    sourceNote: "CCRAS/NIIMH e-Samhita; exact passage and translation pending Ayurvedic-scholar review.",
    sourceUrl: "https://niimh.nic.in/ebooks/ecaraka/index.php",
    caution: "This is a reflection, not a treatment plan or substitute for medical care.",
  },
  {
    id: "charaka-food-awareness",
    source: "Charaka Samhita",
    title: "Bring attention to how you eat",
    theme: "food-awareness",
    perspective: "Classical Ayurvedic discussions treat food as part of a wider pattern that includes timing, attention and individual context.",
    secularPerspective: "Notice your meal context as well as the food: time, pace and how you feel afterwards.",
    practicalPrompt: "At your next meal, notice your pace and comfort without changing your prescribed diet.",
    classicalContext: "Classical Ayurveda theme; no dosha diagnosis or therapeutic diet is inferred.",
    modernEvidence: "No claim is made that this reflection treats digestive or metabolic symptoms.",
    sourceNote: "CCRAS/NIIMH e-Samhita; exact passage and translation pending review.",
    sourceUrl: "https://niimh.nic.in/ebooks/ecaraka/index.php",
    caution: "Do not change a medical diet, fasting plan or medicine schedule based on this card.",
  },
  {
    id: "charaka-conduct",
    source: "Charaka Samhita",
    title: "Wellbeing includes how we relate",
    theme: "emotional-balance",
    perspective: "Achara-oriented teachings are often interpreted as connecting wellbeing with conduct, relationships and self-observation.",
    secularPerspective: "Health can be supported by reflection on boundaries, relationships and daily choices.",
    practicalPrompt: "Which supportive person or healthy boundary could make today feel more manageable?",
    classicalContext: "Interpretive classical theme; terminology and source location require qualified review.",
    modernEvidence: "This is not psychotherapy and is not evidence of treatment effectiveness.",
    sourceNote: "CCRAS/NIIMH e-Samhita; interpretation pending Ayurvedic and mental-health review.",
    sourceUrl: "https://niimh.nic.in/ebooks/ecaraka/index.php",
    caution: "Never use acceptance or conduct language to justify abuse, isolation or delayed help.",
  },
  {
    id: "patanjali-practice",
    source: "Patanjali Yoga Sutras",
    title: "Practice, without forcing",
    theme: "attention",
    perspective: "Yoga Sutra 1.12 is commonly read as pairing steady practice with a less grasping relationship to outcomes.",
    secularPerspective: "Small repeated practice can matter more than demanding an immediate result.",
    practicalPrompt: "Choose one minute of quiet attention today; success means showing up, not feeling perfectly calm.",
    classicalContext: "Yoga Sutra 1.12; wording is an original summary, not a quotation.",
    modernEvidence: "Classical philosophy and modern meditation evidence are separate; benefits vary by person.",
    sourceNote: "IIT Kanpur Gita Supersite Yoga Sutra collection; commentary review pending.",
    sourceUrl: "https://www.gitasupersite.iitk.ac.in/yogasutra_content",
    caution: "Stop if the practice increases distress; meditation is not a replacement for care.",
  },
  {
    id: "patanjali-posture",
    source: "Patanjali Yoga Sutras",
    title: "Steady and comfortable",
    theme: "rest",
    perspective: "Yoga Sutra 2.46 is often associated with steadiness and ease in posture.",
    secularPerspective: "A supportive position is more useful than forcing the body into an ideal pose.",
    practicalPrompt: "Sit or lie in a position that feels supported; release any pose that causes pain or dizziness.",
    classicalContext: "Yoga Sutra 2.46; original plain-language interpretation.",
    modernEvidence: "This card makes no claim about treating pain, sleep problems or disease.",
    sourceNote: "IIT Kanpur Gita Supersite Yoga Sutra collection; expert review pending.",
    sourceUrl: "https://www.gitasupersite.iitk.ac.in/yogasutra_content",
    caution: "Do not push through pain. Ask a qualified professional about physical limitations.",
  },
  {
    id: "patanjali-long-practice",
    source: "Patanjali Yoga Sutras",
    title: "Let consistency be gentle",
    theme: "daily-rhythm",
    perspective: "Yoga Sutra 1.14 is commonly interpreted as emphasizing sustained, respectful practice over time.",
    secularPerspective: "A tiny repeatable habit is often easier to keep than an ambitious routine.",
    practicalPrompt: "What is a two-minute wellbeing habit you could repeat without pressure?",
    classicalContext: "Yoga Sutra 1.14; summary requires final philosophical review.",
    modernEvidence: "Habit support is not the same as a clinical outcome or treatment claim.",
    sourceNote: "IIT Kanpur Gita Supersite Yoga Sutra collection; commentary review pending.",
    sourceUrl: "https://www.gitasupersite.iitk.ac.in/yogasutra_content",
    caution: "Avoid guilt or streak pressure. Rest or professional care may be the right action.",
  },
  {
    id: "gita-action",
    source: "Bhagavad Gita",
    title: "Return to the action you can take",
    theme: "emotional-balance",
    perspective: "Gita 2.47 is often reflected on as acting responsibly without making personal worth depend entirely on the result.",
    secularPerspective: "Separate the next action you control from an outcome you cannot fully control.",
    practicalPrompt: "Name one small, responsible next step—and one outcome you do not have to solve this minute.",
    classicalContext: "Bhagavad Gita 2.47; original reflection, not a quoted translation.",
    modernEvidence: "A philosophical reflection is not mental-health treatment or clinical evidence.",
    sourceNote: "IIT Kanpur Gita Supersite; translation/commentary selection pending reviewer approval.",
    sourceUrl: "https://www.gitasupersite.iitk.ac.in/srimad?language=dv&field_chapter_value=2&field_nsutra_value=47",
    caution: "Do not use detachment language to dismiss grief, danger, injustice or needed support.",
  },
  {
    id: "gita-balance",
    source: "Bhagavad Gita",
    title: "Balance does not mean no emotion",
    theme: "emotional-balance",
    perspective: "Gita 2.48 is often read as cultivating steadiness through success and setback.",
    secularPerspective: "You can acknowledge a strong feeling while choosing your next safe action.",
    practicalPrompt: "What are you feeling, and what support would help you respond rather than react?",
    classicalContext: "Bhagavad Gita 2.48; original wellbeing interpretation.",
    modernEvidence: "The verse is not a therapy protocol and does not prove a mental-health effect.",
    sourceNote: "IIT Kanpur Gita Supersite; interpretation pending philosophical and mental-health review.",
    sourceUrl: "https://www.gitasupersite.iitk.ac.in/srimad?language=dv&field_chapter_value=2&field_nsutra_value=48",
    caution: "Never tell someone they should not feel upset, anxious, angry or sad.",
  },
  {
    id: "gita-return-attention",
    source: "Bhagavad Gita",
    title: "Return gently when attention wanders",
    theme: "attention",
    perspective: "Gita 6.26 is often reflected on as repeatedly and gently bringing a wandering mind back.",
    secularPerspective: "Mind-wandering is normal; noticing and returning is the practice.",
    practicalPrompt: "For one minute, notice the breath. Each time attention wanders, return without scolding yourself.",
    classicalContext: "Bhagavad Gita 6.26; original summary, not a quoted translation.",
    modernEvidence: "Meditation research is mixed; calm is possible but not guaranteed.",
    sourceNote: "IIT Kanpur Gita Supersite; translation/commentary review pending.",
    sourceUrl: "https://www.gitasupersite.iitk.ac.in/srimad?language=dv&field_chapter_value=6&field_nsutra_value=26",
    caution: "Stop if attention practice increases anxiety, traumatic memories or distress.",
  },
  {
    id: "rama-systematic",
    source: "Swami Rama / Himalayan tradition",
    title: "Make meditation systematic",
    theme: "attention",
    perspective: "Swami Rama's modern teaching presents meditation as a gradual practice supported by preparation rather than force.",
    secularPerspective: "Use a simple sequence: settle the body, notice breathing, then choose a gentle attention anchor.",
    practicalPrompt: "Try one minute only. Afterwards, note whether you feel more settled, the same or more distressed.",
    classicalContext: "Modern Himalayan-tradition commentary, not an ancient medical authority.",
    modernEvidence: "The book's teaching and modern clinical evidence must be evaluated separately.",
    sourceNote: "Swami Rama, Meditation and Its Practice; exact edition, permission and reviewer pending.",
    sourceUrl: "https://himalayaninstitute.org/",
    caution: "No copied passage is used. Stop and seek support if practice worsens distress.",
  },
  {
    id: "rama-relaxation",
    source: "Swami Rama / Himalayan tradition",
    title: "Prepare before concentrating",
    theme: "rest",
    perspective: "Himalayan meditation teaching often begins with a supported body and unforced breathing before focused attention.",
    secularPerspective: "Settling first can make a short attention practice feel more approachable.",
    practicalPrompt: "Unclench the jaw and shoulders; keep the breath natural rather than controlling it.",
    classicalContext: "Modern teaching summary; lineage and publication details require review.",
    modernEvidence: "This is a low-intensity reflection, not a treatment for anxiety, pain or insomnia.",
    sourceNote: "Himalayan Institute / Swami Rama source family; licensing and expert review pending.",
    sourceUrl: "https://himalayaninstitute.org/",
    caution: "Do not use breath retention or forceful breathing without qualified instruction.",
  },
  {
    id: "rama-inner-observation",
    source: "Swami Rama / Himalayan tradition",
    title: "Observe without immediately fixing",
    theme: "emotional-balance",
    perspective: "A recurring contemplative theme is learning to observe thoughts without treating each one as a command.",
    secularPerspective: "A thought can be noticed without being obeyed or argued with immediately.",
    practicalPrompt: "Name the thought as 'a thought' and then choose whether any safe action is needed now.",
    classicalContext: "Original summary of a modern contemplative theme; exact source approval pending.",
    modernEvidence: "This is not cognitive therapy and should not be presented as one.",
    sourceNote: "Swami Rama/Himalayan tradition; exact work and permission pending.",
    sourceUrl: "https://himalayaninstitute.org/",
    caution: "Intrusive, frightening or self-harm thoughts deserve professional support, not only observation.",
  },
  {
    id: "meditation-one-minute",
    source: "Reviewed meditation guide",
    title: "A one-minute beginning",
    theme: "attention",
    perspective: "Meditation can begin by noticing one sensation, such as natural breathing, for a short period.",
    secularPerspective: "This is attention practice, not a test of whether you can empty the mind.",
    practicalPrompt: "Set one minute. Notice the breath where it feels clearest. Return gently when attention moves.",
    classicalContext: "Contemporary secular practice; not presented as a classical verse.",
    modernEvidence: "Research suggests possible wellbeing benefits, but study quality and individual response vary.",
    sourceNote: "NCCIH meditation effectiveness and safety overview.",
    sourceUrl: "https://www.nccih.nih.gov/health/meditation-and-mindfulness-effectiveness-and-safety",
    caution: "Meditation can increase distress for some people. Stop if that happens.",
  },
  {
    id: "meditation-grounding",
    source: "Reviewed meditation guide",
    title: "Ground in what is here",
    theme: "emotional-balance",
    perspective: "Grounding turns attention toward present sensations and the immediate environment.",
    secularPerspective: "When thoughts feel crowded, noticing the present can create a small pause.",
    practicalPrompt: "Notice five things you can see, then feel both feet or another supported part of the body.",
    classicalContext: "Contemporary stress-management exercise, not a classical claim.",
    modernEvidence: "A coping exercise may help some people; it is not treatment for a mental-health condition.",
    sourceNote: "WHO, Doing What Matters in Times of Stress.",
    sourceUrl: "https://www.who.int/publications/i/item/9789240003927",
    caution: "If you feel unsafe or unable to cope, contact a trusted person or trained professional now.",
  },
  {
    id: "meditation-rest",
    source: "Reviewed meditation guide",
    title: "Rest is not a performance",
    theme: "rest",
    perspective: "A quiet practice may support rest for some people, but it does not guarantee sleep or calm.",
    secularPerspective: "The goal is to make space for rest, not to force the mind to switch off.",
    practicalPrompt: "Try three unforced breaths and notice contact with the bed or chair; stop if frustration grows.",
    classicalContext: "Contemporary wellbeing practice.",
    modernEvidence: "Some mindfulness studies report sleep benefits, while results vary and other treatments may be appropriate.",
    sourceNote: "NCCIH meditation effectiveness and safety overview.",
    sourceUrl: "https://www.nccih.nih.gov/health/meditation-and-mindfulness-effectiveness-and-safety",
    caution: "Persistent sleep problems deserve medical review; do not delay care.",
  },
];

export function wisdomThemeFromConcern(text: string): WisdomTheme {
  const value = text.toLowerCase();
  if (/(sleep|insomnia|tired|rest|night)/.test(value)) return "rest";
  if (/(food|meal|eat|diet|digest|stomach)/.test(value)) return "food-awareness";
  if (/(focus|attention|distract|study|work)/.test(value)) return "attention";
  if (/(stress|anxious|worry|sad|angry|lonely|overwhelm|mind)/.test(value))
    return "emotional-balance";
  return "daily-rhythm";
}
