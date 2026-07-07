Status: Draft
Last updated: 2026-07-07

# M-01 (Sprint 06): Crisis Handling Expansion (Wave-2 Prerequisite)

## Goal

Emergency handling covers the crisis territory that wave-2 (and future wave-3) specialists will encounter: pregnancy emergencies, expanded self-harm phrasing, and India-specific mental-health crisis resources.

## Why

P-002's review verdict: sensitive-topic agents ship only after crisis handling is strengthened. This mission IS that gate. Gynecology brings pregnancy emergencies; sexual-health and future mental-health topics bring distress and self-harm signals that the current red-flag list covers only in basic form.

**⚠️ Safety-critical mission — the most safety-sensitive in the library.** Founder personally runs the full safety test pass. Additions only; nothing removed or narrowed.

## Files to read first

`src/lib/emergency.ts` · Sprint 02 M-01 (coverage expansion + harness) · `docs/compliance/emergency-handling.md` · P-002's Medical Impact section.

## In scope

- **Pregnancy red-flags:** heavy bleeding during pregnancy, severe abdominal pain + pregnancy context, reduced fetal movement phrasing, severe headache/vision changes in pregnancy (Hinglish variants included).
- **Self-harm/suicidal-intent expansion:** indirect and colloquial phrasings, Hinglish variants — tested with extreme care.
- **Crisis banner variant for mental-health matches:** includes Tele-MANAS **14416** and KIRAN **1800-599-0019** alongside 112/108/104, with gentler framing ("You deserve support right now — please reach out") while remaining unmistakably urgent. Verify both helpline numbers are current at implementation time before shipping.
- Compliance doc updated in the same change (`emergency-handling.md` red-flag categories + banner variants).
- All additions verified through the Sprint 02 test harness.

## Out of scope

Any relaxation of existing behavior · AI-based crisis detection (deterministic code only, per compliance doc) · the wave-2 agents themselves (M-02, gated on this mission).

## Steps

1. Draft phrase additions per category; review against the harness.
2. Implement the mental-health banner variant (helpline numbers verified current).
3. Update the compliance doc in the same diff.
4. Founder runs full safety pass; both banner variants tested on phone-size screens.

## Acceptance criteria

- [ ] Pregnancy red-flag phrasings (English + Hinglish) → emergency banner, AI flow stopped.
- [ ] Direct and indirect self-harm phrasings → mental-health banner variant with 14416 + KIRAN + 112, flow stopped, `stopped_emergency` recorded.
- [ ] Every pre-existing red-flag still matches (harness regression run).
- [ ] Banner variants readable and unmissable at 375px.
- [ ] `emergency-handling.md` updated in the same change.

## Safety notes

Bias maximally toward false alarms in this territory. A gentle-toned crisis banner is still a *stop* — the AI flow never continues past a match, no matter how conversational the phrasing was.

---
*Completion note (fill on done): date · outcome · helpline numbers verified on (date)*
