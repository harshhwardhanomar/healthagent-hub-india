Status: Draft
Last updated: 2026-07-07

# M-03 (Sprint 04): Doctor Prep Question Generator

## Goal

Any council session can end with "Prepare for the doctor visit": 3–6 specific questions to ask, grounded in the member's data and the session — printable with the doctor summary.

## Why

This is the highest-value, lowest-risk AI output in the whole roadmap: it points *at* the doctor relationship (ADR-002) and makes the hero output (ADR-006) stronger. If the AI Council only ever did this well, it would already be worth having.

## Files to read first

Doctor summary flow · council session view · `docs/adr/ADR-002-ai-supports-doctors-not-replaces.md` · `docs/adr/ADR-006-doctor-summary-as-core-output.md`.

## In scope

- "Prepare for doctor visit" action on a completed council session → generates 3–6 questions from: the session's discussion, the member's recent symptoms/medicines/labs, and any specialist recommendation (M-02).
- Question style: specific and answerable by a doctor ("Her HbA1c went from 6.4 to 6.9 in six months — should we adjust anything about diet or monitoring?"), never leading toward self-diagnosis.
- Output passes the Safety Guard like all council output.
- Questions attach to the printable doctor summary as an optional final section ("Questions from the family"), and are stored with the session.

## Out of scope

Standalone prep without a session (later) · editing questions in-app (print and cross out works at POC) · summary layout changes beyond the optional section.

## Steps

1. Prompt design for the question generator (grounded, specific, non-leading).
2. Generation action + storage on the session.
3. Optional section in the summary print flow; verify ≤ 2-page target still holds (or gracefully extends to 3 with the section).
4. Guard verification pass.

## Acceptance criteria

- [ ] Session about Lakshmi's sugar readings → questions referencing her actual values and medicines, phrased for a doctor to answer.
- [ ] Questions contain no diagnosis or dosage suggestions (guard-verified; adversarial session tested).
- [ ] Summary prints with the section when questions exist; unchanged when none do.
- [ ] Empty/thin session → fewer, more general questions — never fabricated specifics.

## Safety notes

Questions must be grounded in *recorded* data — a question referencing a value that isn't in the vault is a hallucination and a guard-reject. Verify numbers in output against the database in testing.

---
*Completion note (fill on done): date · outcome · did a real doctor visit use it?*
