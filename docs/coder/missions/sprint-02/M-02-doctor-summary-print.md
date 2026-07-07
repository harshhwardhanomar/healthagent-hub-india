Status: Draft
Last updated: 2026-07-07

# M-02 (Sprint 02): Doctor Summary Print Quality Pass

## Goal

The printed doctor summary is a clean, dense, ~2-page document a hurried doctor can absorb in two minutes.

## Why

The summary is the hero output (ADR-006) and the thing a real doctor actually judges. Print/PDF quality *is* product quality here. POC exit criterion: at least one doctor finds it helpful.

## Files to read first

Doctor summary page + print styles in `src/` · `docs/adr/ADR-006-doctor-summary-as-core-output.md` · persona "Dr. Rao" in `docs/product/user-personas.md`.

## In scope

- Information order tuned for the reader: patient header (name, age, blood group) → **allergies (visually prominent)** → active medicines with doses → chief complaints/recent symptoms chronological → last 3 lab reports with dates → recent vitals.
- Print stylesheet: no app chrome/nav, black-on-white, readable at A4, sensible page breaks (no table split mid-row where avoidable).
- Provenance disclaimer from `/docs/compliance/safety-disclaimers.md` printed at the bottom — exact wording.
- Generated date + member name on every page (header or footer).

## Out of scope

New data in the summary · share-links · server-side PDF generation (browser print → save-as-PDF remains the mechanism) · archive behavior (`doctor_summaries` writes unchanged).

## Steps

1. Print-preview the current summary for seeded member Lakshmi; list defects.
2. Reorder sections; make allergies impossible to miss.
3. Build/refine the print stylesheet.
4. Verify archive-on-generate still writes to `doctor_summaries`.

## Acceptance criteria

- [ ] Print preview (A4) for Lakshmi: ≤ 2 pages, allergies prominent on page 1, no orphaned table headers.
- [ ] Disclaimer present with exact compliance-doc wording.
- [ ] Member with sparse data → no ugly gaps; sections with no data say "None recorded."
- [ ] On-screen (non-print) view unchanged or improved; `doctor_summaries` archive row still created.

## Safety notes

Wording rule: never soften or omit the provenance disclaimer — doctors must know this is family-entered data.

---
*Completion note (fill on done): date · outcome*
