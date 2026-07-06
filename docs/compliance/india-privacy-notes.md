Status: Draft
Last updated: 2026-07-06

# India Privacy Notes (DPDP Act)

**Why this document:** the app handles health data of Indian residents, so India's **Digital Personal Data Protection Act, 2023 (DPDP Act)** is our reference law. This file keeps a plain-language summary of what matters to us and what we do about it.

> **Not legal advice.** This is a founder's working understanding. Before onboarding anyone outside the family, get a professional legal review.

## Why DPDP and not GDPR/HIPAA

The app is India-only (ADR-003). HIPAA is US law; GDPR is EU law. Designing for three regimes at once is over-engineering. DPDP is the law that actually applies to Indian users' personal data.

## DPDP concepts in plain language

| DPDP term | Plain meaning | Who that is here |
|---|---|---|
| Data Principal | The person the data is about | Each family member |
| Data Fiduciary | Who decides why/how data is processed | The app (the founder's entity, eventually) |
| Consent | Free, specific, informed, unambiguous agreement | Our consent toggles (`/compliance/consent-model.md`) |
| Consent Manager | Registered consent intermediary framework | Not needed at family-POC scale |

## What the DPDP mindset requires — and how we already align

1. **Consent before processing** → per-feature consent toggles in `consents`, checked in the flow (AI Council refuses without consent).
2. **Purpose limitation** — use data only for what was consented → data is used for the family's own record, summary, and (with consent) AI guidance. No analytics, no selling, no sharing.
3. **Data minimization** → we collect only health-relevant structured fields. No location tracking, no contacts, no advertising identifiers.
4. **Security safeguards** → RLS on every table, private photo bucket, signed URLs, secrets hygiene (`/architecture/privacy-security.md`).
5. **Children's data needs guardian consent** → the family model *is* guardian-managed; children's profiles are maintained by parents.
6. **Right to erasure/correction** → data can be edited and deleted; a formal user-facing erasure flow is required before public onboarding.
7. **Breach notification duties** → at POC scale: fix, document, inform the family. A formal process is a pre-public requirement.

## Deliberate POC simplifications (and their triggers)

| Simplification | Fine because | Must change when |
|---|---|---|
| No privacy policy page | Users are one consenting family | First outside user |
| No formal DPIA/records of processing | Single household | Public onboarding |
| One household login | All users trust each other | Any non-family user |
| English-only consent text | POC family reads English | Wider rollout (DPDP expects accessible notices) |

## Data residency

Supabase region is Mumbai (`ap-south-1`) — health data stored in India. Not strictly mandated for all data today, but it matches user expectations, simplifies reasoning, and future-proofs against sector rules.

## Standing rule

When in doubt: **collect less, ask consent, write it down here.**
