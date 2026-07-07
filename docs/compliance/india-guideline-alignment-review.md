Status: Draft — internal alignment review, NOT legal advice, NOT a compliance certification
Last updated: 2026-07-07

# India Guideline Alignment Review

**Framing:** this is a founder-level *alignment review* of how the app's design relates to Indian digital-health themes. It makes no claim of compliance, approval, or certification. Professional legal review is required before any non-family use. Companion checklists: `dpdp-readiness-checklist.md`, `telemedicine-boundary-checklist.md`, `abdm-future-readiness.md`, `children-data-safety-notes.md`, `consent-and-deletion-gap-analysis.md`.

## 1. DPDP-style personal data principles — alignment posture

| Principle | Posture today | Gap |
|---|---|---|
| Notice | Consent conversations planned (beta plan); no in-app notice text | Written plain-language notice screen before public phase |
| Consent | `ai_council` scope enforced in-flow; photo per-upload consent | Per-member consent absent (household login); more scopes needed as features grow |
| Purpose limitation | Data used only for family record/summary/mock-council; no analytics, no sharing, no ads | Maintain as standing rule |
| Correction | Edit/delete flows exist with audit | ✅ aligned in spirit |
| Deletion | Row deletion works; no account-level erasure flow | See gap analysis doc |
| Grievance/contact path | None (family = founder) | Required before public phase |
| Data minimization | Health-relevant fields only; no location/contacts/identifiers | ✅ aligned in spirit |
| Children's data | Guardian-managed by design | See children notes doc |
| Breach readiness | None formal | Minimal runbook recommended even for family phase |

## 2. Telemedicine boundary — posture

The app is **not** a registered medical practitioner and is designed to never act like one: no diagnosis, no prescription, no dosage guidance (enforced in code: gates, guard, QC); its core output — the doctor-ready summary — exists to *support physical consultation*; emergencies escalate to 112/108/104 and stop all AI. This positioning is the strongest part of the alignment story. Checklist: `telemedicine-boundary-checklist.md`.

## 3. ABDM future readiness — posture

No ABDM/ABHA integration in the POC (deliberate, parked). The design choices that age well toward it: structured (not document-blob) records, consent-gated flows, per-member data model. Review: `abdm-future-readiness.md`.

## 4. Emergency handling — posture

112 (national) · 108 (ambulance) · 104 (health helpline) displayed on every red-flag stop. Gaps: Devanagari/pregnancy/self-harm phrase coverage (red-team C1–C3) and mental-health helpline variant (Tele-MANAS 14416) — these are safety gaps with compliance texture (a Hindi-language app that misses Hindi emergencies undermines the duty-of-care story).

## 5. Multilingual safety — posture

Disclaimers/urgent warnings must remain understandable in every shipped language; current Hindi/Hinglish safety strings are unreviewed drafts (blocker before non-English family use). Doctor summary keeps clinical content English-first with bilingual headings — a defensible pattern.

## Top gaps (ranked)

1. Emergency phrase coverage (Devanagari, pregnancy, self-harm breadth) — safety-critical with compliance texture.
2. Unreviewed translated safety/consent strings.
3. No account-level deletion/erasure flow.
4. Per-member consent impossible under single household login (acceptable family-phase, blocker later).
5. No notice text, grievance path, or breach runbook (public-phase blockers; breach runbook worth doing now).

## Must-fix before FAMILY beta
Items 1 and 2 above + consent conversations recorded per member (beta plan §5) + minimal breach runbook (one page: what to do if the account/key leaks).

## Must-fix before PUBLIC beta
Everything in the family list PLUS: per-member logins & consent, plain-language notice screen, account deletion/erasure flow, grievance contact path, formal legal review (DPDP + telemedicine boundary), per-language reviewed safety strings for every shipped language, DPIA-style record of processing.
