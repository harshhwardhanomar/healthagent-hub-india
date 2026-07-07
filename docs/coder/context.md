Status: Draft
Last updated: 2026-07-07

# Project Context (paste this first in every coding session)

## Product

**HealthAgent Hub India** — a private, family-first healthcare web app for Indian families. Stores structured health data per family member, shows it on a chronological timeline, generates printable doctor-ready summaries, and has a (currently mock) AI Medical Council.

- **Scope: India-only.** Indian emergency numbers, Indian lab conventions, DPDP privacy thinking. No multi-country logic, ever.
- **Stage: private family POC.** Users are one family. The founder is solo and non-technical; you are the implementation engineer.
- **Isolation: this product is completely independent.** No iHOS or any other product's context, code, branding, data, or assumptions apply here. If prior knowledge of another healthcare product seems relevant — it isn't. This repo is the only truth.

## Stack (do not add to it unless the mission says so)

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (Auth, Postgres with RLS, Storage) · deployed on Vercel. No Docker, no separate backend, no new services or heavy dependencies. Boring and simple is the point.

## Current features (already built — don't rebuild, extend)

Auth (Supabase) · family member profiles · dashboard (Health Home) · symptom tracker with emergency detection · medicine cabinet · allergy list · labs & vitals · symptom photo upload (private bucket) · mock AI Council (4 agents) · doctor-ready summary (printable) · settings & consent toggles.

## Code map

- `src/lib/emergency.ts` — red-flag scanner; runs before any AI logic (safety-critical: change only via explicit safety missions)
- `src/lib/mockCouncil.ts` — mock council; `runMockCouncil()` is the real-LLM swap point
- `supabase/schema.sql` — 16 tables + RLS + trigger + private `symptom-photos` bucket (single source of schema truth)
- `supabase/seed.sql` — seeded family: Aravind, Lakshmi, Diya
- Tables: users, family_members, patient_profiles, symptoms, medications, allergies, lab_reports, lab_observations, vitals, lifestyle_logs, symptom_photos, council_sessions, agent_outputs, doctor_summaries, consents, audit_logs

## Non-negotiable principles

1. **Safety philosophy:** AI supports doctors — it NEVER diagnoses, never prescribes, never gives dosage advice (ADR-002). Output always points toward real doctors.
2. **Data philosophy:** structured data before AI (ADR-004). Typed, dated fields — never free-text blobs.
3. **Timeline-first:** all health data is dated; the timeline is a derived view over vault tables, never a duplicate table (ADR-001).
4. **Doctor-ready summary is the core output** (ADR-006). Anything touching it gets checked in print preview.
5. **Agent routing:** Safety Guard + General Physician always; only selected relevant specialists, capped — never all agents (ADR-005).
6. **Emergency handling (India):** red-flag detection shows **112** (emergency) / **108** (ambulance) / **104** (health helpline) and stops the AI flow. Runs before consent-gated AI logic; never weaken, bypass, or reorder.
7. **Consent gate:** AI features check the `ai_council` consent in `consents` before running. Never bypass.
8. **Privacy by database:** RLS on every table; photos via signed URLs from the private bucket; never use `service_role` in app code; no health data in logs or error messages; no new external calls carrying health data.

## Session rules

- **No Git commands in the sandbox** — git does not work in this environment (locked files). Edit files only; the founder commits from their own machine.
- One mission per session; stay inside its scope. No drive-by refactors.
- Schema changes only when the mission explicitly includes them (`supabase/schema.sql` + RLS in the same change + update `/docs/architecture/data-model.md`).
- Phone-first UI (test at 375px), plain language, designed empty states, entry flows under 60 seconds.
- Hold your work to `/docs/coder/coding-standards.md` and `/docs/coder/definition-of-done.md`; disclaimers come verbatim from `/docs/compliance/safety-disclaimers.md`.
