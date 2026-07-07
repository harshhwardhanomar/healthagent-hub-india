Status: Draft
Last updated: 2026-07-07

# M-029: Privacy & Consent Review (Whole-App Audit)

## Goal

A full privacy and consent audit of the application as actually built — every data flow mapped, every consent gate verified in code, every leak vector checked — with findings written down and fixes turned into missions.

## Why

Individual missions checked their own diffs; nobody has audited the *whole* since the app grew a council, photos, languages, and (possibly) a real LLM. Before the family relies on this daily — and long before any outside user — one systematic pass answers: does the app actually behave the way our compliance docs claim? Where docs and reality disagree, one of them changes, in writing.

## Files likely touched

- NEW: `docs/compliance/privacy-audit-2026-07.md` (findings record — dated, kept forever)
- `/docs/compliance/*` docs updated where reality-vs-docs gaps are found
- NO application code in this mission — findings become separate fix missions, prioritized safety-first

## Step-by-step implementation plan

1. **Data flow map:** list every place health data moves — browser↔Supabase (RLS), photos↔storage (signed URLs), server↔LLM provider (if Sprint 4 live: what context, which agents), print/PDF (leaves the app by design), any i18n flows (M-024's plan promised none ship health text — verify). Anything not on the map shouldn't exist; anything on the map needs a consent basis.
2. **Consent gate code audit:** find every AI code path; verify each checks `ai_council` consent *server-side/in-flow* (not only UI). Verify revocation: toggle off mid-beta → features stop immediately. Verify consent changes write `audit_logs`.
3. **Second-user privacy test:** rerun M-027's test at the app level post-beta-onboarding (real usage may have created new query paths).
4. **Leak grep:** codebase sweep for `console.log`/error messages interpolating health fields; URLs carrying health data; error screens exposing internals; **no service-role key anywhere in repo/env/bundles** (re-verify — it's cheap and catastrophic).
5. **Photo privacy re-test:** expiring signed URLs, no public access — including any gallery/detail surfaces added since the last check (M-008).
6. **Emergency gate test:** full battery on production (English + Hindi/Hinglish phrases per Sprint 5 coverage) — banner, flow-stop, `stopped_emergency` rows.
7. **Sensitive-session exclusion** (if M-012+ shipped): sensitive-flagged content absent from summaries/prep/any digest surface.
8. **Docs reconciliation:** walk `/docs/compliance/consent-model.md`, `privacy-security.md`, `india-privacy-notes.md` claim-by-claim against findings — every claim now true, or amended, or a fix mission exists.
9. Findings doc: what was checked, what was found, severity (blocker/should-fix/note), fix mission per blocker. Blockers block the beta continuing until fixed.

## Acceptance criteria

- [ ] Findings document exists: full data-flow map + dated results for every check above.
- [ ] Zero unresolved blockers (fixed and re-verified, with their fix missions referenced).
- [ ] Consent verified enforced in code paths, not just UI, for every AI feature; revocation immediate.
- [ ] Second-user, photo, emergency, and (if applicable) LLM-context checks all recorded green.
- [ ] Compliance docs and reality agree — diffs to docs shipped where they didn't.

## QA checklist

- [ ] Audit performed against PRODUCTION, not local.
- [ ] Every claim in the findings doc has evidence noted (screenshot/grep/row id), not memory.
- [ ] Founder read and signed the findings (it's their family and their liability).

## Safety/privacy notes

The audit itself must not leak: findings reference record *ids*, never health content; the throwaway test account is deleted after; any real-data screenshots avoided or destroyed. If Sprint 4 is live, the LLM context check is the deepest cut: capture exactly what leaves for the provider on a test session and confirm it matches the minimum-necessary promise.

## What NOT to change

- No code fixes inline — audit and fix are separate changes (a fix during an audit invalidates the audit)
- No new privacy features (encryption schemes etc.) — this verifies what exists
- Retention/erasure policy decisions beyond documenting today's truth (pre-public work, parked)

## Suggested commit message

```
docs(compliance): full privacy and consent audit with findings and fix missions
```

---
*Completion note (fill on done): date · blockers found/fixed · founder sign-off date*
