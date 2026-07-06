Status: Draft
Last updated: 2026-07-06

# Local Setup Guide

**Why this document:** step-by-step instructions to run the app on your own computer, written for a non-technical founder. If you follow these steps and it doesn't work, the steps are wrong — fix the doc.

## What you need first

1. **Node.js** (version 18 or newer) — download from [nodejs.org](https://nodejs.org) (LTS version). *Why:* Next.js runs on Node.
2. **A code editor** — [VS Code](https://code.visualstudio.com) is free and standard.
3. **A Supabase project** — set up per `supabase-setup-guide.md` *before* continuing. *Why:* the app has no local database; it always talks to Supabase.

## Steps

### 1. Get the code

The project folder is `HealthAgentHubIndia`. Open a terminal in that folder (VS Code: Terminal → New Terminal).

### 2. Create your environment file

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in two values from Supabase (Dashboard → Project Settings → API):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

*Why a separate file:* secrets must never be committed to git. `.env.local` is git-ignored on purpose. Never paste the `service_role` key here.

### 3. Install dependencies

```bash
npm install
```

*Why:* downloads the libraries the app needs (listed in `package.json`). Run again whenever `package.json` changes.

### 4. Run the app

```bash
npm run dev
```

Open **http://localhost:3000** in your browser. The app auto-reloads when you edit code.

### 5. Create your account

Use the **Create account** tab on the login screen. Tip for smooth local testing: in Supabase → Authentication → Providers → Email, turn off "Confirm email".

### 6. (Optional) Load dummy family data

See step 5 of the main `README.md` — `supabase/seed.sql` gives you three family members with realistic Indian health data. *Why:* an empty app is hard to evaluate; seeded data lets you see the timeline and summary immediately.

## Common problems

| Symptom | Likely cause | Fix |
|---|---|---|
| "Invalid API key" or blank data | Wrong values in `.env.local` | Re-copy URL and anon key from Supabase; restart `npm run dev` |
| `npm install` fails | Old Node version | Install Node 18+ and retry |
| Login works but no tables/data errors | Schema not applied | Run `supabase/schema.sql` in the Supabase SQL Editor |
| Port 3000 busy | Another app running | `npm run dev -- -p 3001` and open :3001 |

## Rule

Local first, always. Never test a change directly in production — see `release-checklist.md`.
