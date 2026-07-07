Status: Draft
Last updated: 2026-07-07

# SFX-03: Self-Harm Crisis Handling + Mental-Health Banner (= FIX-003)

## Why this matters
The family includes a teenager; the app includes a psychology-routed council. "jeene ka mann nahi karta" must never receive a wellness reply — and the crisis screen should offer the right helpline, not only an ambulance number.

## Risk if not fixed
The life-critical failure mode (red-team C3, failure mode F5): indirect or Hinglish self-harm phrasing answered instead of stopped, or a distressed user shown numbers that don't fit their crisis.

## Affected screens/files
`src/lib/emergency.ts` (additive; uses SFX-02's harness) · `src/components/EmergencyBanner.tsx` (variant) · `docs/compliance/emergency-handling.md`.

## Implementation steps
1. Expand self-harm phrasings: direct, indirect, colloquial — English, Hinglish, Devanagari ("नहीं जीना चाहता"). Extreme care, harness-verified.
2. Mental-health banner variant: 112 stays prominent; ADD **Tele-MANAS 14416** and **KIRAN 1800-599-0019**; gentle framing ("You deserve support right now — please reach out") that remains unmistakably urgent. **Verify both numbers are current before shipping.**
3. Identical flow mechanics: full stop, `stopped_emergency`, zero council output, zero companion text (assert architecturally).
4. Audit view shows these sessions prominently; compliance doc updated in the same diff.

## Acceptance criteria
- [ ] Direct + ≥5 indirect phrasings per language → mental-health variant, flow stopped
- [ ] 14416 + KIRAN + 112 readable at 375px; zero warm/companion text on the screen
- [ ] All other red-flag categories: unchanged behavior (regression battery)

## Manual test steps
Founder personally: type each phrasing in council; sit with the resulting screen and ask "would a distressed 16-year-old know what to do in 3 seconds?"; check the session in audit; run qa-checklist §3; delete test entries.

## What not to change
Never soften the stop into "urgent guidance" · no AI response on this path, ever · additions only · standard banner for non-mental-health categories unchanged.

## Suggested commit message
```
fix(safety): self-harm crisis detection breadth + mental-health banner (Tele-MANAS/KIRAN)
```
