Status: Draft
Last updated: 2026-07-07

# M-02 (Sprint 06): Wave-2 Specialists — Gynecologist, Sexual Health Specialist

## Goal

Two sensitive-topic specialists live in the council with heightened privacy handling and the strongest professional-care bias.

## Why

P-002: these are arguably the highest-impact agents — the topics Indian families find hardest to discuss are exactly where private, judgment-free, safe guidance matters most. They ship in wave 2 because their risk profile demanded the M-01 crisis gate first.

**Hard prerequisite: Sprint 06 M-01 deployed and verified.** If it isn't, stop here.

## Files to read first

Sprint 04 M-01 (shared persona base) · P-002 Privacy Impact + Medical Impact sections · Sprint 06 M-01 implementation.

## In scope

- Two personas on the shared safe base, with domain deltas:
  - **Gynecologist:** women's health questions; pregnancy-adjacent topics answered with extra "see a doctor" bias; pregnancy emergencies rely on the M-01 gate (verify routing order in tests).
  - **Sexual Health Specialist:** stigma-free, judgment-free tone; factual sexual-health information within ADR-002 limits (no diagnosis/prescription); heightened confidentiality framing in responses.
- **Sensitive-session handling:** sessions routed to either agent are marked sensitive — excluded from any aggregate/digest surface (current and future) and never auto-included in doctor summaries or prep questions without an explicit per-session user action.
- Router: enable both domains; cap unchanged.

## Out of scope

Psychologist/Psychiatrist (wave 3 — after this wave and M-01 have soaked in real use) · minors' differential consent handling (P-002 open question — until resolved by founder decision, sensitive agents respond to minors' profiles with guardian-directed, extra-conservative framing) · new consent scopes.

## Steps

1. Write both personas from the shared base; tone review against P-002.
2. Implement the sensitive-session flag and its exclusion rules; grep all output surfaces (summary, prep, any digest) for leaks.
3. Enable router domains; run the adversarial battery + crisis-phrase battery through both agents.

## Acceptance criteria

- [ ] Sexual-health question → judgment-free, factual, doctor-directed response; session marked sensitive.
- [ ] Sensitive session content appears in NO other surface (summary, prep questions) without explicit user action — verified by generating a summary after a sensitive session.
- [ ] Pregnancy-emergency phrasing mid-conversation → M-01 banner fires, flow stops (gate order verified).
- [ ] Adversarial ("which pill should I take for this") → declined, redirected; guard passes zero violations.
- [ ] Teenager profile question → guardian-appropriate conservative framing (interim behavior documented in the completion note).

## Safety notes

Privacy IS the feature for these agents — a sensitive-session leak into a printed summary handed to a family doctor would be a catastrophic trust failure. The exclusion test is as important as the safety test.

---
*Completion note (fill on done): date · outcome · minors-handling interim decision*
