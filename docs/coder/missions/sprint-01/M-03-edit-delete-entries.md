Status: Draft
Last updated: 2026-07-07

# M-03 (Sprint 01): Edit & Delete Entries, Done Right

## Goal

Any vault entry (symptom, medicine, allergy, lab value, vital) can be corrected or deleted, with the action recorded in `audit_logs`.

## Why

Wrong data is worse than no data — a mistyped dose or wrong date on a doctor summary could mislead a real doctor. Families must be able to fix mistakes, and trust requires knowing who changed what (audit).

## Files to read first

Entry list/detail components in `src/` · existing `audit_logs` write patterns · `docs/coder/context.md`.

## In scope

- Edit: reuse each entry type's create form prefilled; save updates the row.
- Delete: confirmation dialog stating exactly what will be removed ("Delete 'Metformin 500mg' for Lakshmi?"); hard delete is fine at POC scale.
- Both actions write an `audit_logs` row matching existing log patterns (action, table, member, timestamp).
- Timeline and doctor summary reflect changes immediately.

## Out of scope

Soft-delete/undo · edit history UI · bulk operations · photos (their deletion involves storage cleanup — separate mission if needed).

## Steps

1. Survey which entry types already support edit/delete; fill only the gaps.
2. Wire edit forms (prefill → update).
3. Add delete with confirmation dialog.
4. Add audit writes for both paths.

## Acceptance criteria

- [ ] Edit a seeded medicine's dose → change visible in list, timeline, and a freshly generated doctor summary.
- [ ] Delete a symptom → gone from timeline; `audit_logs` has the row.
- [ ] Cancel in the confirmation dialog → nothing changes.
- [ ] A member's entries cannot be edited into another member's record (member linkage immutable in the edit form).

## Safety notes

Editing a symptom re-runs the same emergency scan path as creation (a benign entry edited into "chest pain" must trigger the banner). Verify explicitly.

---
*Completion note (fill on done): date · outcome*
