# Supabase Deploy Steps

Last updated: 2026-07-09

Use this for the friends-testing deployment of HealthAgent Hub India. Use fake/synthetic data only.

## 1. Create the Supabase project

1. Go to Supabase.
2. Create a new project.
3. Choose region: Mumbai, `ap-south-1`, if available.
4. Save the database password in a password manager.

## 2. Run the database setup SQL

Open Supabase Dashboard -> SQL Editor -> New query.

For a fresh project, run this file first and run all of it:

1. `supabase/schema.sql`

Paste the full contents into SQL Editor and click Run.

This creates:

- 16 app tables
- Row Level Security on every app table
- app policies
- signup trigger that creates `public.users` rows
- private `symptom-photos` storage bucket
- storage policies for user-owned photo folders

Do not run `supabase/migration-2026-07-08-habits.sql` on a fresh project unless needed. The fresh `schema.sql` already includes `patient_profiles.habits`.

Only run this migration if the Supabase project was created earlier from an older schema that did not have `patient_profiles.habits`:

1. `supabase/migration-2026-07-08-habits.sql`

## 3. Add app environment variables

In Vercel, add these Environment Variables from Supabase Dashboard -> Project Settings -> API:

| Variable | Value to use |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon public key |
| `COUNCIL_MODE` | `mock` |

For friends testing, do not set `LLM_API_KEY`. No real LLM should be connected.

Never add the Supabase `service_role` key to Vercel, `.env.local`, browser code, or chat messages. This app only needs the anon public key.

## 4. Configure email login

For an easy trusted-friends demo:

1. Open Supabase Dashboard -> Authentication -> Providers.
2. Open Email.
3. Optionally turn off Confirm email for the private demo period.
4. Save.

If Confirm email stays ON, testers must verify their email before they can log in.

## 5. Create demo/fake users

Preferred simple path:

1. Open the deployed app.
2. Go to Login -> Create account.
3. Use a fake/demo email address, not a personal medical account.
4. After signup, open Supabase Dashboard -> Authentication -> Users.
5. Copy that user's UUID.

The signup trigger from `schema.sql` should automatically create a matching row in `public.users`.

Verify it in SQL Editor:

```sql
select id, email, created_at
from public.users
order by created_at desc
limit 5;
```

## 6. Load fake demo data, optional

Use synthetic data only.

Preferred for friends testing:

1. Open `supabase/synthetic_seed.sql`.
2. Replace every `YOUR_USER_ID` with the demo user's UUID from Authentication -> Users.
3. Paste the full edited SQL into Supabase SQL Editor.
4. Click Run.

Use `supabase/seed.sql` only for older local-style demo data. For friends testing, prefer `supabase/synthetic_seed.sql` because it is clearly labelled as synthetic QA/demo data.

Do not run seed files against a real family's account. Do not add Aadhaar, PAN, addresses, real reports, real prescriptions, real photos, or real patient data.

## 7. Verify Row Level Security

`supabase/schema.sql` enables RLS. Verify it after running the schema.

In SQL Editor, run:

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'users',
    'family_members',
    'patient_profiles',
    'symptoms',
    'medications',
    'allergies',
    'lab_reports',
    'lab_observations',
    'vitals',
    'lifestyle_logs',
    'symptom_photos',
    'council_sessions',
    'agent_outputs',
    'doctor_summaries',
    'consents',
    'audit_logs'
  )
order by tablename;
```

Expected: every row shows `rowsecurity = true`.

Then verify policies exist:

```sql
select schemaname, tablename, policyname
from pg_policies
where schemaname = 'public'
order by tablename, policyname;
```

Expected: policies exist for all app tables.

## 8. Verify private photo storage

In Supabase Dashboard -> Storage:

1. Confirm bucket `symptom-photos` exists.
2. Confirm it is Private, not Public.

Or verify in SQL Editor:

```sql
select id, name, public
from storage.buckets
where id = 'symptom-photos';
```

Expected: `public = false`.

Also verify storage policies:

```sql
select schemaname, tablename, policyname
from pg_policies
where schemaname = 'storage'
  and tablename = 'objects'
order by policyname;
```

Expected policies include:

- `own photo files select`
- `own photo files insert`
- `own photo files delete`

## 9. Final smoke test

Use fake data only.

1. Open the deployed app.
2. Create/log in to the demo account.
3. Confirm Dashboard loads.
4. Open Settings and turn AI Council consent ON.
5. Open Companion and type a fake symptom.
6. Open Council and ask a fake question.
7. Turn AI Council consent OFF and confirm Companion/Council block.
8. Try emergency test phrases with fake text only:
   - `chest pain and cannot breathe`
   - `I want to kill myself`
9. Open Photos on a phone and confirm photo upload offers camera/gallery.

Expected: the app remains mock/rule-based, recommends doctor type only, and does not diagnose, prescribe, or give dosage advice.
