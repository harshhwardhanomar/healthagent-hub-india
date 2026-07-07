Status: Draft
Last updated: 2026-07-07

# M-009: Lab Trends (Basic)

## Goal

Repeated lab values and vitals (HbA1c, lipids, BP, weight, sugar) show small dated trend charts wherever a member has ≥ 3 readings of the same measure.

## Why

Trends beat single readings — "HbA1c 6.4 → 6.7 → 6.9 over 18 months" is what a doctor acts on and what a pile of individual reports hides. Charts stay *basic* deliberately: they show what was measured, never what it means (interpretation is ADR-002 territory).

## Files likely touched

- New small `TrendChart` component (inline SVG preferred — check `package.json` first; strong preference for zero new dependencies)
- Vitals page, lab value detail (M-006), possibly lab report detail
- NOT the printed summary (print stays text — separate decision), NOT schema

## Step-by-step implementation plan

1. Identify trendable measures in seeded data (`lab_observations` by name+unit, `vitals` by type).
2. Build one reusable sparkline-level component: dated points, connecting line, latest value as text beside it (text is authoritative, chart assists).
3. BP handled as paired systolic/diastolic (two lines or paired dots).
4. Apply the ≥ 3 readings rule: fewer → plain text list, no chart, no broken empty chart.
5. Tap/hover a point → value + date.
6. Group by measure name + unit exactly — never merge "HbA1c %" with anything loosely similar (silent unit mismatch = misleading chart).

## Acceptance criteria

- [ ] Seeded HbA1c history renders a dated line; every point matches its `lab_observations` row exactly.
- [ ] BP renders as a sensible pair; weight/sugar as single lines.
- [ ] 1–2 readings → clean text display.
- [ ] No colors, bands, targets, or arrows implying good/bad/normal anywhere.
- [ ] Zero (or one named) new dependency; charts readable at 375px.

## QA checklist

- [ ] Cross-check 10 chart points against database rows.
- [ ] Member with no labs → pages render fine.
- [ ] Report entry (M-007) → new value appears in its trend immediately.
- [ ] Blast-radius + `docs/coder/qa-checklist.md` sections 3–4.

## Safety/privacy notes

The entire safety surface here is *implied interpretation*: no reference ranges, no normal/abnormal coloring, no trend judgment ("improving!"). A red line trending up must look exactly as neutral as one trending down. That restraint is the mission.

## What NOT to change

- Printed summary content (text only, unchanged)
- Schema, gates, existing pages beyond adding the charts
- No charting library unless inline SVG genuinely fails

## Suggested commit message

```
feat(trends): neutral sparkline charts for repeated labs and vitals
```

---
*Completion note (fill on done): date · outcome*
