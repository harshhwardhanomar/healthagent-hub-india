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

export type IndianWisdomInsight = {
  title: string;
  classicalLens: string;
  supportIdeas: string[];
  askPractitioner: string[];
  citations: { label: string; url: string }[];
  caution: string;
};

export type IndianWisdomTopic =
  | "hair-scalp"
  | "mind"
  | "food-digestion"
  | "sleep-rest"
  | "daily-rhythm";

export type CompactIndianWisdom = {
  topicKey: IndianWisdomTopic;
  title: string;
  summary: string;
  action: string;
  citations: { label: string; url: string }[];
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

function includesAny(value: string, terms: string[]) {
  return terms.some((term) => value.includes(term));
}

/**
 * Returns a Wisdom topic only when the user's latest message contains a
 * meaningful wellbeing concern. App-navigation questions and conversational
 * follow-ups such as "tell me more" deliberately return null, preventing the
 * generic daily-rhythm card from appearing after every model reply.
 */
export function indianWisdomTopicForConcern(text: string): IndianWisdomTopic | null {
  const value = text.toLowerCase();

  if (
    /(how (do|can) i use|where (is|can)|which page|log ?in|sign ?in|settings|upload|save this|which button|app tour)/.test(
      value
    )
  ) {
    return null;
  }

  if (
    includesAny(value, [
      "grey hair",
      "gray hair",
      "white hair",
      "safed baal",
      "safed bal",
      "palitya",
      "hair fall",
      "hair loss",
      "scalp",
      "dandruff",
    ])
  ) {
    return "hair-scalp";
  }

  if (
    includesAny(value, [
      "stress",
      "anxiety",
      "anxious",
      "tension",
      "overthink",
      "sad",
      "low mood",
      "mental",
      "meditation",
      "focus",
      "attention",
    ])
  ) {
    return "mind";
  }

  if (
    includesAny(value, [
      "acidity",
      "gas",
      "stomach",
      "digestion",
      "constipation",
      "food",
      "diet",
      "weight",
      "meal",
      "appetite",
    ])
  ) {
    return "food-digestion";
  }

  if (includesAny(value, ["sleep", "insomnia", "rest", "tired", "fatigue", "night wake"])) {
    return "sleep-rest";
  }

  if (
    includesAny(value, [
      "wellbeing",
      "wellness",
      "routine",
      "lifestyle",
      "energy",
      "exercise",
      "headache",
      "skin",
      "pain",
    ])
  ) {
    return "daily-rhythm";
  }

  return null;
}

/** A compact, source-aware card for the conversational surfaces. */
export function compactIndianWisdomForConcern(text: string): CompactIndianWisdom | null {
  const topicKey = indianWisdomTopicForConcern(text);
  if (!topicKey) return null;

  if (topicKey === "hair-scalp") {
    return {
      topicKey,
      title: "Indian Wisdom · hair and scalp",
      summary:
        "Ayurvedic texts discuss premature greying as palitya, considering ageing, constitution and daily habits. They do not establish reliable reversal.",
      action:
        "Track onset, family history, stress and diet; consider asking a doctor about B12, iron and thyroid.",
      citations: [
        {
          label: "Charaka Samhita · CCRAS/NIIMH e-Samhita",
          url: "https://niimh.nic.in/ebooks/ecaraka/index.php",
        },
      ],
      caution: "Check oils, herbs or supplements with a qualified practitioner first.",
    };
  }

  if (topicKey === "mind") {
    return {
      topicKey,
      title: "Indian Wisdom · steadiness of mind",
      summary:
        "The Bhagavad Gita and Yoga Sutras describe steady practice and gently returning attention, without demanding that emotions disappear.",
      action: "Try one minute of natural breathing; stop if it makes you more distressed.",
      citations: [
        {
          label: "Bhagavad Gita · IIT Kanpur Gita Supersite",
          url: "https://www.gitasupersite.iitk.ac.in/srimad",
        },
        {
          label: "Patanjali Yoga Sutras · IIT Kanpur",
          url: "https://www.gitasupersite.iitk.ac.in/yogasutra_content",
        },
      ],
      caution: "Reflection is not crisis or mental-health treatment.",
    };
  }

  if (topicKey === "food-digestion") {
    return {
      topicKey,
      title: "Indian Wisdom · food and digestion",
      summary:
        "Charaka Samhita gives importance to meal context, regularity and individual suitability rather than a single diet for everyone.",
      action: "Notice meal timing, pace and comfort for one week without changing a prescribed diet.",
      citations: [
        {
          label: "Charaka Samhita · CCRAS/NIIMH e-Samhita",
          url: "https://niimh.nic.in/ebooks/ecaraka/index.php",
        },
      ],
      caution: "Check fasting, detox, herbs or supplements with a qualified practitioner first.",
    };
  }

  if (topicKey === "sleep-rest") {
    return {
      topicKey,
      title: "Indian Wisdom · rest and rhythm",
      summary:
        "Yoga and Ayurvedic traditions value a steady rhythm and an unforced, supported body before attention practice.",
      action: "Keep one regular sleep cue tonight and try three natural, unforced breaths.",
      citations: [
        {
          label: "Patanjali Yoga Sutras · IIT Kanpur",
          url: "https://www.gitasupersite.iitk.ac.in/yogasutra_content",
        },
        {
          label: "Charaka Samhita · CCRAS/NIIMH e-Samhita",
          url: "https://niimh.nic.in/ebooks/ecaraka/index.php",
        },
      ],
      caution: "Persistent sleep problems deserve medical review.",
    };
  }

  return {
    topicKey,
    title: "Indian Wisdom · daily rhythm",
    summary:
      "Charaka Samhita and Yoga traditions place value on observing patterns and building gentle, repeatable routines.",
    action: "Notice one link between timing, sleep, food, stress and how you feel today.",
    citations: [
      {
        label: "Charaka Samhita · CCRAS/NIIMH e-Samhita",
        url: "https://niimh.nic.in/ebooks/ecaraka/index.php",
      },
      {
        label: "Patanjali Yoga Sutras · IIT Kanpur",
        url: "https://www.gitasupersite.iitk.ac.in/yogasutra_content",
      },
    ],
    caution: "Traditional perspective; check treatment changes with a qualified practitioner.",
  };
}

export function indianWisdomInsightForConcern(text: string): IndianWisdomInsight {
  const value = text.toLowerCase();

  if (
    includesAny(value, [
      "grey hair",
      "gray hair",
      "white hair",
      "safed baal",
      "safed bal",
      "palitya",
      "hair fall",
      "scalp",
      "dandruff",
    ])
  ) {
    return {
      title: "Indian Wisdom perspective: hair and scalp",
      classicalLens:
        "Ayurvedic literature discusses hair/scalp concerns through ideas like palitya (premature greying), khalitya (hair fall), daily routine, digestion, stress and constitution. This is a classical lens, not proof that grey hair can be reversed.",
      supportIdeas: [
        "Track sleep, stress, diet pattern, scalp symptoms and family history for 2-4 weeks.",
        "Consider modern checks with a doctor if greying is sudden or early: thyroid, B12/iron status, autoimmune history and skin/scalp disease.",
        "Discuss Ayurvedic options only with a qualified Ayurvedic practitioner, especially oils, herbs, rasayana or supplements.",
      ],
      askPractitioner: [
        "Is this ordinary ageing, premature greying, scalp disease, nutritional deficiency or stress-linked?",
        "Which classical category are you applying, and what signs support it?",
        "Could any suggested herb/oil/supplement interact with my medicines or allergies?",
      ],
      citations: [
        { label: "Charaka Samhita, CCRAS/NIIMH e-Samhita", url: "https://niimh.nic.in/ebooks/ecaraka/index.php" },
        { label: "Yoga Sutra source collection, IIT Kanpur Gita Supersite", url: "https://www.gitasupersite.iitk.ac.in/yogasutra_content" },
      ],
      caution:
        "Do not start herbal medicines, medicated oils, detox, rasayana or supplements from the app. Use this as a discussion note for a dermatologist or qualified Ayurvedic practitioner.",
    };
  }

  if (
    includesAny(value, [
      "stress",
      "anxiety",
      "tension",
      "overthink",
      "sad",
      "low mood",
      "mind",
      "mental",
      "meditation",
    ])
  ) {
    return {
      title: "Indian Wisdom perspective: steadiness of mind",
      classicalLens:
        "The Bhagavad Gita and Patanjali Yoga Sutras are often used as reflective texts for steadiness, repeated practice and returning attention gently. This supports reflection; it is not therapy or crisis care.",
      supportIdeas: [
        "Try one minute of natural breathing or grounding; stop if it increases distress.",
        "Note sleep, appetite, energy and triggers so a psychologist or doctor can understand the pattern.",
        "Use Gita reflections as journaling prompts, not as pressure to suppress emotion.",
      ],
      askPractitioner: [
        "Would meditation be suitable for me right now, or should I start with grounding/support first?",
        "Which signs mean I should seek professional mental-health support quickly?",
        "How do I practice without forcing breath or triggering distress?",
      ],
      citations: [
        { label: "Bhagavad Gita, IIT Kanpur Gita Supersite", url: "https://www.gitasupersite.iitk.ac.in/srimad" },
        { label: "Patanjali Yoga Sutras, IIT Kanpur Gita Supersite", url: "https://www.gitasupersite.iitk.ac.in/yogasutra_content" },
        { label: "NCCIH meditation safety overview", url: "https://www.nccih.nih.gov/health/meditation-and-mindfulness-effectiveness-and-safety" },
      ],
      caution:
        "If there is self-harm thought, feeling unsafe, severe panic or inability to cope, use emergency/crisis help first. Do not rely on meditation alone.",
    };
  }

  if (
    includesAny(value, [
      "acidity",
      "gas",
      "stomach",
      "digestion",
      "constipation",
      "food",
      "diet",
      "weight",
    ])
  ) {
    return {
      title: "Indian Wisdom perspective: food, rhythm and digestion",
      classicalLens:
        "Charaka Samhita gives importance to food context, routine, suitability and individual constitution. The app should treat this as reflective lifestyle education, not a therapeutic diet.",
      supportIdeas: [
        "Track meal timing, heaviness, sleep and symptoms for one week.",
        "Prefer steady, simple food routines while keeping any doctor-given diet unchanged.",
        "Discuss fasting, detox, herbs or supplements with a practitioner before trying them.",
      ],
      askPractitioner: [
        "What pattern do you see from my food/symptom diary?",
        "Is any suggested dietary change safe with my labs, medicines and medical conditions?",
        "What signs mean this needs a gastroenterologist or physician instead of lifestyle-only support?",
      ],
      citations: [
        { label: "Charaka Samhita, CCRAS/NIIMH e-Samhita", url: "https://niimh.nic.in/ebooks/ecaraka/index.php" },
      ],
      caution:
        "Do not change medicines, medical diets, fasting plans or diabetes/BP routines based on this section.",
    };
  }

  return {
    title: "Indian Wisdom perspective: daily rhythm and self-observation",
    classicalLens:
      "Charaka Samhita, Patanjali Yoga Sutras, the Bhagavad Gita and Himalayan meditation teaching all contain ideas that can support self-observation, routine and steadiness. They do not replace diagnosis or treatment.",
    supportIdeas: [
      "Notice the pattern: timing, triggers, sleep, food, stress and what has changed recently.",
      "Choose one gentle support habit: regular sleep time, a short walk, one minute of breath awareness or a calmer meal routine.",
      "Use herbs, supplements, detox or naturopathy only after checking suitability with a qualified practitioner.",
    ],
    askPractitioner: [
      "Which signs suggest this is lifestyle-linked, and which signs need medical review?",
      "What is safe for my age, medicines, allergies and existing conditions?",
      "Which source or tradition are you relying on for this advice?",
    ],
    citations: [
      { label: "Charaka Samhita, CCRAS/NIIMH e-Samhita", url: "https://niimh.nic.in/ebooks/ecaraka/index.php" },
      { label: "Bhagavad Gita, IIT Kanpur Gita Supersite", url: "https://www.gitasupersite.iitk.ac.in/srimad" },
      { label: "Patanjali Yoga Sutras, IIT Kanpur Gita Supersite", url: "https://www.gitasupersite.iitk.ac.in/yogasutra_content" },
    ],
    caution:
      "This section is educational support. It should not delay medical care or replace a registered doctor or qualified Ayurvedic practitioner.",
  };
}

export function formatIndianWisdomForChat(text: string) {
  const insight = compactIndianWisdomForConcern(text);
  if (!insight) return "";
  return `${insight.title}\n${insight.summary}\nTry: ${insight.action}\n${insight.caution}`;
}
