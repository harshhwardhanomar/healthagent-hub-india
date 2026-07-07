Status: Draft
Last updated: 2026-07-07

# Release Checklist (coder edition)

**Why this exists separately:** `/docs/operations/release-checklist.md` is the master release discipline. This version adds the steps specific to shipping **AI-written missions**, and sequences everything into one list so a coding session can end with a clean handoff. When in doubt, the operations checklist wins.

## Per-mission, before deploy

- [ ] Mission acceptance criteria pass (mission file).
- [ ] `definition-of-done.md` — every box.
- [ ] `qa-checklist.md` — run, with sections 3 & 4 (safety, scope) perfect.
- [ ] `security-checklist.md` — run on the diff.
- [ ] Mission file annotated: completion date + outcome note (this is the library's memory).

## Sequencing rules for missions

- [ ] Deploy missions **one at a time**, in sprint order. Never batch two missions into one deploy — if production breaks, you must know which mission did it.
- [ ] Schema-touching missions: SQL applied in Supabase **before** the code deploys (the app deploys in ~1 minute; a missing column breaks production instantly).
- [ ] Safety-touching missions (rare, explicit): founder personally runs the full safety section of `/docs/operations/testing-checklist.md` — not just the coder QA list.

## Deploy

- [ ] Push → watch Vercel build go green.
- [ ] 5-minute production check (from operations checklist): login → timeline loads → doctor summary prints → red-flag phrase triggers banner → council consent gate behaves.

## After deploy

- [ ] If anything is wrong: **roll back first** (Vercel → Deployments → last good → Promote to Production), debug locally later.
- [ ] Note the deploy in `/docs/founder/daily-log.md` (one line: mission ID + outcome).
- [ ] If the mission changed any behavior described in `/docs`, confirm the doc update shipped with it.

## Timing

- [ ] Not right before a family doctor visit. Not late at night. Deploy when there's calm time to check and roll back.
