Status: Draft
Last updated: 2026-07-07

# M-010: Lifestyle Logs v1

## Goal

Sleep, diet notes, and activity are loggable in under 30 seconds; entries appear on the timeline as lifestyle events.

## Why

The `lifestyle_logs` table has existed since the first schema with no UI. Lifestyle context is what future pattern analysis needs ("headaches cluster after poor-sleep weeks") — and it must accumulate for months before it's analyzable, so entry ships now, analysis ships much later. Recording only; coaching is P-003's carefully-designed job.

## Files likely touched

- New lifestyle entry form + list under `src/` (reuse Sprint 1 entry patterns)
- Timeline aggregation (M-002) — lifestyle mapper may already exist; verify
- `supabase/schema.sql` READ-ONLY: the UI fits the existing table, full stop

## Step-by-step implementation plan

1. Read the `lifestyle_logs` table shape; design the form around existing columns only.
2. Quick-tap-first form: sleep quality as 3–4 buttons, activity as a few common options, optional free-text note — date defaults to today; target ≤ 3 interactions for a basic entry.
3. List view per member (recent entries), edit/delete via Sprint 1 patterns with audit logging.
4. Timeline: lifestyle events render with their own icon/label, filterable by the existing type chips.
5. Friendly empty state: one sentence on why lifestyle notes help doctor conversations.

## Acceptance criteria

- [ ] "Slept badly" logged in ≤ 3 interactions from opening the form.
- [ ] Entries on the timeline, dated, filterable as their own type.
- [ ] Edit/delete works with audit rows.
- [ ] Diff contains zero SQL (schema untouched — hard check).
- [ ] 375px clean.

## QA checklist

- [ ] Entry → timeline → detail → edit → delete round-trip.
- [ ] Seeded members unaffected; empty member shows the friendly empty state.
- [ ] Timeline filter chips include lifestyle and behave.
- [ ] Blast-radius + `docs/coder/qa-checklist.md` sections 3–4.

## Safety/privacy notes

No judgment language anywhere — "sleep: poor" is a recording; "you should sleep more" is coaching and forbidden here. Free-text notes pass through the same handling as other user text (rendered as text, never HTML). Lifestyle notes stay out of the doctor summary this mission (a later content decision, not a default).

## What NOT to change

- Schema — the existing table is the contract
- Doctor summary content
- No reminders, streaks, or nudges (companion territory, P-003)
- Gates, no new dependencies

## Suggested commit message

```
feat(lifestyle): quick-entry logs with timeline integration
```

---
*Completion note (fill on done): date · outcome*
