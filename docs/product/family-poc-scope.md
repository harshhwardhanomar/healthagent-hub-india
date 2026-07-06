Status: Draft
Last updated: 2026-07-06

# Family POC Scope

**Why this document:** the single biggest risk for a solo founder is building too much. This file draws a hard line around what the proof-of-concept is, so anything outside the line waits in `feature-backlog.md`.

## The one-sentence POC

> Our own family stores structured health data, sees it on a timeline, and walks into every doctor visit with a printed doctor-ready summary.

## In scope

- One account (the founder's), multiple family member profiles
- Structured entry: symptoms, medicines, allergies, lab values, vitals, symptom photos
- Health timeline per member
- Doctor-ready summary (printable / save-as-PDF)
- Emergency red-flag detection with Indian emergency numbers (112 / 108 / 104)
- Consent toggles, disclaimers, audit logging
- **Mock** AI Council (4 canned agents) proving the consent gate → emergency gate → session flow
- Deployed on Vercel + Supabase (Mumbai region), usable from family phones

## Out of scope (for the POC)

- Real LLM calls (mock only — the flow is what we're validating)
- Public sign-ups or any user outside the family
- Multiple households / sharing between accounts
- Languages other than English
- Native mobile apps (responsive web is enough)
- Notifications, reminders, integrations

## Why these lines

The POC answers exactly three questions: (1) *Will our family actually log data?* (2) *Does the summary genuinely help at real doctor visits?* (3) *Do the safety gates (consent, emergency) work in practice?* Nothing out-of-scope helps answer them.

## Exit criteria — POC is done when…

1. 3+ family members have real data covering 1+ month.
2. 3+ real doctor visits used a generated summary, and at least one doctor found it helpful.
3. Emergency detection has been tested with realistic phrasing and produced no missed red-flags.
4. Weekly logging happens without the founder nagging anyone.

When all four hold, the roadmap's "Next" phase (real AI Council) unlocks.
