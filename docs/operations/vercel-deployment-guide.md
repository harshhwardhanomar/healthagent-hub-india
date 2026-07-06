Status: Draft
Last updated: 2026-07-06

# Vercel Deployment Guide

**Why this document:** deployment is how the app gets from your laptop to the family's phones. Vercel is used because it deploys Next.js with near-zero configuration, has a sufficient free tier, and — critically for a solo founder — makes rollback one click.

## One-time setup

### 1. Put the code on GitHub

Create a **private** repository (*why private:* the repo contains the app for a private family health product; no reason to expose it) and push the project. `.gitignore` already excludes `.env.local` — verify no secrets are committed before pushing.

### 2. Connect Vercel

1. Sign up at [vercel.com](https://vercel.com) with your GitHub account.
2. **Add New → Project** → import the repository. Vercel auto-detects Next.js — accept the defaults.

### 3. Add environment variables

In Vercel → Project → **Settings → Environment Variables**, add exactly what's in your local `.env.local`:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |

*Why here and not in code:* secrets live in the platform, never in the repository. And as always: **never** the `service_role` key.

### 4. Deploy

Click **Deploy**. You get a URL like `https://your-project.vercel.app`. Share it with the family. A custom domain can wait — the POC doesn't need one (don't over-engineer).

## Everyday deployment (after setup)

```
git push  →  Vercel builds automatically  →  live in ~1 minute
```

Every push to the main branch deploys to production. **Because deploys are this easy, the discipline lives in `release-checklist.md` — read it before every push.**

## Rollback (memorize this one)

Vercel → Project → **Deployments** → find the last good deployment → **⋯ → Promote to Production**. Takes under a minute. *Why this matters most:* a solo founder's safety net isn't avoiding mistakes — it's undoing them fast, especially for an app the family relies on before doctor visits.

## Checks after every deploy

1. Open the production URL → log in.
2. Open one family member's timeline — data loads.
3. Generate a doctor summary — renders and prints.
4. Type a red-flag phrase in the symptom tracker — emergency banner appears.

If any check fails → roll back first, debug locally after. Never debug in production.

## Notes

- **Preview deployments:** every branch push gets its own preview URL — test risky changes there before merging.
- **Vercel region:** static/serverless parts serve globally; the health data itself always stays in Supabase Mumbai. Acceptable for the POC.
