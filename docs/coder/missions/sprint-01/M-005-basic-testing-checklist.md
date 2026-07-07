Status: Draft
Last updated: 2026-07-07

# M-005: Basic Testing Checklist (Sprint 1 Verification)

## Goal

A written, repeatable smoke-test script exists (`docs/coder/smoke-test.md`), and Sprint 1's missions (M-001–M-004) have been verified against it end-to-end, with results recorded.

## Why

Sprint 1 changed the two most important surfaces in the app (timeline, summary). Before the family relies on them, one structured verification pass catches what individual mission QA misses — interactions *between* missions. The written script then becomes the permanent 10-minute smoke test for every future sprint close.

## Files likely touched

- NEW: `docs/coder/smoke-test.md` (the reusable script)
- Mission files M-001–M-004 (completion notes filled in)
- `docs/founder/daily-log.md` (results entry)
- NO application code — this is a verification mission; any bug found becomes a fix note, not an inline patch

## Step-by-step implementation plan

1. Write `docs/coder/smoke-test.md` — a 10-minute pass, in order: login → member switch → log symptom (normal) → log symptom (red-flag phrase → banner) → timeline renders + filter works → edit an entry → generate summary → print preview → council question with consent off (refused) → council question with consent on (mock responds + disclaimer) → logout.
2. Run it on local against seeded data; note results per step.
3. Run the safety section of `docs/coder/qa-checklist.md` (section 3) in full.
4. Run `docs/coder/security-checklist.md` against Sprint 1's combined diff (secrets, RLS, logs).
5. Record: results in the daily log; completion notes in M-001–M-004; any bugs found → new entries at the top of the smoke-test doc's "known issues" section and, if non-trivial, a fix mission.

## Acceptance criteria

- [ ] `docs/coder/smoke-test.md` exists, ordered, executable by the founder alone in ~10 minutes.
- [ ] Full pass executed and green (or failures documented with fix missions created).
- [ ] Safety spot-checks all pass: red-flag banner, consent refusal, disclaimer presence.
- [ ] Security review of the sprint diff clean.
- [ ] Completion notes filled in on all Sprint 1 mission files.

## QA checklist

This mission IS the QA. Meta-check:

- [ ] Script steps match the app's actual flows (no stale steps).
- [ ] Each step has a pass condition a non-technical founder can judge.
- [ ] Results dated and recorded in the daily log.

## Safety/privacy notes

The red-flag test phrase must be run through the *real* entry path (not just the harness) — the family's safety net is the integrated flow, not the unit. Delete any test entries created (M-03 delete flow) so seeded data stays clean.

## What NOT to change

- No application code in this mission — verification only
- No checklist inflation: the smoke test stays ≤ 15 steps or it stops being run

## Suggested commit message

```
docs(coder): add reusable smoke-test script; record sprint-01 verification
```

---
*Completion note (fill on done): date · outcome · bugs found*
