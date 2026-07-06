# 🌿 HealthAgent Hub India

A private, family-first healthcare dashboard for Indian families. Track health records, symptoms, medicines, allergies and lab values; ask a mock AI Council for general information; and generate a clean doctor-ready summary.

> **This app provides health information and doctor-preparation support. It does not diagnose, prescribe, or replace a registered medical practitioner.**

## Stack (POC)

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (auth, Postgres, storage). No Docker, no Kubernetes, no Redis — a single web app you can run locally and deploy to Vercel.

## Screens

Login · Family member selector · Health Home dashboard · Profile · Symptom tracker (with emergency detection) · Medicine cabinet · Allergy list · Lab values & vitals · Symptom photos (private storage) · AI Council (mock, 4 agents) · Doctor-ready summary (printable) · Settings & consent.

## Setup (about 15 minutes)

### 1. Create a Supabase project
1. Go to [supabase.com](https://supabase.com) → New project (choose a region close to India, e.g. Mumbai `ap-south-1`).
2. Open **SQL Editor** → paste the contents of `supabase/schema.sql` → **Run**. This creates all 16 tables, row-level security policies, the signup trigger, and the private `symptom-photos` storage bucket.

### 2. Configure the app
```bash
cp .env.local.example .env.local
```
Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Supabase Dashboard → Project Settings → API.

### 3. Install and run
```bash
npm install
npm run dev
```
Open http://localhost:3000

### 4. Create your account
Use the **Create account** tab on the login screen. Tip: for a smooth demo, disable email confirmation in Supabase → Authentication → Providers → Email → turn off "Confirm email".

### 5. (Optional) Load dummy data
1. Sign up first, then copy your user UUID from Supabase → Authentication → Users.
2. Open `supabase/seed.sql`, replace `YOUR_USER_ID` with that UUID.
3. Run it in the SQL Editor. You'll get 3 family members (Aravind, Lakshmi, Diya) with realistic Indian health data: symptoms, medicines, allergies, HbA1c/lipid reports, vitals and one AI Council session.

## How the pieces work

**Emergency safety** — `src/lib/emergency.ts` scans symptom entries and council questions for red-flag phrases (chest pain, breathlessness, seizures, stroke signs, severe allergic reactions, etc.). On a match, the app shows an urgent banner with Indian emergency numbers (112 / 108 / 104) and pauses the AI flow. The session is stored with status `stopped_emergency`.

**Mock AI Council** — `src/lib/mockCouncil.ts` contains four agents (General Care, Nutrition, Lifestyle, Doctor Prep) with topic-aware canned responses (sugar, BP, stomach, skin, sleep, pain, fever, general). To integrate a real LLM later, replace `runMockCouncil()` with an API call — the rest of the flow (sessions, agent_outputs tables, consent gate, emergency gate) stays unchanged.

**Privacy** — every table has row-level security so a user can only read/write their own family's rows. Symptom photos live in a private bucket with per-user folder policies and signed URLs. Consent toggles are stored in `consents` and the AI Council respects the `ai_council` consent. Key actions are recorded in `audit_logs`.

**Doctor summary** — pulls profile, recent symptoms, active medicines, allergies, last 3 lab reports and vitals into a clean printable page (browser print → save as PDF), and archives each version in `doctor_summaries`.

## Documentation

Full project documentation lives in [`/docs`](docs/README.md) — vision and principles, PRD and roadmap, architecture (data model, health vault, timeline, AI Council, privacy), Architecture Decision Records (ADRs), India compliance notes (DPDP, consent, disclaimers, emergency handling), and step-by-step operations guides (local setup, Supabase, Vercel, testing and release checklists). Start with [docs/README.md](docs/README.md) for a map of how it's organized.

## Deploying (optional)

Push to GitHub → import in [Vercel](https://vercel.com) → add the two environment variables → deploy. Nothing else is needed.

## Roadmap after POC

Real LLM integration for the council (with the same safety gates) · lifestyle log UI (table already exists) · PDF report parsing for labs · Hindi/Tamil UI language toggle · sharing summaries with doctors via expiring links.
