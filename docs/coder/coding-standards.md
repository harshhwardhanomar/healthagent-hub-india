Status: Draft
Last updated: 2026-07-07

# Coding Standards

**Why standards for AI-written code:** a solo non-technical founder can't review code line-by-line. These rules make AI output predictable, reviewable by behavior, and safe to maintain. Every rule exists to prevent a specific failure.

## General

1. **Stay inside the mission.** No drive-by refactors, renames, or "improvements" outside scope. *Why:* unreviewed side changes are where regressions hide.
2. **Small diffs.** If a change grows past ~300 lines, stop and propose a split. *Why:* rollback and review both depend on smallness.
3. **TypeScript strict.** No `any` without a `// why:` comment. Types are documentation for the next AI session.
4. **Follow existing patterns.** Match the file/folder conventions already in `src/`. Consistency beats personal style — there is no personal here.
5. **No new dependencies** unless the mission lists them. Each package is a maintenance liability the founder inherits. Prefer what's already installed.
6. **Plain-language comments for tricky parts** — written for a non-technical founder skimming the file, explaining *why*, not *what*.

## Data & Supabase

7. **All queries through the existing Supabase client patterns.** Never raw connection strings, never `service_role` in app code.
8. **Schema changes are missions of their own.** When one happens: edit `supabase/schema.sql`, include RLS policy in the same change, and update `/docs/architecture/data-model.md`.
9. **Every new health-data write gets a date field** (timeline-first, ADR-001) and respects the member linkage (data hangs off `family_members`).
10. **Audit-worthy actions** (consent changes, deletions, summary generation) write to `audit_logs`, matching existing patterns.

## Safety-critical code

11. `src/lib/emergency.ts` and consent checks are modified **only** by missions that explicitly say so, and those missions require the founder to run the safety section of `qa-checklist.md` before merge.
12. AI/council output paths must always render disclaimers (source of truth: `/docs/compliance/safety-disclaimers.md` — never improvise wording).
13. Emergency and consent gates run **before** model/mock calls in any new flow. Order is architecture, not implementation detail.

## UI

14. Phone-first (test at 375px). Tailwind core utilities only.
15. Plain language: "medicines," not "pharmacological agents." Hindi-English-friendly phrasing where natural.
16. Every list view needs a designed empty state; every form needs error states. *Why:* new family members see empty states first — that's the first impression.
17. Print styles matter: the doctor summary is the hero output; anything touching it gets checked via browser print preview.

## Error handling

18. Fail visibly and gently: user-facing error messages in plain language, no stack traces, **no health data in any error message or log**.
19. Never swallow errors silently in data-write paths — a save that silently failed is worse than a crash (the family believes the data is there).
