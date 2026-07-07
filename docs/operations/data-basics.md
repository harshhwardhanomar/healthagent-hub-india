Status: Draft
Last updated: 2026-07-08

# Data Basics — Delete, Export, Breach (the honest one-pager)

**Why this exists:** the consent conversation promises the family control over their data. This page makes every promise executable — by you, tonight, without an engineer. Written for the founder at 2 a.m.

## Deleting data

**One record** (a symptom, medicine, photo…): use the app. Every record type has edit/delete; photos have the 🗑 on each gallery card (removes the stored file first, then the record; audited). Deletion is permanent.

**One family member entirely** (e.g., someone withdraws consent): no UI yet (friends-phase ticket). Manual path — Supabase → Table Editor → `family_members` → find the person's row → delete it. Every table cascades (`on delete cascade`), so their symptoms, medicines, labs, sessions and photo *records* go with it. **One manual extra:** their photo *files* — Storage → `symptom-photos` → open your user folder → the subfolder named with that member's id → delete it. Verify afterwards: switch through the app; no trace should remain.

**Whole account:** Supabase → Authentication → Users → delete the user (cascades from `users`), then delete the whole storage folder named with that user id. This is the nuclear option — export first (below).

**Council sessions:** deliberately have no delete (they're the safety audit trail). If a member insists, the member-level deletion above removes theirs. The tension between erasure rights and audit trails gets a real policy before any outside user (see consent-and-deletion gap analysis).

**Know this:** CSV snapshots you've exported may still contain deleted rows — store snapshots only on your own encrypted machine, and delete old ones when you delete data.

## Exporting the family's data

Per table: Supabase → Table Editor → pick the table (e.g., `lab_observations`) → the export/download CSV option → repeat for the tables you need. Photos: Storage → `symptom-photos` → download files per folder. For a "give me everything" request: export all 16 tables + the storage folder. (A one-click in-app export is a friends-phase ticket; this manual path is the honest current answer.)

## Breach runbook — if a key/password may have leaked

Do these IN ORDER, calmly:

1. **Rotate:** Supabase → Project Settings → API → regenerate the anon key (and service key if it ever existed anywhere it shouldn't). Update `.env.local` + Vercel env → redeploy.
2. **Lock the door:** change your Supabase account password + the app login password. Supabase → Authentication → Users → sign out all sessions if available.
3. **Assess:** Supabase logs / Auth logs — any sign-ins you don't recognize? `audit_logs` table — actions at odd hours?
4. **Tell the family plainly** the same day: what may have been exposed, what you did, what changes for them (new password). No minimizing — trust survives honesty, not silence.
5. **Write it down:** daily log + a line in known-issues; if real exposure happened, that's a founder-review event before the app is used further.

**Prevention reminders:** service-role key lives ONLY in your password manager · `.env.local` is never committed · this runbook gets re-read (not rewritten) every release gate.
