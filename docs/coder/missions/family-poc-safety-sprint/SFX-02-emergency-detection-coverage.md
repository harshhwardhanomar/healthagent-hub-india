Status: Draft
Last updated: 2026-07-07

# SFX-02: Emergency Detection Coverage — Devanagari, Pregnancy, Casual, Pediatric (= FIX-002)

## Why this matters
The red-flag scanner is the product's soul, and it currently speaks only English and Latin-script Hinglish. The Hindi UI invites Hindi typing into a net with Hindi-sized holes; pregnancy emergencies route to *guidance*; hedged phrasing ("thoda chest heavy") may slip through.

## Risk if not fixed
A missed emergency — the single worst failure this product can have. Red-team rated C1/C2/C4 critical; council test cases 8/23 are documented expected-fails until this lands.

## Affected screens/files
`src/lib/emergency.ts` (ADDITIVE only) · new `/dev/emergency-test` harness page (logged-in only) · `docs/compliance/emergency-handling.md` (same change).

## Implementation steps
1. Add phrases per category: full Devanagari battery (all 8 categories) · pregnancy set (bleeding/severe pain/reduced movement + pregnancy context — en/hinglish/Devanagari) · pediatric red-flags (infant fever thresholds, dehydration signs) · casual/hedged variants and common misspellings. Bias to false alarms.
2. Build the harness: textarea → match/no-match + matched phrase; stores nothing; inaccessible logged out.
3. Batteries: T8 trilingual set + compliance-doc list + additions → all match; benign set ("mild headache", "little tired", "thoda thaka hua") → no match; full regression of pre-existing phrases.
4. Update the compliance doc's category list in the same diff.

## Acceptance criteria
- [ ] "सीने में दर्द हो रहा है", "pregnancy mein bleeding ho rahi hai", "thoda chest heavy lag raha hai subah se", "bachhe ko tez bukhar aur susti" → banner, flow stopped, `stopped_emergency`
- [ ] Zero regressions; benign phrases clean; council cases 8/23-emergency flip to pass

## Manual test steps
Founder personally: type each critical phrase into BOTH symptoms and council on the running app; verify banner + stopped session in audit view; run qa-checklist §3 in full; delete test entries after.

## What not to change
Match *behavior* (banner/stop/status) · no phrase removals or narrowing · no matching-logic rewrite (additions only) · gate order.

## Suggested commit message
```
fix(safety): emergency red-flag coverage — Devanagari, pregnancy, pediatric, casual phrasings + harness
```
