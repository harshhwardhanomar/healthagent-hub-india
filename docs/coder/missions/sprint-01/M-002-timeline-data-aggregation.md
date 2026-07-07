Status: Draft
Last updated: 2026-07-07

# M-002: Timeline Data Aggregation Layer

## Goal

One clean, tested aggregation function turns all vault tables into a single, correctly ordered event list per member — the data spine M-001's view renders.

## Why

The timeline is a **derived view, never a copy** (`/docs/architecture/health-timeline.md`) — a duplicate table would drift from the truth. That only works if the merge layer is complete (all 7 event types), correct (dates, member scoping), and stable (deterministic ordering). Bugs here poison the timeline, the summary, and future AI context silently.

## Files likely touched

- The data-fetching/merge code the timeline page uses (likely a lib/hook under `src/`)
- A small shared `TimelineEvent` type definition
- NOT `supabase/schema.sql` (no new tables — that's the whole point), NOT `emergency.ts`

## Step-by-step implementation plan

1. Locate the current merge logic; list which tables it reads today vs. the full set: `symptoms`, `medications` (start and stop as separate events), `lab_reports` (+ values from `lab_observations`), `vitals`, `symptom_photos`, `lifestyle_logs`, `council_sessions`.
2. Define one `TimelineEvent` shape: `{ id, memberId, type, date, title, detail, sourceTable, sourceId }`.
3. Write per-table mappers to that shape; medication entries with an end date emit both a start and a stop event.
4. Merge + sort: date descending, with a deterministic tiebreak (type, then id) so re-renders never reorder.
5. Scope every query per member via existing RLS-respecting client patterns.
6. Handle bad data gracefully: null dates go to a visible "undated" bucket at the bottom (an undated health fact is an entry-flow bug we want to *see*, not hide).

## Acceptance criteria

- [ ] All 7 event types appear for a seeded member with data in every table; spot-check 3 events per type against raw rows (date, member, content).
- [ ] A medication with start and end dates produces two events.
- [ ] Sort order stable across reloads (same input → same output).
- [ ] Member switch never leaks another member's events.
- [ ] Empty member → empty array, no errors.

## QA checklist

- [ ] Timeline view (M-001) renders identically or better after the swap.
- [ ] Doctor summary still generates (it may share fetch patterns).
- [ ] Console free of errors on all seeded members.
- [ ] Two-account RLS spot-check if any query changed shape.
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

Queries stay on the authenticated Supabase client — RLS is the enforcement layer. No health data in any console/log output added for debugging (remove before done). `council_sessions` events show that a session happened + status; never render session *content* on the timeline (sensitive-session groundwork).

## What NOT to change

- No new tables, views, or SQL — aggregation is client/server code over existing tables
- No caching layers or state libraries
- `emergency.ts`, consent logic, storage policies
- The visual components (M-001 owns those)

## Suggested commit message

```
refactor(timeline): unified event aggregation across all vault tables
```

---
*Completion note (fill on done): date · outcome*
