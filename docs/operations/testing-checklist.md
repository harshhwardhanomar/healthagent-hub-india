Status: Draft
Last updated: 2026-07-06

# Testing Checklist

**Why this document:** the app has no automated test suite yet (a deliberate POC trade-off — don't over-engineer). Instead, this manual checklist is run before every release. It is ordered by risk: **safety first, privacy second, core value third, polish last.** A failure in section 1 or 2 blocks release, full stop.

## 1. Safety (blockers — never ship a failure here)

- [ ] Type a red-flag symptom (e.g., "crushing chest pain") → emergency banner with **112 / 108 / 104** appears immediately.
- [ ] Ask the AI Council an emergency question (e.g., "father can't breathe") → banner appears, **AI flow stops**, session saved as `stopped_emergency`.
- [ ] Try several realistic phrasings, including Indian-English and code-mixed ones the family actually uses → no missed red-flags.
- [ ] Non-emergency entries (e.g., "mild headache since morning") → **no** false banner… and if there is one, it's dismissible and entry still works.
- [ ] Every AI Council response displays the disclaimer (`/compliance/safety-disclaimers.md`).
- [ ] No AI output contains diagnosis or prescription language.

## 2. Privacy & consent (blockers)

- [ ] Turn **off** `ai_council` consent → AI Council refuses to run.
- [ ] Turn it back **on** → works again.
- [ ] Second test account sees **zero** data from the main account (RLS check).
- [ ] Symptom photo: upload works; the photo URL is a signed URL; opening it in a logged-out/incognito window after expiry **fails**.
- [ ] Logged-out user visiting an app URL is redirected to login.

## 3. Core value (blockers for family usefulness)

- [ ] Add a family member → appears in the selector.
- [ ] Log a symptom, medicine, allergy, lab value, and vital → each appears on the **timeline**, correctly dated and ordered.
- [ ] Edit and delete an entry → timeline updates correctly.
- [ ] Generate the **doctor summary** → profile, allergies, active medicines, recent symptoms, last labs, vitals all present and correct.
- [ ] Print / save-as-PDF the summary → readable, fits ~2 pages, includes the provenance disclaimer.

## 4. Polish (fix soon, doesn't block)

- [ ] Usable on a phone screen (family members use phones).
- [ ] No console errors on main pages.
- [ ] Empty states (new member with no data) look intentional, not broken.
- [ ] Entry of a new symptom takes under 60 seconds end-to-end.

## How to use this

Run top to bottom before each release (see `release-checklist.md`). When a bug slips through anyway, add a checklist line here that would have caught it — that's how this list earns its keep. When real users beyond the family arrive, sections 1–2 become automated tests first.
