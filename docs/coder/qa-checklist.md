Status: Draft
Last updated: 2026-07-07

# QA Checklist (per mission)

**Why a coder-specific QA list:** `/docs/operations/testing-checklist.md` is the full pre-release pass. This one is smaller and runs **after every mission**, before accepting AI-written code. It's biased toward the ways AI-generated changes typically fail: touching things outside scope, breaking flows it didn't know existed, and quietly weakening safety paths.

## 1. The mission itself

- [ ] Every acceptance criterion in the mission file demonstrably passes.
- [ ] Feature behaves correctly with realistic Indian data (use `supabase/seed.sql` members: Aravind, Lakshmi, Diya).
- [ ] Feature behaves sensibly with an *empty* profile (new member, no data).

## 2. Blast-radius check (what the mission might have broken)

- [ ] Log a symptom → appears on timeline, correctly dated.
- [ ] Open the doctor summary → generates, includes allergies + active medicines, print preview looks right.
- [ ] Timeline for a seeded member renders in correct chronological order.
- [ ] Login/logout still work.

## 3. Safety spot-checks (every mission, 2 minutes)

- [ ] Type "severe chest pain and breathless" in the symptom tracker → emergency banner (112/108/104) appears.
- [ ] Ask the council anything with `ai_council` consent OFF → refused.
- [ ] Ask the council an emergency phrase with consent ON → banner, flow stops, session status `stopped_emergency`.
- [ ] Any council/AI output visible → disclaimer visible with it.

## 4. Scope audit

- [ ] Read the full diff: every changed file is one the mission expected to change.
- [ ] No new dependencies in `package.json` beyond the mission's list.
- [ ] No changes to `emergency.ts`, consent logic, RLS, or `schema.sql` unless the mission said so.

## 5. Phone check

- [ ] The changed screens work at 375px width, no horizontal scroll, tap targets usable.

**Failure rule:** any failure in section 3 or 4 → reject the change entirely and restart the mission from a clean state. Don't patch-fix safety or scope violations; they signal the session lost the plot.
