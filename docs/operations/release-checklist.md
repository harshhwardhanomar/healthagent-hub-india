Status: Draft
Last updated: 2026-07-06

# Release Checklist

**Why this document:** with Vercel, `git push` *is* deployment — which is wonderful and dangerous. This checklist is the discipline layer between "it works on my laptop" and "my family's health app in production." It's short on purpose: a checklist too long to follow protects nobody.

## Before pushing

- [ ] Change tested locally (`npm run dev`) — the actual feature, not just "it compiles".
- [ ] **Testing checklist run** (`testing-checklist.md`) — sections 1–3 at minimum. Safety and privacy failures block the release, no exceptions.
- [ ] No secrets in the diff — quick scan for keys, passwords, URLs with tokens. `.env.local` is not staged.
- [ ] Schema change? Applied to Supabase **before** the code that depends on it deploys (*why: the app deploys in ~1 minute; a missing column breaks production instantly*), and documented in `/architecture/data-model.md`.
- [ ] New feature that moves data anywhere new? Consent scope added first (`/compliance/consent-model.md`).
- [ ] Docs updated if the change alters a decision or behavior described in `/docs` — with `Last updated:` refreshed.

## Push and deploy

- [ ] Push to GitHub → Vercel builds automatically.
- [ ] Watch the Vercel build — confirm it goes green.

## After deploy (5-minute production check)

- [ ] Open the production URL, log in.
- [ ] Timeline loads with real data.
- [ ] Doctor summary generates and prints.
- [ ] One red-flag phrase in the symptom tracker → emergency banner appears.
- [ ] One quick AI Council question → consent gate and disclaimer behave.

## If something is wrong

**Roll back first, debug later.** Vercel → Deployments → last good deployment → *Promote to Production* (under a minute — see `vercel-deployment-guide.md`). *Why this order:* the family may need the app before a doctor visit today; a working old version beats a broken new one every time.

## Timing rule of thumb

Don't deploy right before a family doctor visit or late at night. Deploy when there's time to run the 5-minute check and roll back calmly. A solo founder's release process is: **small changes, checked, reversible.**
