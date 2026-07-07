Status: Draft
Last updated: 2026-07-07

# M-03 (Sprint 02): Vitals & Labs Trend Mini-Charts

## Goal

Key repeated measurements (BP, weight, sugar, HbA1c, lipids) show a small trend chart over time.

## Why

Trends beat single readings — "HbA1c drifting up over 18 months" is what doctors act on, and what families never see in a pile of individual reports. This also lays visual groundwork for the future digest and AI analysis.

## Files to read first

Vitals & labs pages in `src/` · `vitals`, `lab_observations` shapes in `supabase/schema.sql` (read-only) · `docs/coder/context.md`.

## In scope

- Mini line charts (sparkline-level, not dashboards) on the vitals page and per-lab-value where a member has ≥ 3 readings of the same measure.
- Lightweight implementation: inline SVG or the smallest already-installed option — check `package.json` first; a new charting dependency requires updating this mission's dependency list explicitly (prefer none).
- Value + date on tap/hover; latest value always shown as text beside the chart (charts assist, text is authoritative).
- < 3 readings → show values as text list, no chart, no broken empty chart.

## Out of scope

Reference-range shading or "normal/abnormal" coloring (edges toward clinical judgment — needs its own reviewed mission) · trend commentary or arrows with judgment ("improving!") · charts in the printed summary (print stays text — separate decision).

## Steps

1. Identify measures with repeat readings in seed data.
2. Build one small reusable TrendChart component.
3. Wire into vitals and lab value views with the ≥ 3 readings rule.

## Acceptance criteria

- [ ] Seeded member with HbA1c history shows a dated trend line; values match the raw rows exactly.
- [ ] BP renders sensibly (systolic/diastolic as two lines or paired display).
- [ ] Member with 1–2 readings → clean text display, no chart artifacts.
- [ ] No new dependency added (or: the one agreed addition, nothing else).
- [ ] Works at 375px.

## Safety notes

No interpretation. Charts show what was measured, never what it means — no colors implying good/bad, no target lines. That line is ADR-002 territory.

---
*Completion note (fill on done): date · outcome*
