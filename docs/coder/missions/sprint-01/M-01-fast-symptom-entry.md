Status: Draft
Last updated: 2026-07-07

# M-01 (Sprint 01): Fast Symptom Entry

## Goal

Logging a symptom for a family member takes under 60 seconds end-to-end, including recently-used shortcuts.

## Why

Friction, not motivation, kills logging habits — and everything (timeline, summary, future AI) depends on data actually being entered. This is the highest-leverage POC mission.

## Files to read first

`src/` symptom tracker page + form components · `docs/coder/context.md` · `symptoms` table shape in `supabase/schema.sql` (read-only).

## In scope

- "Recent symptoms" quick-pick: last 5 distinct symptom names for this member, one tap to prefill.
- Sensible defaults: date = today, severity preselected to the member's most common recent value.
- Reduce required fields to the true minimum (name, date, severity); everything else optional and collapsed.
- Submit → brief confirmation → form resets ready for next entry.

## Out of scope

Voice entry · schema changes · emergency scan logic (it stays exactly as is, running on entry) · other entry forms.

## Steps

1. Read the current entry flow; time it mentally against 60 seconds.
2. Add recents query (existing member's symptoms, distinct, latest 5).
3. Restructure form: required trio on top, optional fields collapsed.
4. Verify emergency scanning still fires on the same entry path.

## Acceptance criteria

- [ ] Logging a repeat symptom (e.g., "headache" again): ≤ 4 interactions from opening the form.
- [ ] New symptom for a fresh member (no recents): form still works, no broken empty state.
- [ ] Red-flag phrase entered → emergency banner exactly as before.
- [ ] Works at 375px.

## Safety notes

Do not touch `emergency.ts`. The entry path must still pass every new entry through the existing scan.

---
*Completion note (fill on done): date · outcome*
