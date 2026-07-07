Status: Draft
Last updated: 2026-07-07

# M-03 (Sprint 06): Automated Tests for Safety Flows

## Goal

The emergency gate, consent gate, Safety Guard, and agent cap are covered by automated tests that run with one command — so future missions can't silently break them.

## Why

Through Sprint 05, manual checklists carried the safety burden — fine when the safety surface was small. After six sprints it isn't small: gates, guard, router, cap, sensitive-session exclusion. The parking lot always said automation arrives when the real-LLM phase makes the surface grow — that's now. This also cuts QA time for every future mission.

## Files to read first

`emergency.ts` + Sprint 02/06 phrase work · gate implementations (Sprint 03) · guard (Sprint 03 M-02) · router cap (Sprint 03 M-03) · `package.json` (what test tooling, if any, exists).

## In scope

- Minimal test setup (Vitest or equivalent lightweight runner — ONE new dev-dependency allowed, named in the completion note) with `npm test`.
- **Emergency gate suite:** the full red-flag phrase battery (all categories incl. Hinglish + M-01's crisis additions) → match; benign battery → no match. Pure-function tests against the scanner.
- **Consent gate suite:** consent off → AI code path refuses before any model call (mock the provider; assert zero calls).
- **Guard suite:** forbidden-output fixtures (diagnosis, dosage, urgency-softening, off-list recommendations) → blocked; safe fixtures → passed. Deterministic layer tested directly; LLM review layer mocked.
- **Cap suite:** selection function never exceeds 2 specialists; ambiguous → GP only.
- **Sensitive-exclusion suite:** sensitive-flagged session data absent from summary/prep generation inputs.
- All LLM calls mocked — the suite runs free, offline, in seconds.

## Out of scope

UI/e2e tests (manual checklist still covers UI) · CI pipeline setup (running locally per release is enough at POC scale; CI is a future mission) · coverage targets beyond the safety surface.

## Steps

1. Choose and add the runner; wire `npm test`.
2. Extract pure functions where testing requires it (minimal, behavior-preserving refactors only — each verified against existing behavior).
3. Write the five suites; seed fixtures from the real phrase lists and real guard patterns.
4. Add "run `npm test`" as a line item to `qa-checklist.md` and `release-checklist.md` (coder edition) in the same change.

## Acceptance criteria

- [ ] `npm test` runs the full suite offline in under a minute, all green.
- [ ] Deliberately breaking the emergency scanner locally (comment out a category) → suite fails loudly. Restore and verify green.
- [ ] Deliberately weakening the cap constant to 5 → cap suite fails. Restore.
- [ ] No behavior changes shipped: app works identically before/after (refactors verified).
- [ ] Both coder checklists updated with the test step.

## Safety notes

Tests encode today's safety behavior as the permanent floor. Any future mission that makes these tests fail has, by definition, changed safety behavior — and must stop and become an explicit safety mission.

---
*Completion note (fill on done): date · outcome · runner chosen*
