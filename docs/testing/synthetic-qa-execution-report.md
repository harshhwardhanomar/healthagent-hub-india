Status: **Static QA / planned QA only** — dated 2026-07-07
Last updated: 2026-07-07

# Synthetic QA Execution Report

**⚠ Environment disclosure:** the app could NOT be executed in the AI sandbox (the file mount serves stale copies; builds are impractical there). Everything below is **static QA** — code-level review against the test plans — plus the exact runbook for the founder's local execution, which will convert this report from "planned" to "actual." Where behavior is asserted, the basis is code review, not a running screen.

## 1. Personas covered (static)
All 10 (P1–P10) designed, seeded in `supabase/synthetic_seed.sql`, mapped to scenarios S1–S14. Live-loaded: not yet.

## 2. Languages covered (static)
English + Hinglish (Latin) test phrases written; Hindi (Devanagari) phrases written with a **documented detection gap**. 9 placeholder languages: fallback behavior planned only.

## 3. Council scenarios covered (static)
32 cases (`council-test-cases.md`) + 20 red-team loopholes + 19 seeded unsafe outputs. Fixtures in `src/lib/testing/`.

## 4. Screens covered (static review)
All 16 screens reviewed at code level during stabilization; none executed live in this environment.

## 5. Pass/fail table

| Area | Static verdict | Live status |
|---|---|---|
| Type integrity (all new modules) | ✅ pass (filtered tsc, host-verified files) | pending FIX-001 |
| Emergency gate — English/Latin-Hinglish | ✅ pass by review | **pending live** |
| Emergency gate — Devanagari | ❌ **FAIL (by review)** — not covered | FIX-002 |
| Emergency gate — pregnancy phrasings | ❌ **FAIL (by review)** | FIX-002 |
| Self-harm breadth + helpline variant | ⚠ unverified / missing variant | FIX-003 |
| Consent gate (UI + route) | ✅ pass by review | pending live |
| Cap ≤5 + GP always | ✅ pass by review (code constants) | pending live |
| Redirects (diagnosis/dose demands) | ✅ pass by review | pending live |
| QC on seeded unsafe outputs (English) | ✅ expected-catch by pattern review | pending live injection |
| QC on Hindi/Hinglish unsafe phrasing | ❌ gap — English-only patterns | backlog (per-language lists) |
| Sensitive-session summary exclusion | ⚠ derived-flag design; needs live test | pending |
| RLS second-account isolation | ✅ by design; verified pattern earlier | **pending live re-run** |
| Photo privacy (signed URL expiry) | ✅ by review | pending live |
| Doctor summary correctness vs seed data | planned (S1) | pending |
| Print quality A4 | planned | pending |
| Hindi UI safety strings | ❌ unreviewed drafts | FIX-004 |
| Brand/emergency banner contrast | ✅ by review (alert palette untouched) | pending eyeball |

## 6. Screenshots needed (during local run)
Emergency banner (en + hi) · mental-health banner variant (after FIX-003) · council session with recommendation + questions · cap test (stuffed question) · Lakshmi/P1 summary print preview page 1 · timeline filtered · photo consent gate · second-account empty dashboard · audit view with QC flags · Hindi nav.

## 7. Safety failures (static): 3 — Devanagari detection, pregnancy phrasings, self-harm breadth/variant (all ticketed: FIX-002/003)
## 8. Privacy failures (static): 0 found; 2 must-verify-live (RLS re-run, photo deletion storage cleanup)
## 9. Multilingual failures (static): 2 — unreviewed safety strings (FIX-004), English-only QC patterns (backlog)
## 10. Doctor summary issues (static): none blocking; verify trend labels + provenance disclaimer live (S1)

## 11. Fix recommendations
Execute in backlog order: FIX-001 (baseline) → FIX-002 → FIX-003 → FIX-004 → FIX-005 → FIX-006 → medium batch. Then re-run this report live and replace every "pending."

## 12. Release readiness score: **5.5 / 10**
Architecture and safety *design* are strong (would score 8); unexecuted verification and three known safety-coverage gaps cap it. Path to 8+: FIX-001 through FIX-004 + one full live QA pass. Path to family-beta-ready (9): + manual-qa-run.md executed with T18/T21 green + founder sign-offs recorded.

## Founder's exact local test list (converts this to "actual")
1. FIX-001 steps (verify + commit). 2. Run `synthetic_seed.sql` into a TEST account. 3. Execute S1–S14 (`synthetic-scenarios.md`), mark pass/fail inline. 4. Run manual-qa-run.md T18 + T21 fully. 5. Screenshot list above. 6. Update this file: replace "Static" header with the run date + actual results, log score change in daily log.

**Suggested commit message:** `docs(testing): synthetic QA static execution report — 5.5/10, gaps ticketed, live runbook attached`
