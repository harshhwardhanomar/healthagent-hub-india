Status: Draft
Last updated: 2026-07-07

# M-006: Health Vault Detail Pages

## Goal

Every vault record type (symptom, medicine, allergy, lab report, vital, lifestyle log) has a proper detail view: full fields, linked items, edit/delete actions.

## Why

Lists show that data exists; details make it *usable* — "which lab did this HbA1c come from?", "what reaction did the penicillin cause?". Detail pages also give edit/delete (Sprint 1 flows) a natural home and complete the vault's promise: nothing recorded is ever hard to find again (ADR-004's structured-data value made visible).

## Files likely touched

- New/expanded detail routes + components per record type under `src/`
- List components (tap-through wiring)
- NOT schema, NOT gates, NOT storage policies

## Step-by-step implementation plan

1. Inventory which types already have details vs. bare lists; fill gaps only.
2. One shared detail-page pattern: title, date, all recorded fields (labeled, plain language), linked items, edit/delete actions, back to list/timeline.
3. Per-type linked items: symptom → its photos + council sessions that referenced the period; lab report → its `lab_observations` values; medicine → active/stopped status prominent.
4. Wire timeline event cards (M-001) to open the matching detail page.
5. Empty/optional fields render as "—" with labels visible (structure teaches what *can* be recorded).

## Acceptance criteria

- [ ] Every record type: list → detail → edit → back works on seeded data.
- [ ] Lab report detail shows all its values with units and dates.
- [ ] Symptom detail shows linked photos (signed URLs) when present.
- [ ] Timeline card tap lands on the correct record's detail.
- [ ] All usable at 375px.

## QA checklist

- [ ] Deep-link to a detail URL while logged out → redirected to login.
- [ ] Detail of member A never reachable while viewing member B (scoping check).
- [ ] Delete from detail → confirmation → gone from list + timeline; audit row written.
- [ ] Blast-radius: summary, entry, council unaffected.
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

Detail URLs must carry record ids only — never health data in the path or query string (URLs leak into history/logs). RLS remains the access enforcement; the UI scoping check is belt-and-suspenders, not the lock.

## What NOT to change

- Schema, RLS, storage policies
- Entry forms (reuse for edit; don't redesign)
- No new dependencies

## Suggested commit message

```
feat(vault): detail pages for all record types with linked items
```

---
*Completion note (fill on done): date · outcome*
