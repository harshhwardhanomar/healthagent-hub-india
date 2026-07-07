"use client";

// Multilingual foundation (missions M-021/M-022): en · hi · hinglish.
// Typed dictionary + context, English fallback, extensible union — adding a
// language later = one union entry + one JSON file. No i18n framework needed
// at this scale. Safety strings (emergency.*, consent.*) are founder-reviewed
// before shipping in any non-English UI — machine drafts may not ship unreviewed.

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import en from "../../../locales/en.json";
import hi from "../../../locales/hi.json";
import hinglish from "../../../locales/hinglish.json";

export type Language = "en" | "hi" | "hinglish";
export const LANGUAGES: { code: Language; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "hinglish", label: "Hinglish" },
];

const DICTS: Record<Language, Record<string, string>> = {
  en: en as Record<string, string>,
  hi: hi as Record<string, string>,
  hinglish: hinglish as Record<string, string>,
};

const STORAGE_KEY = "hah_language";

type I18nCtx = {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
};

const Ctx = createContext<I18nCtx>({ lang: "en", setLang: () => {}, t: (k) => (en as Record<string, string>)[k] ?? k });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (saved && DICTS[saved]) setLangState(saved);
  }, []);

  function setLang(l: Language) {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
    document.documentElement.lang = l === "hinglish" ? "en" : l;
  }

  function t(key: string): string {
    const hit = DICTS[lang][key] ?? DICTS.en[key];
    if (hit === undefined && process.env.NODE_ENV !== "production")
      console.warn(`[i18n] missing key: ${key}`); // key name only — never user content
    return hit ?? key;
  }

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}

// ---------------------------------------------------------------------------
// SFX-04 — SAFETY-STRING APPROVAL GATE.
// Emergency banners and consent text are patient-safety language. Translated
// versions render ONLY after the founder's native-speaker review; until then
// every language mode shows the English original for these strings.
//
// FOUNDER: after reviewing every `emergency.*`, `emergencyMH.*` and
// `consent.*` key in locales/hi.json and locales/hinglish.json (back-translate
// each mentally; cold-read the banners to a family elder), flip this to true
// and fill in the sign-off line. That flip IS your recorded approval act —
// also note it in docs/founder/daily-log.md.
// ---------------------------------------------------------------------------
export const SAFETY_TRANSLATIONS_APPROVED = false;
// REVIEWED BY: ____________  DATE: ____________  (fill when flipping to true)

/** Safety-tier translation: English until the founder approves the translations. */
export function useSafetyT() {
  const { lang, t } = useI18n();
  return (key: string): string => {
    if (lang === "en" || !SAFETY_TRANSLATIONS_APPROVED)
      return (en as Record<string, string>)[key] ?? key;
    return t(key);
  };
}

/**
 * Bilingual label: renders the selected language's text with the English
 * original in small lowercase brackets below/beside it (founder requirement:
 * Hindi/Hinglish primary, "(english)" small). In English mode, plain English.
 */
export function Bi({ k }: { k: string }) {
  const { lang, t } = useI18n();
  const english = (en as Record<string, string>)[k] ?? k;
  if (lang === "en") return <>{english}</>;
  return (
    <>
      {t(k)}{" "}
      <span className="text-[0.72em] font-normal lowercase text-slate-400">
        ({english.toLowerCase()})
      </span>
    </>
  );
}

// ---------------------------------------------------------------------------
// Placeholders for future India-language services (Sarvam / Bhashini).
// Planning doc: docs/coder/missions/sprint-05/M-024-sarvam-bhashini-integration-plan.md
// HARD RULE: integrating any of these means health text leaving our boundary —
// it requires its own consent scope and the M-024 go/no-go criteria FIRST.
// These stubs fix the interface so callers never change when a provider lands.
// ---------------------------------------------------------------------------

export async function translateText(
  _text: string,
  _from: Language,
  _to: Language
): Promise<string> {
  throw new Error(
    "translateText: not implemented. See M-024 plan — requires provider decision + consent scope before any integration."
  );
}

export function detectLanguageHeuristic(text: string): {
  language: Language | "unknown";
  confidence: "high" | "low";
} {
  if (!text.trim()) return { language: "unknown", confidence: "low" };
  // Devanagari range → Hindi, high confidence.
  if (/[ऀ-ॿ]/.test(text)) return { language: "hi", confidence: "high" };
  const hinglishHits = ["hai", "nahi", "dard", "dawai", "kya", "mein", "raha", "nahin"].filter((w) =>
    ` ${text.toLowerCase()} `.includes(` ${w} `)
  ).length;
  if (hinglishHits >= 2) return { language: "hinglish", confidence: "low" };
  return { language: "en", confidence: "low" };
}
