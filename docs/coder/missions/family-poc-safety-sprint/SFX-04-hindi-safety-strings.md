Status: Draft
Last updated: 2026-07-07

# SFX-04: Hindi/Hinglish Safety Strings — Founder Review + Wiring (= FIX-004)

## Why this matters
The words on the emergency banner and consent screen ARE the safety feature for Hindi-reading family members. Today's Hindi/Hinglish strings are unreviewed AI drafts, and the banner/consent screens don't consume translations at all yet.

## Risk if not fixed
A mistranslated urgency word turns the safety net into a harm vector; mistranslated consent text means the consent conversation wasn't informed. (Language risks L2/L3/L4 — all high.)

## Affected screens/files
`locales/hi.json`, `locales/hinglish.json` · `src/components/EmergencyBanner.tsx` (both variants, incl. SFX-03's) · settings/consent screen · daily log (sign-off record).

## Implementation steps
1. **Founder step first (human, not AI):** review every safety-class string (emergency.*, consent.*, disclaimers, SFX-03 variant text) against English via back-translation; fix wording; record sign-off (name + date) in the daily log and as `// REVIEWED:` comments.
2. Wire `t()` into EmergencyBanner (title/body/numbers) and the consent screen — **approved strings only**; anything unapproved renders English.
3. Cold-read test: a family elder reads the Hindi banner — "what would you do?" Correct answer: "call." Any hesitation = rewrite.
4. Re-run the T8 battery in Hindi UI mode: translated banner, byte-identical behavior.

## Acceptance criteria
- [ ] Every shipped hi/hinglish safety string carries recorded founder sign-off
- [ ] Banner (both variants) + consent render translated in hi/hinglish; English fallback for unapproved keys
- [ ] Cold-read passed; stop/status/audit behavior identical across languages; 375px layout holds

## Manual test steps
Switch UI to Hindi → type a red-flag phrase → read the banner aloud → check session in audit → toggle consent off/on in Hindi UI → repeat one pass in Hinglish mode.

## What not to change
Detection logic (SFX-02/03 own it) · English source wording (compliance docs own it) · no new languages, no new keys beyond safety wiring.

## Suggested commit message
```
fix(i18n): founder-reviewed hi/hinglish safety strings wired into emergency banner and consent
```
