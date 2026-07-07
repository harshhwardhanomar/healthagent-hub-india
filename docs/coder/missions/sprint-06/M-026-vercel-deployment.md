Status: Draft
Last updated: 2026-07-07

# M-026: Vercel Deployment (Production Setup Verified)

## Goal

Production deployment on Vercel is fully configured and verified: correct environment variables, green build, working production checks, and a rehearsed one-click rollback.

## Why

The family beta (M-028) rides on this deployment — it must be boring and reversible before anyone depends on it. Most production incidents at this scale are configuration incidents: a missing env var, a key in the wrong place, an untested rollback. This mission spends an hour making those impossible instead of debugging them at 11 pm.

## Files likely touched

- Vercel project settings (dashboard, not repo): environment variables, project config
- `.env.local.example` (kept in sync as the documented variable list)
- Possibly `next.config.mjs` review (no changes expected)
- NO application code changes expected — configuration and verification mission

## Step-by-step implementation plan

1. **Environment variables** in Vercel → Settings → Environment Variables, against the documented list:
   - `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon key ONLY
   - `LLM_API_KEY` (if Sprint 4 shipped) — server-side, **not** `NEXT_PUBLIC_*`
   - `COUNCIL_MODE` — explicit value set (know what production runs)
   - **Absent by verification: `SUPABASE_SERVICE_ROLE_KEY` or any service-role material. Its presence is an automatic stop.**
2. Verify `.env.local.example` lists exactly the needed variables with placeholder values — it is the setup contract.
3. Build check: push → Vercel build green; review build log for warnings worth acting on; confirm no secret values echoed in build logs.
4. **No service role key in frontend:** download/inspect the production build's client bundles — search for key fragments and `service_role`; also grep the repo. Belt and suspenders.
5. Production smoke pass: login → member switch → timeline → summary print preview → **emergency gate test** (red-flag phrase → 112/108/104 banner) → council consent behavior.
6. **Rollback rehearsal:** Deployments → previous good deployment → Promote to Production → verify app serves it → re-promote current. Time it; write the steps in the completion note. An unrehearsed rollback is a hope, not a plan.

## Acceptance criteria

- [ ] All required env vars present in Vercel; service-role key provably absent from Vercel env, repo, and client bundles.
- [ ] Production build green; production URL passes the full smoke pass including the emergency banner.
- [ ] Rollback rehearsed end-to-end and timed (target: under 3 minutes).
- [ ] `.env.local.example` matches reality.
- [ ] Preview deployments confirmed working for branches (risky changes get preview URLs).

## QA checklist

- [ ] `docs/coder/release-checklist.md` full pass.
- [ ] Production tested from an actual family phone on mobile data (not just founder's laptop on wifi).
- [ ] Supabase URL points at the production (Mumbai) project — not a test project.
- [ ] No console errors on production main screens.

## Safety/privacy notes

Production is where real family health data will live — the emergency gate test on *production* is non-negotiable before M-028 invites the family. Environment variables are the #1 leak vector at this scale: anon key public is fine (RLS is the lock); service key public is total compromise.

## What NOT to change

- No custom domain (POC doesn't need it), no Vercel add-ons/analytics
- No application code "quick fixes" during this mission — config only; code issues found become fix missions
- Supabase configuration (M-027 owns it)

## Suggested commit message

```
chore(deploy): verified production configuration and rollback procedure
```

---
*Completion note (fill on done): date · outcome · rollback time · bundle-scan clean (date)*
