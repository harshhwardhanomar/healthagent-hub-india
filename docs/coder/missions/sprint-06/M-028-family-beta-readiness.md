Status: Draft
Last updated: 2026-07-07

# M-028: Family Beta Readiness

## Goal

Every family member is onboarded onto production on their own phone — consent walked through honestly, no real data entered before consent, a feedback loop running, and success measured by actual weekly logging.

## Why

Everything until now was building; this is the moment the product meets its board (`founder-bible.md`: "the family is the board"). A beta that's "the founder demos it at dinner" proves nothing — each member using their own device, entering real data they chose to enter, is the POC's actual test (exit criteria in `/product/family-poc-scope.md`).

## Files likely touched

- NEW: `docs/operations/family-onboarding-guide.md` — the 15-minute per-person script
- `docs/founder/meeting-notes.md` (feedback entries), `docs/founder/daily-log.md` (beta notes)
- Possibly tiny copy fixes discovered during onboarding (each a micro-mission with its own deploy — resist inline fixing)
- NO feature code

## Step-by-step implementation plan

1. Preconditions gate: M-026 (deployment) and M-027 (Supabase) complete; smoke test green on production; **emergency gate verified on production that week**.
2. Write the onboarding script per person: open URL on their phone → add to home screen → login → **consent conversation** → language choice (Sprint 5) → first entry together → where the emergency banner is and what it means → how to say "this is confusing" without hurting feelings.
3. **Consent conversation, honestly and in their language:** what's stored (their health data), where (Supabase, Mumbai), who sees it (family account members), what the AI Council does with it when consent is ON, that it never diagnoses, and that toggles can be turned OFF anytime and the feature just stops. **No real data before consent:** any pre-beta real-person data entered during development without that person's conversation → reviewed with them now, kept or deleted at their word. Their choice is recorded (`consents` + a line in meeting notes).
4. Onboard one person at a time, days apart — the first onboarding always finds friction; fix before the next.
5. Feedback loop: a standing note per member in `meeting-notes.md`; complaints become brainstorming entries, breakage becomes fix missions; nothing gets built mid-beta on a wish.
6. Define beta success metrics up front (write them before week 1): each member ≥ 1 self-made entry in week 1 · ≥ 1 real doctor visit using a printed summary during the beta · zero privacy surprises ("I didn't know it stored that") · logging continuing in week 4 without founder nagging.

## Acceptance criteria

- [ ] Onboarding guide exists and was actually followed (annotated per member).
- [ ] Every member: own device, own consent conversation recorded, first entry self-made.
- [ ] Any pre-consent real data reviewed with its subject — kept/deleted per their decision, recorded.
- [ ] Feedback loop shows entries within week 1.
- [ ] Success metrics written down BEFORE onboarding began (dated).

## QA checklist

- [ ] Each member's phone: login works, entry works, timeline readable, language correct.
- [ ] Emergency banner shown and explained to each member ("if you ever see this, call — don't type").
- [ ] Consent toggles demonstrated live (off → council refuses → on again).
- [ ] A printed summary generated with/for at least one member during onboarding.

## Safety/privacy notes

Consent here is the DPDP-spirit test run: informed, specific, freely given, revocable — in plain language, in their language (`/docs/compliance/consent-model.md`). The known model limitation (one household login) is *told to them*, not discovered by them. Children's profiles: the guardian conversation covers what's recorded about the child and why.

## What NOT to change

- No features during beta onboarding (fix breakage only)
- No pressure mechanics — if a member doesn't log, that's data about the product, not about them
- Consent flows, gates, schema

## Suggested commit message

```
docs(ops): family onboarding guide and beta readiness records
```

---
*Completion note (fill on done): dates per member · consent recorded · week-1 metric results*
