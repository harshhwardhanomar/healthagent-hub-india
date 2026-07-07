Status: Draft
Last updated: 2026-07-07

# M-001: Health Timeline (View & Usability)

## Goal

The timeline page is the best screen in the app: every event type readable at a glance, filterable by type and date range, per member, phone-first.

## Why

Timeline-first is the product's core decision (ADR-001) — doctors and families understand health chronologically, and connections between events (medicine change → new symptom) are where the medical value lives. Today the timeline exists; this mission makes it *good*.

## Files likely touched

- Timeline page + components under `src/` (locate via the route for the timeline screen)
- Possibly small shared UI components (event cards, filter chips)
- NOT `src/lib/emergency.ts`, NOT `supabase/schema.sql`

## Step-by-step implementation plan

1. Read the current timeline page and how it receives events (if the merge layer needs work, pause — that's M-002; this mission assumes events arrive correctly).
2. Design event cards per type: icon/label per type (symptom, medicine start/stop, lab report, vital, photo, lifestyle, council session), date prominent, one-line detail, tap → detail.
3. Add filter chips: one per event type, multi-select, default all on.
4. Add date-range presets: 1m / 3m / 6m / 1y / all (no custom pickers).
5. Add day/month grouping headers so long histories scan visually.
6. Design the two empty states: new member (friendly "start logging" prompt) and over-filtered (message + one-tap clear filters).
7. Verify photo thumbnails still load via signed URLs.

## Acceptance criteria

- [ ] All seven event types render distinctly and correctly dated for seeded member Lakshmi.
- [ ] "Labs only, last 3 months" reachable in ≤ 3 taps; result exactly matches her lab rows.
- [ ] Chronological order correct across types (verify against raw table dates).
- [ ] Both empty states present and intentional-looking.
- [ ] No horizontal scroll at 375px; filter chips wrap.

## QA checklist

- [ ] Seeded members (Aravind, Lakshmi, Diya) each render without errors.
- [ ] Filters on/off return to identical default view.
- [ ] Photo thumbnail opens via signed URL; fails in logged-out incognito.
- [ ] Blast-radius: symptom entry, doctor summary, login still work.
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

Read-only mission — no writes, no new queries beyond existing per-member patterns (RLS-scoped). Timeline must never show another member's events (member scoping verified). Photos remain signed-URL only.

## What NOT to change

- The merge/aggregation layer (M-002's job — if it's broken, stop and do M-002 first)
- `emergency.ts`, consent logic, schema, any Supabase policy
- Entry forms, summary page
- No new dependencies

## Suggested commit message

```
feat(timeline): readable event cards, type/date filters, empty states
```

---
*Completion note (fill on done): date · outcome*
