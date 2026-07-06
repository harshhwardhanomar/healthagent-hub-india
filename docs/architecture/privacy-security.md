Status: Draft
Last updated: 2026-07-06

# Privacy & Security

**Why this document:** health data is the most sensitive data a family owns. This explains every protection layer in plain language, and why each exists. Privacy is a *feature* of this product, not a checkbox.

## The layers

### 1. Row-Level Security (RLS) — the most important layer

Every one of the 16 Postgres tables has RLS policies: **the database itself refuses to return rows that don't belong to the logged-in account.** Even if the app code has a bug, Supabase won't serve another family's data.

**Why RLS and not app-side checks:** app code changes often and a solo founder will make mistakes. Database-enforced policies are written once and hold everywhere.

### 2. Authentication

Supabase Auth handles login, password hashing, and sessions. **Why not build our own:** hand-rolled auth is the classic security mistake. We never store passwords ourselves.

### 3. Private photo storage

Symptom photos live in the private `symptom-photos` bucket with per-user folder policies. Access is via short-lived **signed URLs** — a shared or leaked link stops working quickly. **Why:** photos of skin conditions or wounds are deeply personal; "private by default, expiring access" is the only acceptable model.

### 4. Consent gates

AI features check the `consents` table before running. No consent, no AI — enforced in the flow, not in a settings page nobody reads. Details: `/compliance/consent-model.md`.

### 5. Audit logs

Key actions are recorded in `audit_logs` with timestamps. **Why:** in a family app, trust means being able to answer "who changed Amma's medicine entry, and when?"

### 6. Data stays in India

The Supabase project runs in Mumbai (`ap-south-1`). **Why:** India-only product (ADR-003), Indian data residency expectations, and simpler DPDP reasoning (`/compliance/india-privacy-notes.md`).

### 7. Secrets hygiene

Supabase keys live in `.env.local` (git-ignored) locally and in Vercel environment variables in production. The `service_role` key (which bypasses RLS) is **never** used in browser code and never committed. **Why:** a leaked service key = every protection above defeated.

## Threats we accept for the POC (and why)

- **No end-to-end encryption:** Supabase encrypts data at rest and in transit; E2EE would break the doctor-summary and future AI features. Acceptable for a single-family POC.
- **One shared household login:** fine while users are one trusted family; per-member logins come before any outside user does.
- **No penetration testing:** premature for family-only use; required before public onboarding.

## Rules that are never relaxed

1. No health data in logs, error messages, or analytics.
2. No public storage buckets, ever.
3. New table → RLS policy written **in the same change**, never "later."
4. AI providers (when real) receive the minimum context needed, under the consent gate.
