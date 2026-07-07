Status: Draft
Last updated: 2026-07-07

# M-01 (Sprint 02): Emergency Phrase Coverage + Test Harness

## Goal

`emergency.ts` catches realistic Indian-English and code-mixed emergency phrasing, and the founder has a private test page to verify coverage in seconds.

## Why

A missed red-flag is the worst failure this product can have (`/docs/compliance/emergency-handling.md`). The current list catches textbook phrases; real families type "seene mein dard ho raha hai" or "bp very high feeling giddy." POC exit requires zero missed red-flags in testing.

**⚠️ This is a safety-critical mission** — the only Sprint 01–02 mission allowed to touch `emergency.ts`. Founder runs the full safety section of `/docs/operations/testing-checklist.md` before deploy.

## Files to read first

`src/lib/emergency.ts` (entire file) · `docs/compliance/emergency-handling.md` · `docs/coder/context.md`.

## In scope

- Expand red-flag phrase coverage: Indian-English variants, common Hinglish transliterations (Latin script), misspellings of critical terms (breathless/breathles, seizure/fits/jhatke).
- Category coverage check against the compliance doc: chest pain, breathlessness, seizures, stroke signs, anaphylaxis, heavy bleeding, unconsciousness, suicidal intent.
- ONLY ADD phrases — never remove or narrow existing ones.
- Private `/dev/emergency-test` page (behind login): textarea → shows match/no-match + which phrase matched. No data stored.

## Out of scope

Changing what happens on a match (banner, flow-stop, `stopped_emergency` — all untouched) · ML/fuzzy matching · Devanagari script (parked; POC family types Latin script).

## Steps

1. Read current phrase list; map against the 8 categories.
2. Draft additions per category (aim: 5–10 realistic variants each); bias toward false alarms over misses.
3. Build the test page.
4. Run every phrase in the compliance doc + additions through the harness.

## Acceptance criteria

- [ ] All 8 categories have Hinglish/Indian-English variants that match.
- [ ] "seene mein dard", "saans nahi aa rahi", "behosh ho gaya", "fits aa rahe hain" → all match.
- [ ] "mild headache since morning", "little tired today" → no match (false-alarm sanity check).
- [ ] Every previously matching phrase still matches (no regressions).
- [ ] Test page inaccessible when logged out.

## Safety notes

Additions only. Any restructuring of matching logic → stop and split into a reviewed mission of its own.

---
*Completion note (fill on done): date · outcome*
