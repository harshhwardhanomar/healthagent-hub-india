Status: Draft
Last updated: 2026-07-07

# Family POC Safety Fix Sprint

**Goal:** close exactly the gaps that stand between today (readiness 5.5/10, founder-only) and safe founder/family testing. Five missions, chosen from the master readiness review — nothing else enters this sprint.

## Order (strict — each gates the next)

1. **SFX-01 — Verified baseline & commit** (founder, ~30–45 min). Nothing is real until the build runs on your machine and is committed. Every later mission needs a revertible baseline.
2. **SFX-02 — Emergency detection coverage** (one AI session + founder safety pass). The biggest safety hole: Devanagari, pregnancy, casual phrasing. Must land before any Hindi-speaking family member touches the app.
3. **SFX-03 — Self-harm crisis handling** (one AI session + founder safety pass). Builds on SFX-02's harness; adds the life-critical category and the mental-health helpline banner.
4. **SFX-04 — Hindi/Hinglish safety strings** (founder review FIRST, then a small wiring session). Depends on SFX-02/03 existing so the reviewed banner text covers the new variants.
5. **SFX-05 — Privacy & data-basics verification** (founder-run live checks + fix session only if failures found). Runs last because it verifies the app *as it will ship to family* — after all the above changes.

## Rules for this sprint

One mission per session, in order, deploy/commit after each. Safety-critical missions (SFX-02/03) require the founder to personally run the full safety section of `docs/operations/testing-checklist.md`. If any mission uncovers something bigger than its brief: stop, file it, decide — don't push through. When all five are done: re-run the founder manual test script end-to-end, update the QA execution report to "actual," and re-score the master readiness review (target ≥ 8/10 → family onboarding per `family-beta-plan.md` may begin).

## Deliberately NOT in this sprint

FIX-005 (soft-pressure designed responses) and FIX-006 (server-route switch) — high value, not family-blocking: the mock council's canned text is already generically safe, and the client path enforces consent in UI while RLS protects data. Per-member logins, erasure UI, automated tests, ESLint, dead-code cleanup — friends-phase or hygiene, all tracked in `fix-ticket-backlog.md`.
