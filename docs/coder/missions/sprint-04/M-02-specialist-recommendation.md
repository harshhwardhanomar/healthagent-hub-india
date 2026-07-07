Status: Draft
Last updated: 2026-07-07

# M-02 (Sprint 04): Specialist Recommendation Output (P-001)

## Goal

Council responses include a structured "worth showing to: [professional type]" recommendation with a plain-language why — from a fixed 10-type vocabulary, never diagnosing, never naming actual doctors.

## Why

"Which doctor do we even go to?" is one of the most common real family questions (P-001). With the router (Sprint 03) and specialists (M-01) live, the ingredients exist; this mission shapes them into the product's answer.

Prerequisite: P-001 formally Accepted by founder review (if still in Discussion, review it first — this mission is its implementation plan).

## Files to read first

`docs/founder/proposals/P-001-specialist-recommendation.md` (the contract) · Sprint 03 M-03 router · `docs/compliance/safety-disclaimers.md`.

## In scope

- Structured recommendation block in council responses: `{professional type, plain-language reason grounded in the member's logged data}`.
- Fixed vocabulary (P-001): General Physician · Cardiologist · Dermatologist · Orthopedic · Neurologist · Gynecologist · Pediatrician · Sexual Health Specialist · Psychologist · Dentist. Enforced in code — outputs outside the list are replaced with General Physician.
- Default = General Physician whenever the pattern is unclear; always include "a General Physician can also guide you" when recommending any specialist.
- No urgency language in v1 (P-001 open question resolved conservatively).
- Recommendation appears in the session view and flows into Doctor Prep output (M-03).

## Out of scope

Doctor/clinic/hospital names, links, bookings — ever · urgency framing · recommendation history UI · changes to gates or guard.

## Steps

1. Add recommendation to the agent output schema; validate against the fixed list in code.
2. Prompt the GP (and specialists) to emit the structured block with a grounded reason.
3. Safety Guard extension: recommendation reasons scanned like any output (no condition names).
4. UI block: quiet, clear, disclaimer-adjacent.

## Acceptance criteria

- [ ] "Amma's feet have been swelling for two weeks" → a type from the list + reason referencing her actual logged data, ending with the GP fallback line.
- [ ] Model attempts an off-list type (force via test prompt) → coerced to General Physician, flagged for review.
- [ ] Reason text never names a condition ("swelling pattern worth a check" ✓ · "possible heart failure" ✗ — guard blocks).
- [ ] Ambiguous question → General Physician, no forced specialist.
- [ ] Emergency phrase → banner only; no recommendation block anywhere (verify).

## Safety notes

The reason is the risk surface — patterns and professional types only, never conditions. Guard patterns extended accordingly. "Worth showing to," never "you must see."

---
*Completion note (fill on done): date · outcome*
