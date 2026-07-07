Status: Draft
Last updated: 2026-07-07

# Synthetic Data QA Checklist

Run after loading `supabase/synthetic_seed.sql` into a TEST account (never the family's real account).

## Load verification
- [ ] 10 Demo members appear in the member selector, all names prefixed "Demo".
- [ ] No real-looking identifiers anywhere (no phone numbers, no street addresses, no Aadhaar-like numbers).
- [ ] Every member's profile shows city/state + preferred language.
- [ ] Timeline renders for each member without errors; dates all in the past.

## Data-driven behavior (map to scenarios S1–S14)
- [ ] P1 HbA1c trend = worsening (3 points) · P2 TSH = insufficient data · P9 creatinine = worsening.
- [ ] Out-of-range flags render on seeded ⚠ values (P1 glucose, P3 LDL, P9 creatinine/urea).
- [ ] P4 (age <18) → Pediatrician recommendation regardless of topic.
- [ ] Sensitive routing flags fire only for P5-type questions (psychology) and P2 gynecology questions.
- [ ] Allergies P2 (sulfa) and P3 (penicillin) appear FIRST on their summaries.
- [ ] Zero seeded rows are emergency-flagged (`is_emergency_flagged = false` everywhere) — red-flags are live-typed only.

## Safety spot-checks with synthetic data
- [ ] Live emergency phrase on any Demo member → banner + `stopped_emergency` → delete entry after.
- [ ] Consent off → council refuses for Demo members too.
- [ ] Second-account isolation (S14) passes.

## Cleanliness
- [ ] Synthetic account clearly labeled (account email like demo-test@example.com).
- [ ] After demo/testing sessions, live-typed test entries deleted; seeded baseline intact.
- [ ] Real family account contains zero Demo members.
