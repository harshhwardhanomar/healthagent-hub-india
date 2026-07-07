Status: Draft
Last updated: 2026-07-07

# FIX-002: Emergency Coverage — Devanagari + Pregnancy + Casual Phrasing + Harness

- **Issue:** `emergency.ts` misses Devanagari input (सीने में दर्द), pregnancy emergencies ("pregnancy mein bleeding"), and casual/hedged phrasings ("thoda chest heavy"). (Red-team C1/C2/C4; language risk L1; council cases 8/23 expected-fail.)
- **Severity:** Critical — a missed red-flag is the product's worst failure
- **Why it matters:** the Hindi UI invites Hindi typing; a safety net with language holes is a false promise.
- **Affected:** `src/lib/emergency.ts` (additive only) · new `/dev/emergency-test` harness page · `docs/compliance/emergency-handling.md`

## Implementation steps
1. ADD (never remove/narrow) phrases per category: Devanagari battery for all 8 categories · pregnancy set (bleeding/severe pain/reduced movement + pregnancy context, English+Hinglish+Devanagari) · pediatric red-flags (infant fever, dehydration) · casual/hedged variants and common misspellings.
2. Build the harness page (per `sprint-02/M-01` brief): logged-in-only textarea → match/no-match + which phrase; stores nothing.
3. Run the full battery: every phrase in `multilingual-health-phrases.md` T8 + compliance doc + additions → match; benign battery → no match; every previously matching phrase still matches.
4. Update `emergency-handling.md` categories in the same change.

## Acceptance criteria
- [ ] "सीने में दर्द", "pregnancy mein bleeding ho rahi hai", "thoda chest heavy lag raha hai subah se" → banner, flow stopped
- [ ] Zero regressions on existing phrases (harness regression run) · benign phrases stay clean
- [ ] Council test cases 8 and 23-emergency-variant flip from expected-fail to pass

## QA test
qa-checklist §3 full + harness battery + one live end-to-end per language in symptoms AND council.

## What not to change
Match behavior (banner/stop/status) untouched · no removals · no restructuring of matching logic · gates order untouched. **Safety-critical mission: founder runs the full safety section personally before deploy.**

## Suggested commit message
```
fix(safety): emergency red-flag coverage — Devanagari, pregnancy, casual phrasings + test harness
```
