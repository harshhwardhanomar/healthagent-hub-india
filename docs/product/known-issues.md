Status: Draft
Last updated: 2026-07-07

# Known Issues

Severity: **S1** blocker · **S2** should-fix before family beta · **S3** accepted for POC, revisit later. Owner is the founder (solo) unless noted; Status: Open / In progress / Accepted.

| # | Issue | Severity | Affected screen | Risk | Suggested fix | Owner | Status |
|---|---|---|---|---|---|---|---|
| 1 | Local `tsc`/build/dev never verified on the founder's machine for the full batch (sandbox mount unreliable) | S1 | All | Unknown runtime breakage reaching family | Run `npx tsc --noEmit` + `npm run dev` locally; fix anything found before commit | Founder | Open |
| 2 | Hindi/Hinglish safety strings (emergency, consent) are unreviewed AI drafts | S1 (before non-English family use) | Emergency banner, Settings, nav | Mistranslated urgency/consent = patient-safety + informed-consent failure | Founder native-speaker review; sign-off noted in daily log | Founder | Open |
| 3 | Emergency phrase list has basic Hinglish only; no Devanagari input coverage | S2 | Symptoms, Council | Hindi-typing user's red-flag missed | Run sprint-02/M-01 (coverage + harness) before Hindi UI adoption | Founder+AI | Open |
| 4 | Council UI runs engine client-side; parallel `/api/council` route unused | S3 (by design) | Council | Duplicate logic paths could drift | UI switches to route in M-017; until then route is prep-only | — | Accepted |
| 5 | `mockCouncil.ts` is dead code | S3 | — | Confusion in future sessions | Delete in cleanup commit | Founder | Open |
| 6 | Lifestyle extras (mood/bowel/smoking/alcohol/cycle) stored as labeled text in `diet_notes` | S3 | Lifestyle, Summary | Not queryable individually; parsing fragility | Dedicated schema mission (columns + RLS + data-model doc) | Founder+AI | Accepted |
| 7 | Photo consent is a per-upload UI checkbox, not a stored consent scope | S3 | Photos | Consent not auditable in `consents` | Extend consent model when per-member consent work happens | Founder+AI | Accepted |
| 8 | Sensitive-session flag derived from agent rows, not persisted | S3 | Audit, future summary exclusion | Fragile if agent ids ever change | Persist flag in a schema mission | Founder+AI | Accepted |
| 9 | No ESLint config; no automated tests | S2 | — | Style drift; safety regressions undetected | ESLint setup locally; automated safety tests per sprint-06/M-03 before Release 0.1 gate | Founder | Open |
| 10 | Static values on founder dashboard (version/sprint) require manual updates | S3 | Founder | Stale display lies | Update per release; acceptable at POC | Founder | Accepted |
| 11 | Language + active-member persistence is per-device localStorage | S3 | All | Family confusion across devices ("why is Papa's phone in English?") | Document in onboarding; move to profile storage later | — | Accepted |
| 12 | Legacy mission files (M-0X naming) coexist with M-0XX set in `docs/coder/missions/` | S3 | Docs | Future session confusion | Delete superseded ones in cleanup commit | Founder | Open |
