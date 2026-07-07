Status: Draft — founder-requested 2026-07-08; implementation gated on the real-LLM phase
Last updated: 2026-07-08

# M-021b: Report Upload (PDF/Photo) → Extraction → User Cross-Check

## Founder requirement (verbatim intent)
Upload a PDF or photo of a medical document; the system extracts the data and stores it structured — **after cross-checking with the user.**

## Why this is the right design
The cross-check requirement is exactly ADR-004's rule: extracted values feeding health records without human confirmation is the risk we refuse. The flow: upload → extraction draft → **side-by-side review screen (image vs. editable extracted fields)** → user corrects/confirms each value → only then saved as `lab_reports` + `lab_observations` → source file attached for the doctor's verification.

## Why not today (honest gating)
Real extraction needs OCR/vision AI. Current rules: no paid APIs (M-024 plan), and health documents leaving our boundary require a **new consent scope** + provider terms review (no-training, retention, India residency). Client-side OCR (tesseract.js) is a heavy dependency with poor Hindi-report accuracy — not worth it as a stopgap. **This mission implements when M-016/M-017 (LLM door) land**, using the same single-route architecture: file → server → vision-capable model → draft values → review UI.

## What CAN ship earlier (pre-mission, if founder wants it)
Upload-and-attach without extraction: store the PDF/photo in private storage linked to a manually-entered report, with a split-screen "view document while typing values" entry page — 80% of the friction relief, zero AI risk. Say the word and this becomes its own small mission.

## Implementation steps (when unlocked)
1. New consent scope `report_extraction` (consent-model rule: new data flow → new scope) shown before first use.
2. Private `report-files` storage handling via existing bucket patterns (or the same bucket with a `reports/` prefix — decide with RLS review); PDF + image accepted, size-capped, client-compressed images.
3. Server route (single door, M-016 pattern): file → model → draft `{report_name, lab_name, report_date, observations[{test,value,unit,range}]}` — schema-validated (M-019 pattern), never auto-saved.
4. Cross-check UI: document on the left, editable draft on the right; every value must be visually confirmable; "confirm & save" writes report + values + attaches the file; unconfirmed drafts expire.
5. Quality gates: extraction output passes the QC layer (no interpretation text allowed); token/cost logging (M-020).

## Acceptance criteria
- [ ] Nothing is ever saved without explicit per-value user confirmation on the review screen
- [ ] Consent scope enforced server-side before any model call; file never sent without it
- [ ] Wrong extraction is correctable inline; corrected values save cleanly
- [ ] Source file viewable from the report detail afterwards (signed URL)
- [ ] Works with a photographed paper report AND a lab PDF

## What not to change
Manual entry stays available (extraction assists, never replaces) · no interpretation of values (ADR-002) · no third-party service without the M-024 go/no-go criteria met.

## Suggested commit message
```
feat(labs): report upload with AI extraction and mandatory user cross-check
```
