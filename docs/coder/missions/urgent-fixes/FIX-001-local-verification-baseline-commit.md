Status: Draft
Last updated: 2026-07-07

# FIX-001: Local Verification + Baseline Commit

- **Issue:** the entire mission batch (timeline, summary v2, council, brand, i18n…) has never been verified on the founder's machine; no git baseline exists. (Stabilization S1.)
- **Severity:** Critical (process blocker — nothing else ships before this)
- **Why it matters:** an unverified, uncommitted codebase means unknown breakage could reach the family, and no change since the batch is revertible.
- **Affected:** everything; founder's machine (this is a founder-run mission, no AI session needed)

## Implementation steps
1. In the project folder: delete the corrupt leftover `.git` folder → `git init -b main`.
2. `npx tsc --noEmit` — must be clean (expected; sandbox artifacts were mount-only). Fix anything real with AI help before proceeding.
3. `npm run dev` → walk the smoke path: login → dashboard → symptom (normal + red-flag) → timeline → council question → summary print preview → language switch → logout.
4. `npm run lint` → choose "Strict" when prompted; fix or note warnings.
5. `git add -A` (confirm `.env.local` NOT staged — `.gitignore` covers it) → commit.

## Acceptance criteria
- [ ] tsc clean · dev server renders all main screens · red-flag phrase → banner
- [ ] Baseline commit exists; `git status` clean; `.env.local` untracked

## QA test
Smoke path above IS the QA. Any failure → note it, get it fixed, re-run before committing.

## What not to change
No code edits during verification beyond fixing real found errors; no feature work.

## Suggested commit message
```
chore: verified baseline — full documentation system, timeline, summary v2, mock council, i18n, brand
```
