Status: Draft
Last updated: 2026-07-07

# M-01 (Sprint 05): Lab Report Plain-Language Explainer

## Goal

Any lab report in the vault gets an on-demand "Explain this report" view: what each value measures, in plain language — gently, without diagnosis, without false reassurance.

## Why

Families don't understand lab reports today; they oscillate between ignoring them and panicking over them. Gentle report literacy is high-value, and P-003's later companion work depends on the tone patterns this mission establishes.

## Files to read first

Lab report views · `lab_observations` shape (read-only) · `docs/compliance/safety-disclaimers.md` · `docs/founder/proposals/P-003-health-companion-agent.md` (tone rules: no catastrophizing, no false reassurance).

## In scope

- "Explain this report" on a `lab_reports` entry → for each observation: what the test measures, in one plain sentence ("HbA1c reflects average blood sugar over ~3 months").
- Trend mention where history exists ("this is her third HbA1c; the values have been 6.4 → 6.7 → 6.9") — stating recorded values, never interpreting direction as good/bad.
- Every explanation ends with the doctor-directed close: "Questions about these values are exactly what your doctor visit is for" + disclaimer.
- Explanations pass the Safety Guard; consent gate applies (it's an AI feature).
- Forbidden framing enforced: no "normal/abnormal" verdicts, no "don't worry," no "this indicates [condition]."

## Out of scope

Reference ranges and flags (clinical judgment — separate reviewed decision) · PDF/photo report parsing (parked) · automatic explanation on entry (on-demand only — user chooses when).

## Steps

1. Prompt design with the tone rules and forbidden framings baked in.
2. On-demand generation route behind consent gate + guard; cache per report (don't re-bill for re-opens).
3. UI within the report view; disclaimer placement.
4. Adversarial test: scary values (very high HbA1c) → calm, factual, doctor-directed output.

## Acceptance criteria

- [ ] Seeded lipid report → each value explained in one plain sentence a non-medical reader understands.
- [ ] High HbA1c report → no alarm language, no reassurance language; states the value, explains the measure, points to the doctor.
- [ ] No verdict words ("normal", "dangerous", "fine") in output across the test battery — guard-checked.
- [ ] Consent off → feature unavailable. Re-opening an explained report → cached, no new API call.

## Safety notes

Two failure modes are equally bad: catastrophizing (family panics) and false reassurance (family skips the doctor). The tone target is a calm nurse explaining what a test *is*, not what a result *means*.

---
*Completion note (fill on done): date · outcome · which explanation the family actually read*
