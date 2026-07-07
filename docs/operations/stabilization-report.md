Status: Draft
Last updated: 2026-07-07

# Stabilization Report — post mission-batch (v0.1.0 candidate)

## What was checked

- `npx tsc --noEmit` (multiple runs), `npx next lint`, `next build` attempt, in the AI sandbox
- Manual review of all files changed in the mission batch: timeline (lib + page), summary, council (registry/advisors/engine/companion + page), audit, photos, labs + labTrends, lifestyle + snapshot, founder page, i18n (provider + 3 locales), AppShell, layout, API route, globals.css, .env.local.example
- Host-side integrity spot-checks (direct file reads) of every file the sandbox flagged

## Environment caveat (important context for all results)

The AI sandbox's file mount serves **stale, truncated copies** of recently written files — it flagged even a complete 16-line `layout.tsx` as "unclosed JSX." Every flagged file was verified complete and well-formed on the real filesystem by direct read. Conclusion: sandbox tsc/build results are unreliable this session; **the checks below must be re-run once locally** (they are expected to pass, but expected ≠ verified).

## What passed

- Type check with truncation artifacts excluded: **zero substantive errors** (no missing imports, wrong types, or unresolved symbols across all new modules)
- Host-side file integrity: all reviewed files complete, properly closed, correct endings
- Code review findings: imports resolve; server route uses server-only client + env; engine modules contain no client-only code (safe for the API route); gates (consent/emergency) remain first in every flow; no `service_role` usage anywhere; no health data in any added logging

## What failed / couldn't complete

- **Full `tsc` in sandbox:** truncation artifacts only (mount issue, not code)
- **`next lint`:** no ESLint config exists in the repo — lint has never been set up (the command prompts for initial config). Not created during stabilization (config choice belongs to the founder locally: accept "Strict" when prompted)
- **`next build` / dev server in sandbox:** webpack over the mount is impractically slow and compiles the same stale copies — not meaningful

## What was fixed

Nothing required a code fix — no real breakage found. (Fixes during the batch itself: the mount truncation was detected twice and affected files re-verified/rewritten at the time.)

## Issues identified (review findings, not breakage)

| Finding | Type | Action |
|---|---|---|
| `src/lib/mockCouncil.ts` no longer used by any page (replaced by `src/lib/council/*`) | Dead code | Leave until after local verification; delete in a cleanup commit |
| Council UI runs the engine client-side and inserts rows itself; the new `/api/council` route exists in parallel and is unused by the UI | Duplicate path (by design — route is M-016 prep) | Acceptable; UI switches to the route in mission M-017 |
| Photo-upload consent is a UI checkbox, not a stored consent scope | Unsafe assumption (mild) | Fine for family POC; revisit with consent-model work |
| Lifestyle extras (mood/bowel/smoking/alcohol/cycle) overload `diet_notes` as labeled text | Schema gap (recorded) | Dedicated schema mission later |
| Hindi/Hinglish safety strings (emergency/consent keys) are AI drafts | Safety-language risk | **Founder native-speaker review required before family uses non-English UI** |
| Language + active-member persistence uses localStorage | Assumption | Fine per-device; document for family onboarding |

## Remaining risks

1. Local verification not yet run — `npx tsc --noEmit` and `npm run dev` on the founder's machine are the true gate (highest priority).
2. Eleven missions shipped without intermediate deploys; the one-mission-one-deploy discipline resumes after this stabilization commit.
3. ESLint never configured — set up locally (`npm run lint`, choose Strict).
4. Sensitive-session flag is computed in engine output but not persisted as a column; audit view derives it from agent rows (works, but fragile if agent ids change).

## Screens to manually test (in order)

Login → Dashboard (companion note, lifestyle snapshot) → Symptoms (normal save + encouragement; red-flag phrase → banner, no warmth) → Timeline (all 8 event types, filters, both empty states) → Labs (trends panel) → Lifestyle (save, history, female-member cycle field) → Photos (area+consent required, `[area]` caption) → Council (normal / worried / "diagnose me" / emergency / multi-domain cap) → Audit (session detail, QC passed, emergency prominence) → Summary (allergies first, trends, recommendation from council, print preview A4) → Founder dashboard (counts) → Language switch (nav re-renders hi/hinglish, persists) → Settings consent off → council refuses → on again.

## Recommended commit message

```
chore(stabilize): post-batch review — verified integrity, documented findings, no code fixes required
```
