Status: Draft
Last updated: 2026-07-07

# M-022: Translation Files — English, Hindi, Hinglish

## Goal

Typed dictionary files cover all user-facing UI strings in English, Hindi (Devanagari), and Hinglish — with safety-critical strings (emergency banner, disclaimers, consent text) translated, founder-reviewed, and locked.

## Why

M-021 built the pipe; this fills it. The translation set splits into two tiers on purpose: UI chrome (labels, buttons — mistranslation is annoying) and **safety strings** (emergency banner, disclaimers, consent — mistranslation is dangerous). The second tier gets native-speaker founder review with a written sign-off, because "यह चिंता की बात नहीं है" appearing where urgency was meant is a patient-safety failure, not a typo.

## Files likely touched

- NEW: `src/lib/i18n/en.ts`, `hi.ts`, `hinglish.ts` (typed against one shared key interface — a missing key in any file is a compile error)
- All components with user-facing strings (mechanical `t(key)` replacement)
- NOT the strings' *meanings* — English source text is the reference, changes to it are out of scope

## Step-by-step implementation plan

1. String inventory: sweep `src/` for user-facing text; build the shared key interface, namespaced (`nav.*`, `entry.*`, `summary.*`, `council.*`, `safety.*`).
2. `safety.*` namespace isolated: emergency banner (all variants), all disclaimers (from `/docs/compliance/safety-disclaimers.md`), consent screen text. These entries carry a `// REVIEWED: <date> by <name>` comment convention — untranslated safety strings ship as English rather than unreviewed Hindi.
3. Hindi: natural, respectful register (आप forms); plain everyday vocabulary over Sanskritized formal terms ("दवाई" not "औषधि") — the reader is a worried parent, not a textbook.
4. Hinglish: Latin script, natural code-mix as actually spoken ("Dawai add karein", "Aaj ka BP note karein") — not word-by-word transliteration.
5. Replace hardcoded strings with `t()` across screens; numbers, dates, and medical values remain unlocalized (a lab value is a lab value).
6. Founder review session for the full `safety.*` namespace in both languages; sign-off recorded in the completion note and the daily log.

## Acceptance criteria

- [ ] App fully usable end-to-end (entry → timeline → summary → council) in all three languages; no raw keys, no blanks.
- [ ] Type check fails if any language file misses a key (verified by deliberately removing one locally).
- [ ] `safety.*` strings in Hindi/Hinglish carry review sign-offs — or render English until they do.
- [ ] Emergency banner in Hindi mode: correct, urgent, unambiguous — founder-confirmed.
- [ ] 375px layouts survive the longest translated strings (Hindi typically runs longer).

## QA checklist

- [ ] Language-switch sweep of every major screen, three languages.
- [ ] Red-flag entry in Hindi UI mode → banner renders in Hindi, flow stops (banner *language* changes; behavior never).
- [ ] Consent screen readable and accurate in all three (it must still pass the "informed" test — see `/docs/compliance/consent-model.md`).
- [ ] Printed doctor summary unaffected this mission (M-025 owns it).
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

Machine translation may draft; it may not ship — every `safety.*` string is human-reviewed by a native speaker (the founder). Emergency *detection* (input scanning) is NOT this mission — `emergency.ts` phrase coverage for Hindi/Devanagari input is a separate safety mission with its own review (do not touch it here).

## What NOT to change

- `emergency.ts` and any input-scanning logic
- English source wording of disclaimers (compliance docs own it)
- No translation API calls, no paid services — static files only
- Gates, schema

## Suggested commit message

```
feat(i18n): full en/hi/hinglish dictionaries with reviewed safety strings
```

---
*Completion note (fill on done): date · outcome · safety strings reviewed by · on (date)*
