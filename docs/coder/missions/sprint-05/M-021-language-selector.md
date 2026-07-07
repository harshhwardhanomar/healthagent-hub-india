Status: Draft
Last updated: 2026-07-07

# M-021: Language Selector

## Goal

A language selector (English · हिन्दी · Hinglish) in settings and on the login screen, persisted per device, driving all translated UI text — with the architecture ready for more Indian languages later.

## Why

Family-first in India means the parents' generation — exactly who English-only excludes. The selector ships first (before translations are complete) because it forces the app through the "text comes from a dictionary, not hardcoded strings" door, which is the real architectural change. Hinglish is a first-class option, not a fallback: it's how much of the family actually types and reads.

## Files likely touched

- NEW: language context/provider (e.g., `src/lib/i18n/` — see M-022 for the dictionary shape)
- Settings page + login screen (selector UI)
- Root layout (provider wiring, `lang` attribute)
- NOT schema (persistence is client-side for POC), NOT gates

## Step-by-step implementation plan

1. Define the language type as an extensible union: `'en' | 'hi' | 'hinglish'` — adding `'ta'` (Tamil) later must be a one-line type change plus a dictionary file, nothing structural.
2. React context provider: current language + setter; default `'en'`; persisted in a cookie or Supabase user metadata via existing patterns (NOT localStorage-dependent logic in artifacts-style code — standard web app persistence is fine here).
3. Selector UI: settings page (primary location) + compact selector on login (so a Hindi-preferring parent isn't lost before logging in). Each option shown in its own script: "English · हिन्दी · Hinglish".
4. `t(key)` lookup function consuming M-022's dictionaries; missing key → English fallback + dev-mode console warning (missing translations must be visible to the founder, invisible to the family).
5. Set `<html lang>` appropriately (`hi` for Hindi) for accessibility/screen readers.
6. Wire 2–3 pilot screens (settings itself, login) as proof; full coverage arrives with M-022.

## Acceptance criteria

- [ ] Selector visible in settings and login; choice persists across reload and re-login on the same device.
- [ ] Switching to Hindi changes pilot-screen text instantly, no reload required.
- [ ] Missing translation renders English (never a raw key or blank) with a dev warning.
- [ ] Adding a hypothetical fourth language requires: type union entry + dictionary file only (verify by code inspection, don't ship one).
- [ ] Layout survives longer Hindi strings at 375px on pilot screens.

## QA checklist

- [ ] Each family member's device can hold a different language choice.
- [ ] Logged-out login screen respects the device's stored choice.
- [ ] No flash of wrong-language content on load (acceptable: brief English default).
- [ ] Blast-radius: entry, timeline, summary, council unaffected functionally.
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

Language choice is preference data, not health data — but the safety-critical strings (emergency banner, disclaimers) are NOT wired in this mission; they stay English until M-022 delivers founder-reviewed translations. An auto-machine-translated emergency banner is worse than an English one.

## What NOT to change

- Emergency banner and disclaimer strings (M-022's reviewed translations, explicitly)
- No i18n framework dependency (react-i18next etc.) — a typed dictionary + context is enough at this scale
- Gates, schema, council logic

## Suggested commit message

```
feat(i18n): language selector (en/hi/hinglish) with extensible provider and fallback
```

---
*Completion note (fill on done): date · outcome*
