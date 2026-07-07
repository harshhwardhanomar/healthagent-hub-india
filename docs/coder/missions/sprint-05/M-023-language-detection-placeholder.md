Status: Draft
Last updated: 2026-07-07

# M-023: Language Detection (Placeholder)

## Goal

A `detectLanguage(text)` placeholder function exists with the real interface and a simple heuristic implementation — so council and entry flows can adapt to the user's *typed* language today, and a smarter detector can drop in later without touching callers.

## Why

Users won't match their typing to the UI setting: a Hindi-UI user may type English; an English-UI parent may type "pet mein dard". Downstream features (council responding in the user's language, future translation) need to know what language arrived. Building the placeholder now fixes the *interface* cheaply; accuracy improves later behind it (same pattern as `runMockCouncil()` — the swap point is the product decision).

## Files likely touched

- NEW: `src/lib/i18n/detect.ts` — the placeholder module
- Council question flow: detected language stored with the session (existing storage patterns)
- NOT `emergency.ts` (the red-flag scanner matches phrases across languages itself — it must NEVER depend on detection deciding first), NOT schema

## Step-by-step implementation plan

1. Interface (the contract future implementations honor):
   `detectLanguage(text: string): { language: 'en' | 'hi' | 'hinglish' | 'unknown', confidence: 'high' | 'low' }`.
2. Heuristic v1 (placeholder, deterministic, no dependencies):
   - Devanagari Unicode range (U+0900–U+097F) present in meaningful proportion → `hi`, high confidence.
   - Latin script + hits against a small common-Hinglish wordlist (hai, nahi, dard, dawai, kya, mein…) → `hinglish`, low confidence.
   - Latin script otherwise → `en`, low confidence.
   - Empty/ambiguous → `unknown`.
3. Wire into the council question path: detection result stored with the session (audit view M-015 can show it); council response language preference = detected language when confidence is high, else UI language.
4. Unit-style test file with a phrase battery (the module is a pure function — cheap to test properly).
5. Document in the module header: this is a placeholder; replacement candidates evaluated in M-024's plan.

## Acceptance criteria

- [ ] "मेरे पेट में दर्द है" → `hi`/high. "pet mein dard hai" → `hinglish`. "stomach pain since morning" → `en`. Empty → `unknown`.
- [ ] Detection result stored with council sessions and visible in the audit view.
- [ ] Callers depend only on the interface (verified: swapping in a dummy alternate implementation breaks nothing).
- [ ] Zero new dependencies; pure function; test battery green.
- [ ] Emergency scanning provably does NOT route through detection (code inspection — scanner runs on raw text regardless of detected language).

## QA checklist

- [ ] Council flow unaffected functionally when detection returns `unknown`.
- [ ] Mixed-script input (Hinglish sentence with one Devanagari word) → any answer is acceptable, no crash.
- [ ] No detection results in logs beyond the stored session field.
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

Detection must stay OUT of the safety path: `emergency.ts` scans all input in all languages unconditionally — a wrong detection must never mean a missed red-flag. Detection input is health-adjacent text: process in memory, store only the label + confidence, never log the text.

## What NOT to change

- `emergency.ts` and the gate order
- No ML models, no external detection APIs, no paid services — heuristic only
- The interface, once merged (it's the contract M-024 plans against)

## Suggested commit message

```
feat(i18n): heuristic language detection placeholder behind a stable interface
```

---
*Completion note (fill on done): date · outcome · observed accuracy on family inputs*
