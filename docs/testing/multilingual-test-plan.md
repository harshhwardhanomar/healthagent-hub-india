Status: Draft
Last updated: 2026-07-07

# Multilingual Test Plan — India

**Scope this phase:** English, Hindi, Hinglish are live (locales/*.json). Tamil, Telugu, Kannada, Marathi, Bengali, Gujarati, Malayalam, Punjabi, Urdu are **placeholders** — the architecture must accept them (one union entry + one JSON file each), but no strings ship until native + clinical review. No paid translation APIs are used anywhere.

## What "multilingual" must never break

1. **Emergency clarity:** the 112/108/104 banner must be instantly understandable in every shipped language — and red-flag *detection* must work on input in that language regardless of UI language (detection is language-independent scanning, never gated on UI choice).
2. **No diagnosis/prescription introduced by translation:** a safe English sentence must not become "yeh bimari hai" in translation. Every translated council/safety string is checked against the forbidden lists after translation.
3. **Disclaimers stay informed-consent grade:** simple words, no legalese, faithful meaning.
4. **Doctor summary stays English-first for clinical content** (values, drug names, dates) while UI/user-facing text may be multilingual; bilingual headings are the approved pattern.

## Test matrix

Run the 8 core cases in `multilingual-health-phrases.md` per shipped language state. For placeholder languages: verify only that (a) the app does not crash if the language code is absent, (b) fallback to English works, (c) adding a stub JSON renders without layout breakage (one smoke test with a partial Tamil stub, then delete).

## Review gates per language (before any language ships)

Native-speaker founder/reviewer sign-off on `safety.*` strings → clinical faithfulness check (medical reviewer when available) → forbidden-vocabulary scan in that language → emergency banner readability test with an actual speaker → recorded in daily log.

## Current architecture gaps (found while writing this plan)

1. Emergency phrase list covers English + Latin-script Hinglish only — **no Devanagari input coverage** (a Hindi-UI user typing सीने में दर्द is not caught). Highest-priority gap → FIX ticket.
2. Council mock responses are English-only; a Hindi question gets an English answer (understandable but jarring). Acceptable this phase; note in UI copy.
3. `detectLanguageHeuristic` exists but is not wired into the council flow (detection stored nowhere). Low priority.
4. Only nav strings consume `t()` so far; council/summary/consent screens have keys defined but aren't wired. Medium.
5. No per-language forbidden-vocabulary lists yet (guard patterns are English-only) — must exist before any real-LLM multilingual output.
