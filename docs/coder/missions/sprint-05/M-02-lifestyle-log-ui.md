Status: Draft
Last updated: 2026-07-07

# M-02 (Sprint 05): Lifestyle Log UI

## Goal

Family members can log sleep, diet notes, and activity in under 30 seconds; entries appear on the timeline.

## Why

The `lifestyle_logs` table has existed since the schema was created but has no UI — the roadmap always planned it ("lifestyle log UI (table already exists)"). Lifestyle context is what makes future pattern analysis meaningful ("headaches cluster after poor-sleep weeks"), and it must accumulate for months before it's analyzable — so the entry UI ships now, analysis ships much later.

## Files to read first

`lifestyle_logs` shape in `supabase/schema.sql` (read-only — UI fits the existing table) · symptom entry flow (M-01 Sprint 01 patterns to reuse) · timeline merge layer.

## In scope

- Entry form matching the existing table columns: quick-tap options where possible (sleep quality as 3–4 buttons, not an essay).
- Even faster than symptom entry: target under 30 seconds; optional note field only.
- Entries appear on the timeline as lifestyle events (type filter from Sprint 01 M-02 already anticipates them).
- Light presence in the doctor summary only if trivially fitting ("Lifestyle notes: sleep issues logged 8 times this month") — otherwise skip summary integration entirely this mission.

## Out of scope

**Schema changes — the UI fits the existing table, full stop.** Analysis, correlations, charts (needs months of data) · reminders/streaks (companion territory, P-003) · wearable import (parked).

## Steps

1. Read the table shape; design the minimal form around it.
2. Build entry + list views, reusing Sprint 01 entry patterns.
3. Add to timeline merge with its own event styling.

## Acceptance criteria

- [ ] Logging "slept badly" ≤ 3 interactions from opening the form.
- [ ] Entries render on the timeline, correctly dated and filterable.
- [ ] Table schema untouched (diff contains no SQL).
- [ ] Empty state explains why lifestyle logging is worth it, in one friendly sentence.

## Safety notes

No judgment language anywhere ("bad habits", "you should sleep more") — recording, not coaching. Coaching is P-003's carefully-designed job, later.

---
*Completion note (fill on done): date · outcome*
