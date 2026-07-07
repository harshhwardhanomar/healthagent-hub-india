Status: Draft
Last updated: 2026-07-07

# SFX-05: Privacy & Data-Basics Verification (live, on the app as it will ship)

## Why this matters
Privacy claims (RLS isolation, photo deletion cleanup, consent enforcement) have been verified by design and code review — never live on THIS build with all its changes. Family trust rests on these being witnessed, not assumed. This mission also documents the data-basics the family is owed: how to delete, how to export.

## Risk if not fixed
A silent RLS gap or orphaned health photos would be a catastrophic trust failure discovered by the family instead of the founder; no documented delete/export path fails the consent conversation's honesty test.

## Affected screens/files
No code changes expected (verification mission — fixes spawn their own micro-missions if failures found) · NEW: `docs/operations/data-basics.md` (delete/export/breach one-pager) · updates to known-issues with results.

## Implementation steps
1. **RLS sweep (live):** create a throwaway account → visit every screen → zero family/demo data anywhere → attempt a direct photo signed-URL from account 1 → fails. Delete throwaway after.
2. **Photo deletion (live):** upload a test photo → delete it → verify in Supabase dashboard the storage object is gone AND the DB row is gone → audit row written. If cleanup fails: STOP, file a micro-fix mission, fix before proceeding.
3. **Consent live check:** `ai_council` off → council refuses (and stays refused after reload) → on → works → both changes visible in `audit_logs`.
4. **Data-basics one-pager** (`docs/operations/data-basics.md`): how a member's record is deleted today (per-record UI + documented manual Supabase path for member-level), how the family exports their data (Supabase Table Editor CSV export path, step-by-step), and the one-page breach runbook (key leak/account compromise: rotate key, change password, assess access, tell the family plainly).
5. Record all results: known-issues updated, QA execution report rows flipped from "pending live" to actual, daily log entry.

## Acceptance criteria
- [ ] Second-account sweep: zero cross-account reads on every screen; photo URL denied
- [ ] Photo delete removes storage object + row, audited — or a filed fix mission blocks the sprint
- [ ] Consent off/on behaves live, audited
- [ ] `data-basics.md` exists: deletion paths, export steps, breach runbook — plain language, usable by the founder at 2 a.m.

## Manual test steps
Steps 1–3 ARE the tests. Additionally: founder does one member-level manual deletion dry-run on the TEST account following their own doc — if the doc's steps don't work as written, the doc fails.

## What not to change
No schema changes · no new UI (export/erasure UIs are friends-phase tickets) · RLS policies untouched (verify, don't modify — failures get dedicated missions).

## Suggested commit message
```
docs(ops): live privacy verification results + data-basics (delete/export/breach) one-pager
```
