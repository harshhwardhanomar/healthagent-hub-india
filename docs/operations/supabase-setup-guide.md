Status: Draft
Last updated: 2026-07-06

# Supabase Setup Guide

**Why this document:** Supabase is the app's entire backend — login, database, and photo storage. Setting it up correctly (especially the region and the schema with its security policies) is the most important operational step in the whole project.

## 1. Create the project

1. Go to [supabase.com](https://supabase.com) → sign up (free tier is enough for the POC).
2. **New project** → name it (e.g., `healthagent-hub-india`).
3. **Region: Mumbai (`ap-south-1`).** *Why this matters:* health data stays on servers in India (ADR-003, `/compliance/india-privacy-notes.md`). The region cannot be changed later without migrating — get it right now.
4. Set a strong database password and store it in a password manager. You rarely need it, but losing it hurts.

## 2. Apply the schema

1. In the Supabase dashboard, open **SQL Editor**.
2. Open `supabase/schema.sql` from the project, copy **all** of it, paste, and click **Run**.

This single script creates: all **16 tables**, **row-level security policies** on every table (the core privacy layer — see `/architecture/privacy-security.md`), the **signup trigger**, and the **private `symptom-photos` storage bucket** with per-user folder policies.

*Why one script:* a solo founder needs setup to be one reliable, repeatable action — not twenty manual clicks that can be done half-right.

## 3. Get your API keys

Dashboard → **Project Settings → API**. You need:

- **Project URL** → goes into `NEXT_PUBLIC_SUPABASE_URL`
- **anon public key** → goes into `NEXT_PUBLIC_SUPABASE_ANON_KEY`

⚠️ **Never use or expose the `service_role` key.** It bypasses row-level security — every privacy protection in the app. It belongs in no `.env.local`, no Vercel variable, no browser code, for this app as currently built.

## 4. Configure authentication

Authentication → Providers → **Email** is enabled by default. For a smooth family/demo experience you may turn off **"Confirm email"**. *Trade-off:* less friction, but anyone with the URL could sign up — acceptable while the app URL is private to the family; revisit before any public exposure.

## 5. Verify the setup (5 minutes)

1. **Table Editor** → confirm 16 tables exist.
2. **Storage** → confirm `symptom-photos` bucket exists and shows **Private**.
3. Sign up in the app → confirm a row appears in `users`.
4. RLS smoke test: create a second account, confirm it sees none of the first account's data.

## Ongoing care

- **Backups:** free tier keeps limited backups. Before risky schema changes, export important tables (Table Editor → export CSV).
- **Schema changes:** always via `supabase/schema.sql` + SQL Editor, and note the why in `/architecture/data-model.md`. New table → RLS policy in the same change, never later.
- **Pausing:** free-tier projects pause after inactivity; open the dashboard to restore.
