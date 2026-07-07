Status: Draft
Last updated: 2026-07-07

# M-02 (Sprint 01): Timeline Filters

## Goal

The health timeline can be filtered by event type (symptoms, medicines, labs, vitals, photos, lifestyle, council) and by date range, per member.

## Why

Long histories become unreadable walls; a doctor-bound founder needs "show me labs + symptoms for the last 3 months" in two taps. The timeline is the product's spine (ADR-001) — it must stay usable as data grows.

## Files to read first

Timeline page/components in `src/` · `docs/architecture/health-timeline.md` · `docs/coder/context.md`.

## In scope

- Type filter: toggle chips for each event type; multiple selectable; default = all.
- Date range: presets (1m / 3m / 6m / 1y / all) — presets only, no custom date pickers yet.
- Filters are client-side state on the already-fetched view (POC data volumes are small).
- Filtered-to-empty state: friendly message + one-tap "clear filters."

## Out of scope

New tables or views · server-side pagination · search · saving filter preferences.

## Steps

1. Read how timeline events are currently merged and rendered.
2. Add filter state + chip UI above the timeline.
3. Apply filters in the merge/render layer; keep chronological ordering intact.
4. Add empty-state for over-filtered results.

## Acceptance criteria

- [ ] Filtering to "labs only, 3 months" on seeded member Lakshmi shows exactly her lab events, correct order.
- [ ] Toggling everything off/over-filtering shows the friendly empty state with a clear-filters action.
- [ ] Default view (no filters) is byte-for-byte the current behavior.
- [ ] Works at 375px — chips wrap, no horizontal scroll.

## Safety notes

Read-only mission: no writes, no schema, no safety paths. Diff should touch only timeline UI files.

---
*Completion note (fill on done): date · outcome*
