Status: Draft
Last updated: 2026-07-07

# FIX-004: Hindi/Hinglish Safety Strings — Founder Review + Wiring

- **Issue:** `locales/hi.json` / `hinglish.json` safety strings (emergency.*, consent.*, disclaimers) are unreviewed AI drafts; EmergencyBanner and consent screens don't consume `t()` yet. (Known-issues #2; risk L2.)
- **Severity:** High (Critical before any non-English family use)
- **Why it matters:** a mistranslated emergency banner is a patient-safety failure; mistranslated consent isn't informed consent.
- **Affected:** `locales/hi.json`, `locales/hinglish.json` · `src/components/EmergencyBanner.tsx` · settings/consent screen · `docs/testing/multilingual-council-response-checklist.md` sign-off

## Implementation steps
1. **Founder (human) step first:** review every `safety.*`-class string against the English source using the back-translation check; fix wording; record sign-off (name + date) in the daily log and as `// REVIEWED:` notes.
2. Wire `t()` into EmergencyBanner (title/body/numbers keys) and the consent screen — approved strings only; unapproved keys keep English.
3. Native-speaker cold-read test: show the Hindi banner to a family elder — "what would you do?" Correct answer: "call."
4. Run the T8 battery in Hindi UI mode: banner renders translated, behavior identical.

## Acceptance criteria
- [ ] Every shipped hi/hinglish safety string carries founder sign-off
- [ ] Banner + consent render translated in hi/hinglish modes; English fallback for anything unapproved
- [ ] Cold-read test passed; behavior (stop/status/audit) byte-identical across languages

## QA test
Multilingual checklist (translated-string section) + qa-checklist §3 in each language mode.

## What not to change
Emergency behavior/detection (display language only) · English source wording (compliance docs own it) · no new languages.

## Suggested commit message
```
fix(i18n): founder-reviewed hi/hinglish safety strings wired into banner and consent
```
