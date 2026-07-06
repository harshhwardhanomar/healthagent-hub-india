Status: Draft
Last updated: 2026-07-06

# System Overview

**Why this document:** one page that explains the whole system, so anyone (including the founder six months from now) can hold the architecture in their head.

## The whole system in one paragraph

A single **Next.js 14** web app (TypeScript, Tailwind) talks to one **Supabase** project (authentication, Postgres database, private file storage) and is deployed on **Vercel**. There is no separate backend server, no Docker, no microservices. That's the entire architecture — on purpose.

```
Family phones/laptops (browser)
        │
        ▼
 Next.js app on Vercel  ── src/lib/emergency.ts (red-flag scan)
        │                 ── src/lib/mockCouncil.ts (AI Council, mock for now)
        ▼
 Supabase (Mumbai, ap-south-1)
   ├─ Auth (login)
   ├─ Postgres (16 tables, row-level security)
   └─ Storage (private symptom-photos bucket)
```

## Why this simple

A solo non-technical founder must be able to run, debug, and deploy this alone. Every extra moving part is a future 2 a.m. failure the founder can't fix. Next.js + Supabase + Vercel are all managed services with generous free tiers, good docs, and huge communities.

## Key components

| Component | Role | Why |
|---|---|---|
| Next.js App Router | All pages and UI logic | One codebase, one deploy |
| Supabase Auth | Login/signup | Never hand-roll authentication |
| Postgres + RLS | All structured health data | Row-level security = privacy enforced by the database itself, not by app code we might get wrong |
| Supabase Storage | Symptom photos | Private bucket + signed URLs; photos are never public |
| `emergency.ts` | Scans symptoms/questions for red-flags | Safety layer runs *before* any AI logic (see `/compliance/emergency-handling.md`) |
| `mockCouncil.ts` | 4 mock AI agents | Validates the safe flow cheaply; swap for real LLM later without changing the flow (ADR-004, ADR-005) |
| Doctor summary page | Printable per-member summary | The hero output (ADR-006) |

## Data location

Supabase project region is **Mumbai (ap-south-1)** — health data stays on servers in India. This supports the India-only decision (ADR-003) and simplifies DPDP thinking (`/compliance/india-privacy-notes.md`).

## What deliberately does not exist

Separate API server, caching layer, message queue, admin panel, analytics pipeline. Each would be premature for a single-family POC.

## Deeper reading

`data-model.md` (tables), `health-vault.md` (storage of records/photos), `health-timeline.md` (chronological view), `ai-council-architecture.md` (agent design), `privacy-security.md` (protection layers).
