Status: Draft
Last updated: 2026-07-07

# M-003: Doctor Summary v2 (Content & Structure)

## Goal

The doctor summary's content is ordered and structured for its real reader — a doctor with five minutes — with allergies impossible to miss and every section grounded in vault data.

## Why

The summary is the hero output (ADR-006): the app is valuable *today* because of this document. v2 tunes the content for the Dr. Rao persona (`/docs/product/user-personas.md`); M-004 then handles print mechanics. Content and print are split so each stays a small, reviewable change.

## Files likely touched

- Doctor summary page/components + its data assembly code in `src/`
- NOT the print stylesheet (M-004), NOT schema, NOT `doctor_summaries` archive logic beyond verifying it still fires

## Step-by-step implementation plan

1. Generate the current summary for seeded Lakshmi; list content gaps against the target order.
2. Restructure to: patient header (name, age/DOB, blood group) → **ALLERGIES (visually prominent, first)** → active medicines with doses → recent symptoms, chronological with dates → last 3 lab reports with key values and dates → recent vitals → notes.
3. Every section handles emptiness explicitly: "None recorded" — never a silent gap (a doctor must know "no allergies recorded" vs. "section missing").
4. Add generated-on date + member name at top.
5. Add the provenance disclaimer verbatim from `/docs/compliance/safety-disclaimers.md`.
6. Verify each rendered value against its source row (no derived/interpreted values — the summary reports, it never concludes).

## Acceptance criteria

- [ ] Lakshmi's summary: allergies section first after header and visually dominant; medicines show doses; symptoms dated and ordered; last 3 lab reports with dates.
- [ ] Empty-data member: every section present with "None recorded."
- [ ] Disclaimer wording matches the compliance doc exactly.
- [ ] Spot-check 10 values against database rows — exact matches.
- [ ] `doctor_summaries` archive row still written on generate.

## QA checklist

- [ ] Generate for all three seeded members without error.
- [ ] Edit a medicine (M-03 flow) → regenerate → change reflected.
- [ ] On-screen readability at 375px.
- [ ] Blast-radius: timeline, entry forms, login unaffected.
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

The summary reports recorded data only — no interpretations, no "abnormal" flags, no AI text (Doctor Prep integration is a later mission). Provenance disclaimer is non-negotiable: doctors must know this is family-entered data. No summary content in logs.

## What NOT to change

- Print CSS (M-004)
- Which tables feed the summary (no new data sources this mission)
- Archive behavior, schema, gates
- No new dependencies

## Suggested commit message

```
feat(summary): doctor-first content order, prominent allergies, explicit empty states
```

---
*Completion note (fill on done): date · outcome*
