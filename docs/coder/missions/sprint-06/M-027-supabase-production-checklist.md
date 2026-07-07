Status: Draft
Last updated: 2026-07-07

# M-027: Supabase Production Checklist

## Goal

The production Supabase project is verified table-by-table: RLS on everything, storage private, auth settings deliberate, backups understood — with a written record of each check.

## Why

Supabase IS the trust layer: every privacy promise in `/docs/architecture/privacy-security.md` is enforced (or broken) here. A single table with RLS accidentally disabled silently exposes a family's health data — and nothing in the UI would look wrong. This checklist converts "we believe RLS is on" into "we verified RLS on all 16 tables on this date."

## Files likely touched

- Supabase dashboard (verification, not modification — any fix found becomes its own recorded change)
- `supabase/schema.sql` READ-ONLY cross-reference
- NEW: results recorded in this mission file's completion note + daily log
- NO application code

## Step-by-step implementation plan

1. **Region check:** project region is Mumbai `ap-south-1` (ADR-003 data residency).
2. **RLS check, all 16 tables:** Dashboard → each table → RLS enabled + policies present. Cross-reference against `schema.sql`. Any table with RLS off or missing policies → STOP, fix via schema change process, document.
3. **Second-user privacy test (the proof):** create a fresh throwaway account → verify it sees zero rows in every data surface (timeline, vault lists, photos, council history, summaries) → attempt direct API reads with the second user's session for a first-user record id (expect empty/denied) → delete the throwaway account after.
4. **Photo privacy test:** `symptom-photos` bucket shows Private; per-user folder policies present; signed URL expires (open → wait past expiry → reload fails); logged-out/incognito access to a photo URL fails; no public buckets exist at all.
5. **Auth settings:** email confirmation decision made deliberately for beta (if still off for convenience: recorded as an accepted risk while the URL is family-private); password minimums default-or-better; no OAuth providers accidentally enabled.
6. **Keys:** anon key in use by the app; service role key location = founder's password manager ONLY (verify it appears in no repo file, no Vercel env — coordinate with M-026).
7. **Backups & pause behavior:** confirm what the current plan provides (free-tier backup limits, inactivity pausing); export critical-table CSVs as a manual pre-beta snapshot; note the restore path.
8. **Audit sanity:** `audit_logs` receiving rows from production actions (consent change, deletion).

## Acceptance criteria

- [ ] 16/16 tables confirmed RLS-enabled with policies — listed by name in the completion note with date.
- [ ] Second-user test: zero cross-account reads on every surface, including direct API attempts.
- [ ] Photo test: private bucket, expiring signed URLs, no anonymous access, zero public buckets.
- [ ] Service role key: password manager only — repo grep + Vercel env check both clean.
- [ ] Pre-beta CSV snapshot taken and stored; auth settings recorded as deliberate choices.

## QA checklist

- [ ] Signup trigger works in production (fresh account gets its `users` row).
- [ ] `stopped_emergency` council rows and audit rows visible from production activity.
- [ ] App functionality unaffected throughout (verification is read-only).

## Safety/privacy notes

This mission is the privacy audit made real. The second-user test is the single most important check in the entire sprint — it tests the actual enforcement, not the configuration screen. Delete the throwaway account and its artifacts when done; test accounts left behind become the next audit's mystery.

## What NOT to change

- Schema, policies, buckets — verify, don't modify (fixes go through the schema-change process with documentation)
- No new Supabase features (edge functions, realtime, webhooks)
- Seeded/dev projects — this mission is about the production project only

## Suggested commit message

```
docs(ops): production Supabase verification — RLS, storage, auth, backups recorded
```

---
*Completion note (fill on done): date · 16-table list verified · second-user test result · snapshot stored at*
