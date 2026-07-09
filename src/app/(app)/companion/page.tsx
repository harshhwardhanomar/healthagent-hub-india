"use client";

// Health Companion intake (Sunday investor POC) — chat-style empathetic intake
// → Extracted Health Context card → Send to Council → doctor-TYPE suggestion.
// Deterministic, no LLM. Emergency gate runs on EVERY user message before
// anything else; when it fires, normal flow stops and the banner speaks alone.
// Companion bubbles are stored as script keys, so switching language mid-chat
// re-renders the whole conversation in the selected language (demo-friendly).

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import EmergencyBanner from "@/components/EmergencyBanner";
import { detectEmergency, isMentalHealthEmergency } from "@/lib/emergency";
import { useI18n, LANGUAGES, Language } from "@/lib/i18n";
import {
  CompanionCouncilResult,
  DEMO_STORIES,
  ExtractedHealthContext,
  SPECIALIST_GUIDES,
  SpecialistGuide,
  SpecialistGuideId,
  companionText,
  detectSpecialistGuide,
  extractHealthContext,
  getSpecialistGuide,
  relatedQuestionKey,
  sendToCouncil,
  specialistGuideToCouncilResult,
} from "@/lib/companionIntake";

type Msg =
  | { role: "user"; text: string }
  | { role: "companion"; key: string }
  | { role: "companion"; text: string };

type IntakeCategory =
  | "symptom"
  | "medicine"
  | "allergy"
  | "lifestyle"
  | "vitals"
  | "photo"
  | "council";

type StructuredDraft = {
  category: IntakeCategory;
  originalText: string;
  saved?: boolean;
  fields: {
    description?: string;
    body_area?: string;
    severity?: string;
    duration_text?: string;
    triggers?: string;
    notes?: string;
    allergen?: string;
    allergy_category?: string;
    reaction?: string;
    allergy_severity?: string;
    medicine_name?: string;
    dose?: string;
    frequency?: string;
    purpose?: string;
    sleep_hours?: string;
    water_glasses?: string;
    exercise_minutes?: string;
    stress_level?: string;
    food?: string;
    systolic_bp?: string;
    diastolic_bp?: string;
    pulse?: string;
    temperature_c?: string;
    spo2?: string;
    blood_sugar_mgdl?: string;
    sugar_context?: string;
    council_question?: string;
  };
};

const TOTAL_USER_TURNS = 5; // main concern + 4 answers
const AI_COUNCIL_CONSENT_BLOCKED_COPY =
  "To use Health Companion / AI Council, please turn on AI Council consent in Settings.";
const INTAKE_CONFIRM_COPY = "I prepared this entry. Please confirm before saving.";
const INTAKE_CATEGORY_LABELS: Record<IntakeCategory, string> = {
  symptom: "Symptoms",
  medicine: "Medicine",
  allergy: "Allergy",
  lifestyle: "Lifestyle",
  vitals: "Lab/Vitals",
  photo: "Photos/Prescription",
  council: "Ask Council",
};
const INTAKE_QUESTIONS: Record<IntakeCategory, string[]> = {
  symptom: [
    "When did this start?",
    "Where in the body is it happening?",
    "How severe is it from 1 to 10?",
    "Anything that triggers or improves it?",
  ],
  medicine: [
    "What exact medicine name is written or being taken?",
    "What dosage is written by the doctor or entered by you?",
    "How often is it being taken?",
    "Any notes from the prescription or visit?",
  ],
  allergy: [
    "What are they allergic to?",
    "Is it food, medicine, environment, or something else?",
    "What reaction happened?",
    "Was it mild, moderate, or severe?",
  ],
  lifestyle: [
    "How was sleep?",
    "Any smoking, alcohol, food, exercise, water, mood, or stress notes?",
    "What date should this note be saved for?",
  ],
  vitals: [
    "What value did you measure, such as BP, sugar, temperature, pulse, SpO2, or weight?",
    "When was it measured?",
    "For sugar, was it fasting, after meal, or random?",
  ],
  photo: [
    "Is this a symptom photo or prescription photo?",
    "Use the Photos or Medicines upload flow so the image stays private and user-confirmed.",
  ],
  council: [
    "What question should the AI Council help prepare?",
    "Which family member is this about?",
    "Any symptoms, medicines, reports, or history the Council should consider?",
  ],
};

function calcAgeYears(dob: string | null): number | null {
  if (!dob) return null;
  return Math.floor(
    (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000)
  );
}

function detectIntakeCategory(text: string): IntakeCategory {
  const t = text.toLowerCase();
  if (/(council|ask ai|ask council|doctor type|which doctor|summary)/i.test(t)) return "council";
  if (/(photo|picture|image|prescription|upload|camera)/i.test(t)) return "photo";
  if (/(allerg|penicillin|peanut|sulfa|rash after|reaction to)/i.test(t)) return "allergy";
  if (/(taking|tablet|capsule|syrup|medicine|medication|metformin|amlodipine|pantoprazole|paracetamol|cetirizine)/i.test(t)) return "medicine";
  if (/(bp|blood pressure|sugar|glucose|spo2|oxygen|pulse|temperature|fever reading|weight|hb|hba1c|cholesterol|report|lab)/i.test(t)) return "vitals";
  if (/(sleep|slept|smok|alcohol|water|exercise|stress|mood|food|diet|bowel|period|cycle)/i.test(t)) return "lifestyle";
  return "symptom";
}

function numberMatch(text: string, pattern: RegExp) {
  const match = text.match(pattern);
  return match?.[1] ?? "";
}

function buildStructuredDraft(text: string, category = detectIntakeCategory(text)): StructuredDraft {
  const t = text.toLowerCase();
  const bp = text.match(/(?:bp|blood pressure)?\s*(\d{2,3})\s*\/\s*(\d{2,3})/i);
  const knownMedicine = text.match(/\b(metformin|amlodipine|pantoprazole|paracetamol|cetirizine)\b/i)?.[1];
  const allergy = text.match(/allergic to ([a-zA-Z0-9 -]+)/i)?.[1];
  const fields: StructuredDraft["fields"] = { notes: text };

  if (category === "symptom") {
    fields.description = text;
    fields.severity = numberMatch(text, /(\d{1,2})\s*\/\s*10/);
    fields.duration_text = text.match(/(?:for|since)\s+([a-zA-Z0-9 ]+)/i)?.[1] ?? "";
  }
  if (category === "allergy") {
    fields.allergen = allergy?.trim() || text.replace(/i am allergic to|allergic to/gi, "").trim();
    fields.allergy_category = t.includes("penicillin") || t.includes("sulfa") ? "medicine" : "other";
    fields.reaction = t.includes("rash") ? "rash" : "";
    fields.allergy_severity = "mild";
  }
  if (category === "medicine") {
    fields.medicine_name = knownMedicine ? knownMedicine[0].toUpperCase() + knownMedicine.slice(1) : "";
    fields.dose = text.match(/\b(\d+(?:\.\d+)?\s*(?:mg|ml|mcg|g|puffs?))\b/i)?.[1] ?? "";
    fields.frequency = text.match(/\b(once|twice|thrice|daily|morning|night|after food|before food|as needed)[a-zA-Z ]*/i)?.[0] ?? "";
  }
  if (category === "lifestyle") {
    fields.sleep_hours = numberMatch(text, /(\d+(?:\.\d+)?)\s*(?:h|hr|hour)/i);
    fields.stress_level = numberMatch(text, /stress\s*(?:level)?\s*(\d)/i);
    fields.food = text;
  }
  if (category === "vitals") {
    fields.systolic_bp = bp?.[1] ?? "";
    fields.diastolic_bp = bp?.[2] ?? "";
    fields.blood_sugar_mgdl = numberMatch(text, /(?:sugar|glucose)\D*(\d{2,3})/i);
    fields.temperature_c = numberMatch(text, /(?:temp|temperature)\D*(\d{2}(?:\.\d)?)/i);
    fields.pulse = numberMatch(text, /pulse\D*(\d{2,3})/i);
    fields.spo2 = numberMatch(text, /(?:spo2|oxygen)\D*(\d{2,3})/i);
    fields.sugar_context = t.includes("after") || t.includes("post") ? "post_meal" : t.includes("random") ? "random" : "fasting";
  }
  if (category === "council") fields.council_question = text;
  if (category === "photo") fields.notes = text;

  return { category, originalText: text, fields };
}

function canSaveDraft(draft: StructuredDraft | null) {
  if (!draft) return false;
  const f = draft.fields;
  if (draft.category === "symptom") return Boolean(f.description?.trim());
  if (draft.category === "allergy") return Boolean(f.allergen?.trim());
  if (draft.category === "medicine") return Boolean(f.medicine_name?.trim());
  if (draft.category === "lifestyle") {
    return Boolean(f.sleep_hours || f.water_glasses || f.exercise_minutes || f.stress_level || f.food || f.notes);
  }
  if (draft.category === "vitals") {
    return Boolean(f.systolic_bp || f.diastolic_bp || f.pulse || f.temperature_c || f.spo2 || f.blood_sugar_mgdl);
  }
  if (draft.category === "council") return Boolean(f.council_question?.trim());
  return false;
}

const URGENCY_STYLE: Record<string, string> = {
  routine: "bg-sand-100 text-slate-600",
  soon: "bg-amber-100 text-amber-800",
  urgent: "bg-orange-100 text-orange-800",
  emergency: "bg-red-100 text-red-700",
};

export default function CompanionPage() {
  const { activeMember } = useMember();
  const { lang, setLang } = useI18n();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<"chat" | "review" | "council" | "emergency">("chat");
  const [emVariant, setEmVariant] = useState<"general" | "mental_health">("general");
  const [relKey, setRelKey] = useState("q_related_generic");
  const [ctx, setCtx] = useState<ExtractedHealthContext | null>(null);
  const [result, setResult] = useState<CompanionCouncilResult | null>(null);
  const [storyId, setStoryId] = useState<string | null>(null);
  const [consented, setConsented] = useState<boolean | null>(null);
  const [selectedGuide, setSelectedGuide] = useState<SpecialistGuide | null>(null);
  const [guideNotes, setGuideNotes] = useState("");
  const [draft, setDraft] = useState<StructuredDraft | null>(null);
  const [draftBusy, setDraftBusy] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const userTurns = msgs.filter((m) => m.role === "user") as { role: "user"; text: string }[];
  const allUserText = userTurns.map((m) => m.text).join(" \n ");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, phase]);

  // Same consent gate as the AI Council page.
  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("consents")
        .select("granted")
        .eq("user_id", user.id)
        .eq("consent_type", "ai_council")
        .maybeSingle();
      setConsented(data?.granted === true);
    })();
  }, []);

  function restart() {
    setMsgs([]);
    setInput("");
    setPhase("chat");
    setCtx(null);
    setResult(null);
    setStoryId(null);
    setRelKey("q_related_generic");
    setSelectedGuide(null);
    setGuideNotes("");
    setDraft(null);
    setDraftMessage("");
  }

  function startStory(id: string) {
    restart();
    setStoryId(id);
    const story = DEMO_STORIES.find((s) => s.id === id);
    if (story) setInput(story.turns[0] ?? "");
  }

  function selectGuide(id: SpecialistGuideId) {
    setSelectedGuide(getSpecialistGuide(id));
    setResult(null);
    if (phase === "review" || phase === "council") setPhase("chat");
  }

  function chooseIntakeCategory(category: IntakeCategory) {
    const sourceText = draft?.originalText || input.trim() || allUserText || "";
    setDraft(buildStructuredDraft(sourceText, category));
    setDraftMessage("");
  }

  function updateDraftField(key: keyof StructuredDraft["fields"], value: string) {
    setDraft((current) =>
      current ? { ...current, fields: { ...current.fields, [key]: value }, saved: false } : current
    );
  }

  async function saveDraftToRecord() {
    if (!activeMember || !draft || !canSaveDraft(draft) || draft.category === "photo" || draft.category === "council") return;
    const scanText = `${draft.originalText} ${Object.values(draft.fields).join(" ")}`;
    if (detectEmergency(scanText)) {
      setEmVariant(isMentalHealthEmergency(scanText) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }

    setDraftBusy(true);
    const supabase = createClient();
    const f = draft.fields;

    if (draft.category === "symptom") {
      await supabase.from("symptoms").insert({
        family_member_id: activeMember.id,
        description: f.description?.trim() || draft.originalText,
        body_area: f.body_area?.trim() || null,
        severity: f.severity ? +f.severity : null,
        duration_text: f.duration_text?.trim() || null,
        triggers: f.triggers?.trim() || null,
        notes: f.notes?.trim() || null,
        is_emergency_flagged: false,
      });
    }

    if (draft.category === "allergy") {
      await supabase.from("allergies").insert({
        family_member_id: activeMember.id,
        allergen: f.allergen?.trim() || draft.originalText,
        category: f.allergy_category || "other",
        reaction: f.reaction?.trim() || null,
        severity: f.allergy_severity || "mild",
      });
    }

    if (draft.category === "medicine") {
      await supabase.from("medications").insert({
        family_member_id: activeMember.id,
        name: f.medicine_name?.trim() || draft.originalText,
        dose: f.dose?.trim() || null,
        frequency: f.frequency?.trim() || null,
        purpose: f.purpose?.trim() || null,
        notes: f.notes?.trim() || null,
      });
    }

    if (draft.category === "lifestyle") {
      const extras = [
        f.food && `food: ${f.food}`,
        f.notes && `notes: ${f.notes}`,
      ].filter(Boolean).join(" · ");
      await supabase.from("lifestyle_logs").insert({
        family_member_id: activeMember.id,
        sleep_hours: f.sleep_hours ? +f.sleep_hours : null,
        water_glasses: f.water_glasses ? +f.water_glasses : null,
        exercise_minutes: f.exercise_minutes ? +f.exercise_minutes : null,
        stress_level: f.stress_level ? +f.stress_level : null,
        diet_notes: extras || null,
      });
    }

    if (draft.category === "vitals") {
      await supabase.from("vitals").insert({
        family_member_id: activeMember.id,
        systolic_bp: f.systolic_bp ? +f.systolic_bp : null,
        diastolic_bp: f.diastolic_bp ? +f.diastolic_bp : null,
        pulse: f.pulse ? +f.pulse : null,
        temperature_c: f.temperature_c ? +f.temperature_c : null,
        spo2: f.spo2 ? +f.spo2 : null,
        blood_sugar_mgdl: f.blood_sugar_mgdl ? +f.blood_sugar_mgdl : null,
        sugar_context: f.blood_sugar_mgdl ? f.sugar_context || "fasting" : null,
      });
    }

    setDraft({ ...draft, saved: true });
    setDraftMessage(`Saved to ${INTAKE_CATEGORY_LABELS[draft.category]}.`);
    setDraftBusy(false);
  }

  function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || phase !== "chat" || consented !== true) return;

    // ── Emergency gate: ALWAYS first, on every message. Fires → full stop. ──
    if (detectEmergency(text)) {
      setMsgs((m) => [...m, { role: "user", text }]);
      setEmVariant(isMentalHealthEmergency(text) ? "mental_health" : "general");
      setPhase("emergency");
      setInput("");
      return;
    }

    const detectedGuide = detectSpecialistGuide(text);
    if (detectedGuide) {
      setSelectedGuide(detectedGuide);
      setResult(null);
    }

    const detectedCategory = detectIntakeCategory(text);
    setDraft(buildStructuredDraft(text, detectedCategory));
    setDraftMessage("");

    const turnNo = userTurns.length + 1; // this message's user-turn number
    const next: Msg[] = [...msgs, { role: "user", text }];

    if (turnNo === 1) {
      next.push(
        { role: "companion", key: "ack" },
        {
          role: "companion",
          text: `This looks like ${INTAKE_CATEGORY_LABELS[detectedCategory]}. I can prepare a structured draft. Useful details: ${INTAKE_QUESTIONS[detectedCategory].join(" ")}`,
        },
        { role: "companion", key: "q_duration" }
      );
    } else if (turnNo === 2) {
      next.push({ role: "companion", key: "q_severity" });
    } else if (turnNo === 3) {
      const k = relatedQuestionKey(`${allUserText} ${text}`);
      setRelKey(k);
      next.push({ role: "companion", key: k });
    } else if (turnNo === 4) {
      next.push({ role: "companion", key: "q_history" });
    } else if (turnNo >= TOTAL_USER_TURNS) {
      next.push({ role: "companion", key: "close" });
      const turns = [...userTurns.map((m) => m.text), text];
      setCtx(extractHealthContext(turns, relKey));
      setPhase("review");
    }

    setMsgs(next);
    // Demo story: pre-fill the next scripted answer so the presenter just sends.
    const story = storyId ? DEMO_STORIES.find((s) => s.id === storyId) : null;
    setInput(story?.turns[turnNo] ?? "");
  }

  function handleGuideNotes() {
    if (!selectedGuide || consented !== true) return;
    const combinedNotes = [allUserText, guideNotes.trim()].filter(Boolean).join("\n");
    if (detectEmergency(combinedNotes)) {
      setEmVariant(isMentalHealthEmergency(combinedNotes) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }
    const extracted = extractHealthContext(
      [...userTurns.map((m) => m.text), guideNotes.trim()].filter(Boolean),
      relatedQuestionKey(combinedNotes)
    );
    const r = specialistGuideToCouncilResult(
      selectedGuide,
      combinedNotes,
      calcAgeYears(activeMember?.date_of_birth ?? null)
    );
    if (r.status === "stopped_emergency") {
      setEmVariant(isMentalHealthEmergency(combinedNotes) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }
    setCtx(extracted);
    setResult(r);
    setPhase("council");
  }

  function prepareSpecialistDraft(category: "symptom" | "lifestyle") {
    if (!selectedGuide) return;
    const notes = [allUserText, guideNotes.trim()].filter(Boolean).join("\n").trim();
    if (detectEmergency(notes)) {
      setEmVariant(isMentalHealthEmergency(notes) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }
    const base = buildStructuredDraft(notes || selectedGuide.label, category);
    setDraft({
      ...base,
      fields: {
        ...base.fields,
        description: category === "symptom" ? notes || selectedGuide.label : base.fields.description,
        food: category === "lifestyle" ? notes || selectedGuide.label : base.fields.food,
        notes: `${selectedGuide.label}: ${notes || "No extra notes added yet."}`,
      },
    });
    setDraftMessage("Specialist guide notes prepared as an editable draft. Please confirm before saving.");
  }

  function handleSendToCouncil() {
    if (!ctx || consented !== true) return;
    const r = sendToCouncil(ctx, allUserText, calcAgeYears(activeMember?.date_of_birth ?? null));
    if (r.status === "stopped_emergency") {
      setEmVariant(isMentalHealthEmergency(allUserText) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }
    setResult(r);
    setPhase("council");
  }

  function sendDraftToCouncil() {
    if (!draft || draft.category !== "council" || consented !== true) return;
    const question = draft.fields.council_question?.trim() || draft.originalText;
    if (detectEmergency(question)) {
      setEmVariant(isMentalHealthEmergency(question) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }
    const extracted = extractHealthContext([question], relatedQuestionKey(question));
    const r = sendToCouncil(extracted, question, calcAgeYears(activeMember?.date_of_birth ?? null));
    if (r.status === "stopped_emergency") {
      setEmVariant(isMentalHealthEmergency(question) ? "mental_health" : "general");
      setPhase("emergency");
      return;
    }
    setCtx(extracted);
    setResult(r);
    setPhase("council");
  }

  const dash = <span className="text-slate-400">— not mentioned</span>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Health Companion"
        section="companion"
        subtitle={`An empathetic intake conversation${activeMember ? ` for ${activeMember.full_name}` : ""} — it organises what you share and points to the right doctor TYPE. It never diagnoses or prescribes.`}
      />

      {consented !== true && (
        <div className="card border-amber-200/80 bg-amber-50/90 text-sm font-medium leading-6 text-amber-900">
          {AI_COUNCIL_CONSENT_BLOCKED_COPY}
        </div>
      )}

      {/* Language selector — English · हिन्दी · Hinglish */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Language:</span>
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            onClick={() => setLang(l.code as Language)}
            className={`rounded-full px-3 py-1 text-xs font-medium border ${
              lang === l.code
                ? "bg-calm-600 text-white border-calm-600"
                : "bg-white text-slate-600 border-sand-200 hover:bg-sand-50"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Demo seed stories */}
      {msgs.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {DEMO_STORIES.map((s) => (
            <button
              key={s.id}
              onClick={() => startStory(s.id)}
              className="rounded-xl border border-sand-200 bg-white px-3 py-1.5 text-xs text-slate-600 hover:bg-sand-50"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Call a specialist guide:</span>
        {SPECIALIST_GUIDES.map((guide) => (
          <button
            key={guide.id}
            type="button"
            onClick={() => selectGuide(guide.id)}
            disabled={consented !== true || phase === "emergency"}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
              selectedGuide?.id === guide.id
                ? "border-calm-600 bg-calm-600 text-white"
                : "border-sand-200 bg-white text-slate-600 hover:bg-sand-50"
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {guide.doctorType}
          </button>
        ))}
      </div>

      {/* Chat */}
      <div className="card space-y-4">
        {/* Greeting — rendered live so language switches apply retroactively */}
        <div className="flex">
          <div className="max-w-lg rounded-3xl rounded-bl-md border border-sand-200/70 bg-white/80 px-4 py-3 text-sm leading-6 text-slate-700 shadow-sm">
            {companionText("greet", lang)}
          </div>
        </div>

        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-lg rounded-3xl rounded-br-md bg-calm-700 px-4 py-3 text-sm leading-6 text-white shadow-[0_12px_28px_rgba(47,93,124,0.18)]">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={i} className="flex">
              <div className="max-w-lg rounded-3xl rounded-bl-md border border-sand-200/70 bg-white/80 px-4 py-3 text-sm leading-6 text-slate-700 shadow-sm">
                {"text" in m ? m.text : companionText(m.key, lang)}
              </div>
            </div>
          )
        )}

        {phase === "emergency" && <EmergencyBanner variant={emVariant} />}
        {phase === "emergency" && (
          <p className="text-xs text-slate-500">
            The companion conversation has been paused — this needs real-world help
            first. No recommendation will be shown.
          </p>
        )}

        {selectedGuide && phase !== "emergency" && (
          <div className="space-y-3 rounded-3xl border border-calm-100 bg-gradient-to-br from-white/90 to-calm-50/70 p-4 text-sm leading-6 text-slate-700 shadow-sm">
            <div>
              <div className="text-xs font-semibold uppercase text-calm-700">
                {selectedGuide.label}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Mock specialist guide only, not a doctor consultation. It helps prepare notes for a doctor-type recommendation.
              </p>
            </div>
            <ol className="list-decimal space-y-1 pl-5">
              {selectedGuide.questions.slice(0, 5).map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
            <div className="space-y-2">
              <label htmlFor="guide-notes" className="block text-xs font-semibold text-slate-600">
                Notes from these questions
              </label>
              <textarea
                id="guide-notes"
                className="input min-h-[96px] w-full"
                value={guideNotes}
                onChange={(e) => setGuideNotes(e.target.value)}
                placeholder="Add what you want the guide to remember for this session..."
                disabled={consented !== true}
              />
              <button
                type="button"
                className="btn-primary"
                onClick={handleGuideNotes}
                disabled={consented !== true || !selectedGuide}
              >
                Send to Council
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => prepareSpecialistDraft("symptom")}
                  disabled={consented !== true || !selectedGuide}
                >
                  Save as symptom note
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => prepareSpecialistDraft("lifestyle")}
                  disabled={consented !== true || !selectedGuide}
                >
                  Save as lifestyle note
                </button>
              </div>
              <p className="text-xs text-slate-500">
                Doctor type only. Save buttons prepare editable drafts; nothing is saved until you confirm below.
              </p>
            </div>
          </div>
        )}

        {phase === "chat" && (
          <form onSubmit={send} className="flex gap-2 pt-2">
            <input
              className="input flex-1"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === "hi"
                  ? "यहाँ लिखिए…"
                  : lang === "hinglish"
                    ? "Yahan likhiye…"
                    : "Type here…"
              }
              aria-label="Message to Health Companion"
              disabled={consented !== true}
            />
            <button className="btn-primary" disabled={consented !== true || !input.trim()}>
              ➤
            </button>
          </form>
        )}
        <div ref={endRef} />
      </div>

      {draft && phase !== "emergency" && (
        <div className="card max-w-3xl space-y-4 border-calm-100 bg-gradient-to-br from-white/90 to-calm-50/70">
          <div>
            <p className="text-xs font-semibold uppercase text-calm-700">Structured intake draft</p>
            <h2 className="mt-1 font-semibold text-slate-900">{INTAKE_CONFIRM_COPY}</h2>
            <p className="mt-1 text-xs text-slate-500">
              Health Companion organizes information only. It does not diagnose, prescribe, or suggest medicine doses.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(INTAKE_CATEGORY_LABELS) as IntakeCategory[]).map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => chooseIntakeCategory(category)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                  draft.category === category
                    ? "border-calm-600 bg-calm-600 text-white"
                    : "border-sand-200 bg-white text-slate-600 hover:bg-sand-50"
                }`}
              >
                {INTAKE_CATEGORY_LABELS[category]}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-sand-200/80 bg-white/80 p-3 text-sm leading-6 text-slate-700 shadow-sm">
            <div className="font-medium text-slate-900">Follow-up questions to answer if you can:</div>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {INTAKE_QUESTIONS[draft.category].map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </div>

          {draft.category === "symptom" && (
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="label">Symptom *</label>
                <input className="input" value={draft.fields.description ?? ""} onChange={(e) => updateDraftField("description", e.target.value)} />
              </div>
              <div>
                <label className="label">Body area</label>
                <input className="input" value={draft.fields.body_area ?? ""} onChange={(e) => updateDraftField("body_area", e.target.value)} />
              </div>
              <div>
                <label className="label">Severity 1-10</label>
                <input className="input" type="number" min="1" max="10" value={draft.fields.severity ?? ""} onChange={(e) => updateDraftField("severity", e.target.value)} />
              </div>
              <div>
                <label className="label">Duration</label>
                <input className="input" value={draft.fields.duration_text ?? ""} onChange={(e) => updateDraftField("duration_text", e.target.value)} />
              </div>
              <div>
                <label className="label">Triggers</label>
                <input className="input" value={draft.fields.triggers ?? ""} onChange={(e) => updateDraftField("triggers", e.target.value)} />
              </div>
            </div>
          )}

          {draft.category === "allergy" && (
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="label">Allergen *</label>
                <input className="input" value={draft.fields.allergen ?? ""} onChange={(e) => updateDraftField("allergen", e.target.value)} />
              </div>
              <div>
                <label className="label">Type</label>
                <select className="input" value={draft.fields.allergy_category ?? "other"} onChange={(e) => updateDraftField("allergy_category", e.target.value)}>
                  <option value="food">Food</option>
                  <option value="medicine">Medicine</option>
                  <option value="environment">Environment</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="label">Reaction</label>
                <input className="input" value={draft.fields.reaction ?? ""} onChange={(e) => updateDraftField("reaction", e.target.value)} />
              </div>
              <div>
                <label className="label">Severity</label>
                <select className="input" value={draft.fields.allergy_severity ?? "mild"} onChange={(e) => updateDraftField("allergy_severity", e.target.value)}>
                  <option value="mild">Mild</option>
                  <option value="moderate">Moderate</option>
                  <option value="severe">Severe</option>
                </select>
              </div>
            </div>
          )}

          {draft.category === "medicine" && (
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="label">Medicine name *</label>
                <input className="input" value={draft.fields.medicine_name ?? ""} onChange={(e) => updateDraftField("medicine_name", e.target.value)} />
              </div>
              <div>
                <label className="label">User/prescription dosage</label>
                <input className="input" value={draft.fields.dose ?? ""} onChange={(e) => updateDraftField("dose", e.target.value)} />
              </div>
              <div>
                <label className="label">Frequency</label>
                <input className="input" value={draft.fields.frequency ?? ""} onChange={(e) => updateDraftField("frequency", e.target.value)} />
              </div>
              <div>
                <label className="label">Purpose written by user</label>
                <input className="input" value={draft.fields.purpose ?? ""} onChange={(e) => updateDraftField("purpose", e.target.value)} />
              </div>
              <p className="md:col-span-2 text-xs text-slate-500">
                For medicines, this records what the user or prescription says. The app does not recommend medicines or doses.
              </p>
            </div>
          )}

          {draft.category === "lifestyle" && (
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="label">Sleep hours</label>
                <input className="input" type="number" step="0.5" value={draft.fields.sleep_hours ?? ""} onChange={(e) => updateDraftField("sleep_hours", e.target.value)} />
              </div>
              <div>
                <label className="label">Stress level 1-5</label>
                <input className="input" type="number" min="1" max="5" value={draft.fields.stress_level ?? ""} onChange={(e) => updateDraftField("stress_level", e.target.value)} />
              </div>
              <div>
                <label className="label">Water glasses</label>
                <input className="input" type="number" value={draft.fields.water_glasses ?? ""} onChange={(e) => updateDraftField("water_glasses", e.target.value)} />
              </div>
              <div>
                <label className="label">Exercise minutes</label>
                <input className="input" type="number" value={draft.fields.exercise_minutes ?? ""} onChange={(e) => updateDraftField("exercise_minutes", e.target.value)} />
              </div>
              <div className="md:col-span-2">
                <label className="label">Food / mood / habit notes</label>
                <input className="input" value={draft.fields.food ?? ""} onChange={(e) => updateDraftField("food", e.target.value)} />
              </div>
            </div>
          )}

          {draft.category === "vitals" && (
            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <label className="label">BP systolic</label>
                <input className="input" type="number" value={draft.fields.systolic_bp ?? ""} onChange={(e) => updateDraftField("systolic_bp", e.target.value)} />
              </div>
              <div>
                <label className="label">BP diastolic</label>
                <input className="input" type="number" value={draft.fields.diastolic_bp ?? ""} onChange={(e) => updateDraftField("diastolic_bp", e.target.value)} />
              </div>
              <div>
                <label className="label">Pulse</label>
                <input className="input" type="number" value={draft.fields.pulse ?? ""} onChange={(e) => updateDraftField("pulse", e.target.value)} />
              </div>
              <div>
                <label className="label">Temperature C</label>
                <input className="input" type="number" step="0.1" value={draft.fields.temperature_c ?? ""} onChange={(e) => updateDraftField("temperature_c", e.target.value)} />
              </div>
              <div>
                <label className="label">SpO2</label>
                <input className="input" type="number" value={draft.fields.spo2 ?? ""} onChange={(e) => updateDraftField("spo2", e.target.value)} />
              </div>
              <div>
                <label className="label">Blood sugar</label>
                <input className="input" type="number" value={draft.fields.blood_sugar_mgdl ?? ""} onChange={(e) => updateDraftField("blood_sugar_mgdl", e.target.value)} />
              </div>
              <p className="md:col-span-3 text-xs text-slate-500">
                Lab report extraction is not included in this V1 draft. Simple home vitals can be saved after confirmation.
              </p>
            </div>
          )}

          {draft.category === "council" && (
            <div>
              <label className="label">Council question *</label>
              <textarea className="input min-h-[96px]" value={draft.fields.council_question ?? ""} onChange={(e) => updateDraftField("council_question", e.target.value)} />
            </div>
          )}

          {draft.category === "photo" && (
            <div className="rounded-2xl border border-sand-200/80 bg-white/80 p-3 text-sm leading-6 text-slate-700 shadow-sm">
              Photos and prescriptions use their own upload flows so privacy and confirmation stay clear. Open Photos for symptom images, or Medicines for prescription preview/manual entry.
            </div>
          )}

          <div>
            <label className="label">Notes</label>
            <textarea className="input min-h-[72px]" value={draft.fields.notes ?? ""} onChange={(e) => updateDraftField("notes", e.target.value)} />
          </div>

          {draftMessage && (
            <p className="rounded-2xl border border-calm-200/80 bg-white/90 px-3 py-2 text-sm font-medium text-calm-800 shadow-sm">
              {draftMessage}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {draft.category === "council" ? (
              <button type="button" className="btn-primary" onClick={sendDraftToCouncil} disabled={!canSaveDraft(draft) || consented !== true}>
                Send to AI Council
              </button>
            ) : draft.category !== "photo" ? (
              <button type="button" className="btn-primary" onClick={saveDraftToRecord} disabled={!canSaveDraft(draft) || draftBusy || draft.saved}>
                {draftBusy ? "Saving..." : "Save to record"}
              </button>
            ) : null}
            <button type="button" className="btn-secondary" onClick={() => setDraft(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Extracted Health Context */}
      {ctx && (phase === "review" || phase === "council") && (
        <div className="card space-y-3 border-calm-100 bg-gradient-to-br from-white/90 to-calm-50/70">
          <h2 className="font-semibold text-calm-800">📋 Extracted Health Context</h2>
          <dl className="grid md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Main concern</dt>
              <dd className="font-medium">{ctx.mainConcern || dash}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Duration</dt>
              <dd className="font-medium">{ctx.duration ?? dash}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Severity</dt>
              <dd className="font-medium">{ctx.severity ?? dash}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Related symptoms (as mentioned)</dt>
              <dd className="font-medium">
                {ctx.relatedSymptoms.length ? ctx.relatedSymptoms.join(", ") : dash}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Known conditions</dt>
              <dd className="font-medium">
                {ctx.knownConditions.length ? ctx.knownConditions.join(", ") : dash}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Medicines mentioned (names only)</dt>
              <dd className="font-medium">
                {ctx.medicinesMentioned.length ? ctx.medicinesMentioned.join(", ") : dash}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Reports / labs mentioned</dt>
              <dd className="font-medium">
                {ctx.reportsLabsMentioned.length ? ctx.reportsLabsMentioned.join(", ") : dash}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Red flags checked</dt>
              <dd className="text-xs text-slate-600">
                {ctx.redFlagsChecked.map((r, i) => (
                  <div key={i}>✓ {r}</div>
                ))}
              </dd>
            </div>
          </dl>

          {consented !== true && (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
              {AI_COUNCIL_CONSENT_BLOCKED_COPY}
            </p>
          )}

          {phase === "review" && (
            <button
              className="btn-primary"
              onClick={handleSendToCouncil}
              disabled={consented !== true}
            >
              Send to Council
            </button>
          )}
        </div>
      )}

      {/* Council result */}
      {result && phase === "council" && (
        <div className="card space-y-4 border-calm-100 bg-white/90">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-calm-800">🧭 Council suggestion</h2>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${URGENCY_STYLE[result.urgency] ?? URGENCY_STYLE.routine}`}
            >
              {result.urgency}
            </span>
          </div>

          <div>
            <div className="text-xs text-slate-500">Doctor type worth consulting</div>
            <div className="text-xl font-bold text-calm-800">{result.doctorType}</div>
            <div className="text-xs text-slate-500 mt-3">Why</div>
            <p className="text-sm text-slate-600 mt-1">{result.reason}</p>
            <p className="text-xs text-slate-500 mt-1">{result.urgencyNote}</p>
          </div>

          {result.relatedQuestions.length > 0 && (
            <div>
              <div className="text-sm font-semibold text-calm-800 mb-1.5">
                Related things worth noting (for your doctor, not for self-diagnosis)
              </div>
              <ul className="space-y-1.5">
                {result.relatedQuestions.map((q, i) => (
                  <li key={i} className="text-sm text-slate-600">
                    • {q.question}
                    <span className="block text-xs text-slate-400">{q.why}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <div className="text-sm font-semibold text-calm-800 mb-1.5">
              What to tell the doctor
            </div>
            <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
              {result.doctorPrep.filter((p) => !p.toLowerCase().startsWith("what to bring")).map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>

          {result.doctorPrep.some((p) => p.toLowerCase().startsWith("what to bring")) && (
            <div>
              <div className="text-sm font-semibold text-calm-800 mb-1.5">
                What to bring to visit
              </div>
              <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                {result.doctorPrep
                  .filter((p) => p.toLowerCase().startsWith("what to bring"))
                  .map((p, i) => (
                    <li key={i}>{p.replace(/^What to bring:\s*/i, "")}</li>
                  ))}
              </ul>
            </div>
          )}

          <p className="rounded-2xl border border-sand-200/80 bg-sand-50/80 px-3 py-2 text-xs font-medium leading-5 text-slate-600">
            ⚕️ {result.disclaimer}
          </p>
        </div>
      )}

      {(phase !== "chat" || msgs.length > 0) && (
        <button onClick={restart} className="btn-secondary">
          ↺ Start a new conversation
        </button>
      )}
    </div>
  );
}
