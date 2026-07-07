Status: Draft
Last updated: 2026-07-07

# M-025: Doctor Summary — Bilingual

## Goal

The printed doctor summary supports bilingual presentation: clinical content stays English (doctor-readable everywhere in India), while section headings and the provenance disclaimer can render bilingually (English + Hindi) — chosen at print time.

## Why

Two readers, one document: the doctor (any Indian doctor reads English clinical shorthand) and the family member holding it in the waiting room, who may read Hindi. Bilingual *headings* let a Hindi-reading parent navigate their own health document with dignity — without making the clinical content ambiguous. The disclaimer goes bilingual because the family member is precisely who must understand the document's provenance.

## Files likely touched

- Doctor summary page + print flow (M-003/M-004 work — both must be complete first)
- `src/lib/i18n/` dictionaries (M-022): `summary.*` bilingual heading entries
- Print-time option UI (a toggle on the summary screen, default from UI language)
- NOT summary data assembly, NOT schema, NOT archive logic

## Step-by-step implementation plan

1. Decide rendering rule (encode it, don't debate it per section): **clinical values, medicine names, units, dates = English always.** Section headings = "Allergies / एलर्जी" style bilingual pairs when bilingual mode is on. Free-text family-entered notes render as entered (never machine-translated).
2. Print-time toggle: "Print with Hindi headings" — default ON when UI language is `hi` or `hinglish`, always changeable before printing.
3. Bilingual heading entries in the dictionaries; founder-reviewed like `safety.*` strings (a mistranslated "Allergies" heading on a medical document is a real hazard — treat summary headings as safety-tier).
4. Bilingual provenance disclaimer: English text + reviewed Hindi text, both printed in bilingual mode.
5. Layout pass: bilingual headings cost vertical space — verify the ≤ 2-page A4 target still holds with seeded data; if a member's data forces page 3, that's acceptable, split cleanly.
6. Archive note: `doctor_summaries` rows record which mode was printed (within existing fields/patterns if possible; else note the gap — no ad-hoc schema change).

## Acceptance criteria

- [ ] Bilingual print of Lakshmi's summary: every section heading bilingual, all values/medicines/dates English, disclaimer in both languages.
- [ ] English-only mode → byte-identical to M-004's output (no regression).
- [ ] ≤ 2 A4 pages for seeded members in bilingual mode (page breaks still clean).
- [ ] Toggle defaults follow UI language; manual override works.
- [ ] Hindi heading strings carry review sign-offs.

## QA checklist

- [ ] Print preview both modes, all three seeded members + empty member.
- [ ] Allergies prominence (M-003) preserved in bilingual layout.
- [ ] Devanagari renders correctly in print preview AND in a saved PDF opened fresh (font embedding check).
- [ ] On-screen summary unaffected; archive row still written.
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

Clinical ambiguity is the hazard: nothing a doctor acts on (drug names, doses, values, dates) is ever translated or dual-rendered — one authoritative English form. The bilingual disclaimer must carry identical meaning in both languages (founder-reviewed). Printed pages remain health data — same handling rules as M-004.

## What NOT to change

- Summary content, order, or data sources (M-003 owns content)
- No machine translation of any user-entered text
- English disclaimer wording (compliance docs own it)
- Schema, gates

## Suggested commit message

```
feat(summary): optional bilingual headings and disclaimer for printed summary
```

---
*Completion note (fill on done): date · outcome · headings reviewed by/on*
