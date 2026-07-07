Status: Draft — readiness checklist, not legal advice, no compliance claim
Last updated: 2026-07-07

# DPDP Readiness Checklist

Phase key: **F** = should hold for family beta · **P** = required before public beta. Context: `india-privacy-notes.md`.

## Notice
- [ ] F: Consent conversation script covers what/where/who/why (beta plan §5)
- [ ] P: In-app plain-language notice screen (all shipped languages, reviewed)

## Consent
- [x] F: `ai_council` consent enforced in code path, revocable instantly
- [x] F: Photo per-upload explicit agreement
- [ ] F: Consent conversations recorded per member (date, in daily log/meeting notes)
- [ ] P: Per-member accounts and individual consent
- [ ] P: Consent records queryable (who consented to what, when)

## Purpose limitation & minimization
- [x] Standing: no analytics, no ads, no third-party sharing, no training-data use
- [x] Standing: health-relevant fields only; no location/contacts/IDs
- [ ] P: Written purpose statement per data category

## Correction & deletion
- [x] F: Edit/delete per record with audit logging
- [ ] P: Account-level erasure flow (see gap analysis)
- [ ] P: Photo storage deletion coupled to record deletion (verify M-008 behavior)

## Children
- [x] F: Guardian-managed model; see `children-data-safety-notes.md`
- [ ] P: Verifiable guardian consent mechanism

## Security safeguards
- [x] RLS all tables · private bucket + signed URLs · no service-role in app · Mumbai residency
- [ ] F: Re-verify at each release gate (M-027/M-030)

## Grievance & breach
- [ ] F: One-page breach runbook (key leak / account compromise: rotate, assess, inform family)
- [ ] P: Grievance contact path published in-app
- [ ] P: Breach notification process meeting statutory expectations (legal review)

## Review
- [ ] P: Professional legal review of the whole posture before any non-family user
