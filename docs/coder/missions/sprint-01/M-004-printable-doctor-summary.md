Status: Draft
Last updated: 2026-07-07

# M-004: Printable Doctor Summary

## Goal

Browser print → save-as-PDF produces a clean ~2-page A4 document: no app chrome, sensible page breaks, footer with member name + date on every page.

## Why

Doctors receive paper or PDF, not app screens — print quality *is* product quality for the hero output (ADR-006). Browser print remains the mechanism (no server-side PDF): zero new dependencies, works today, fits the don't-over-engineer principle.

## Files likely touched

- Print stylesheet (`@media print` rules) for the summary page
- Minor summary layout tweaks where print requires them
- NOT summary content/order (M-003 — must be completed first), NOT schema

## Step-by-step implementation plan

1. Complete M-003 first; print-preview its output and list defects (nav visible? tables split mid-row? gray text?).
2. Print stylesheet: hide all app chrome/nav/buttons; black-on-white; readable serif-or-system sizing for A4.
3. Page-break control: `break-inside: avoid` on section blocks and table rows; allergies + medicines must land on page 1.
4. Repeating footer (or header): member name + generated date on every printed page (`position: fixed` print pattern or table-header trick).
5. Disclaimer anchored at the document end, never orphaned alone on a blank page if avoidable.
6. Test print preview in Chrome (family default) at A4; spot-check "save as PDF" output file.

## Acceptance criteria

- [ ] Lakshmi's summary prints ≤ 2 A4 pages, allergies + active medicines fully on page 1.
- [ ] Zero app chrome in print preview; no interactive elements visible.
- [ ] No table row split across a page break in seeded-data tests.
- [ ] Member name + date visible on every page of a multi-page print.
- [ ] Saved PDF opens correctly and is readable at 100% zoom.

## QA checklist

- [ ] Print preview for all three seeded members + one empty-data member.
- [ ] On-screen view unchanged (print CSS leaks nothing to screen).
- [ ] Regenerate → archive row in `doctor_summaries` still written.
- [ ] Blast-radius: timeline, entry, login fine.
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

The printed page is health data leaving the app — the provenance disclaimer must survive printing on every copy. No URL/query-string data in printed headers (browser print headers show URLs — verify the URL carries no health data; route should be a clean path).

## What NOT to change

- Content order or sections (M-003 owns content)
- No server-side PDF generation, no new dependencies
- Archive logic, gates, schema

## Suggested commit message

```
feat(summary): print stylesheet — A4 layout, page breaks, per-page footer
```

---
*Completion note (fill on done): date · outcome*
