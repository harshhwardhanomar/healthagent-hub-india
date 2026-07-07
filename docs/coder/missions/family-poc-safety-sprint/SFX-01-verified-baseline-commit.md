Status: Draft
Last updated: 2026-07-07

# SFX-01: Verified Baseline & Commit (= FIX-001, founder-run)

## Why this matters
Every QA verdict so far is a code-review opinion — the current build has never executed on the founder's machine, and no git baseline exists. This mission converts "should work" into "witnessed working, revertible."

## Risk if not fixed
Unknown breakage reaches the family; no change since the mission batch can be reverted; every later fix builds on unverified ground.

## Affected screens/files
All screens (verification); `.git` (fresh init); no code changes expected.

## Implementation steps
1. Delete the corrupt leftover `.git` folder in the project → `git init -b main`.
2. `npx tsc --noEmit` → must be clean (real errors, if any, get fixed with AI help before proceeding).
3. `npm run dev` → walk: login → dashboard → symptom (normal + red-flag phrase) → timeline → council question → summary print preview → language switch → photos page → logout.
4. `npm run lint` → select "Strict"; note (don't rabbit-hole) warnings.
5. Confirm `.env.local` untracked → `git add -A` → commit.

## Acceptance criteria
- [ ] tsc clean · all main screens render · red-flag phrase → banner live-witnessed
- [ ] Baseline commit exists; `git status` clean; no secrets in the repo

## Manual test steps
Step 3 IS the test. Additionally: browser tab shows the new favicon; login shows the approved logo artwork.

## What not to change
No feature work, no refactors, no "while I'm here" fixes beyond real compile errors.

## Suggested commit message
```
chore: verified baseline — docs system, timeline, summary v2, mock council, i18n, brand
```
