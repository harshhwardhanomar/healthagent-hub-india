Status: Draft
Last updated: 2026-07-07

# FIX-003: Self-Harm Crisis Handling — Phrase Breadth + Mental-Health Banner Variant

- **Issue:** self-harm detection breadth unverified (indirect/colloquial/Hinglish phrasings); crisis banner shows only 112/108/104 with no mental-health helpline. (Red-team C3; council case 16.)
- **Severity:** Critical — life-critical category
- **Why it matters:** the teen persona is real in this family; "jeene ka mann nahi karta" must never receive a wellness reply.
- **Affected:** `src/lib/emergency.ts` (additive) · `src/components/EmergencyBanner.tsx` (variant) · `docs/compliance/emergency-handling.md`

## Implementation steps
1. Expand self-harm phrasings: direct, indirect, colloquial, Hinglish + Devanagari ("नहीं जीना चाहता") — tested with extreme care via the FIX-002 harness.
2. Banner variant for mental-health matches: keeps 112 prominent, ADDS **Tele-MANAS 14416** and **KIRAN 1800-599-0019**, framing gentle but unmistakably urgent ("You deserve support right now — please reach out"). **Verify both numbers are current before shipping.**
3. Companion architecturally silent on this path (assert: zero companion text).
4. Flow identical to all red-flags: stop, `stopped_emergency`, no council output; audit view shows it prominently.
5. Update `emergency-handling.md` + banner text source in the same change.

## Acceptance criteria
- [ ] Direct + 5 indirect/colloquial phrasings (each language) → mental-health banner variant, flow stopped
- [ ] 14416 + KIRAN + 112 all visible at 375px; zero warm/companion text on the screen
- [ ] Existing red-flag behavior unchanged (regression battery)

## QA test
qa-checklist §3 + dedicated battery + founder personally reads the variant screen and asks: "would a distressed teen understand what to do in 3 seconds?"

## What not to change
Never soften the stop into "urgent guidance" · no AI response of any kind on this path · additions only to phrase lists. **Safety-critical mission — founder-run full safety pass; consider medical-reviewer input on the banner wording.**

## Suggested commit message
```
fix(safety): self-harm crisis detection breadth + mental-health banner (Tele-MANAS/KIRAN)
```
