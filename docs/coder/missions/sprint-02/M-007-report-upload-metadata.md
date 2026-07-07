Status: Draft
Last updated: 2026-07-07

# M-007: Report Upload & Metadata

## Goal

Lab report entry captures clean metadata (lab name, report type, report date) and groups its values properly; a photo of the physical report can be attached for reference.

## Why

Reports are the vault's highest-value, highest-friction records. Good metadata makes the "last 3 labs" section of the doctor summary trustworthy and prepares the ground for the future report-explainer — while the attached photo preserves the original paper's truth for the doctor to verify (family-entered values + source image = honest provenance).

## Files likely touched

- Lab report entry form + report detail (M-006) in `src/`
- Photo attachment via the **existing** private-bucket upload pattern
- Check `supabase/schema.sql` (read-only) for how report photos can link — if no linkage field exists, attachment is deferred (see What NOT to change)

## Step-by-step implementation plan

1. Read the `lab_reports` + `lab_observations` shapes; map form fields to existing columns only.
2. Entry form v2: report date (required), lab name, report type (short fixed list: blood test, urine, imaging, other) — then add values (name, value, unit, per-value date defaulting to report date).
3. Multi-value entry UX: "add another value" without leaving the form (a lipid panel is 4+ values; re-opening the form 4 times kills the habit).
4. Photo attachment: reuse the existing private-storage upload flow IF the schema supports linking a photo to a report; otherwise ship metadata-only and note the schema gap in the completion note for a founder decision.
5. Report detail shows metadata, grouped values, and attachment thumbnail (signed URL).

## Acceptance criteria

- [ ] Entering a 4-value lipid panel: one form session, ≤ 2 minutes.
- [ ] Report detail groups its values; summary's "last 3 labs" shows lab name + date.
- [ ] Attached report photo (if schema permits) is private-bucket, signed-URL, visible on the report detail.
- [ ] Values with units render exactly as entered (no rounding/reformatting).

## QA checklist

- [ ] Seeded HbA1c/lipid reports unaffected by the form changes.
- [ ] Attachment inaccessible logged-out/expired (if implemented).
- [ ] Trend charts (M-009) still receive values correctly.
- [ ] Blast-radius + `docs/coder/qa-checklist.md` sections 3–4.

## Safety/privacy notes

Report photos are health documents — private bucket and signed URLs only, same rules as symptom photos. **No OCR/auto-extraction in this mission**: values are human-entered and human-verified (ADR-004; extraction errors feeding the vault is the risk we refuse).

## What NOT to change

- **Schema:** if photo↔report linkage needs a column, DO NOT add it ad-hoc — record the gap; a dedicated schema mission (with RLS + data-model doc update) handles it
- No new buckets, no public storage, no OCR dependencies
- Gates, existing seeded data

## Suggested commit message

```
feat(labs): report metadata entry, multi-value flow, optional source photo
```

---
*Completion note (fill on done): date · outcome · schema gap found? (yes/no)*
