Status: Draft
Last updated: 2026-07-07

# M-016: Secure LLM API Route

## Goal

One server-side API route is the only place LLM calls can happen: key in server env, session-authenticated, consent-checked, emergency-checked, rate-limited — built and verified *before* any council code uses it.

## Why

Infrastructure before features: every safety property of the real council (Sprint 4's rules) is enforceable only if there is exactly one door to the model. Building the door first — with its checks inside the route, not in the UI — means M-017+ cannot accidentally create an unguarded path.

## Files likely touched

- NEW: server route (e.g., `src/app/api/council/route.ts`) — the single LLM door
- NEW: server-only LLM client module (reads key from `process.env`, never `NEXT_PUBLIC_*`)
- `.env.local.example` (documented placeholder, no real key)
- NOT `mockCouncil.ts` yet (M-017), NOT gates' code (the route *calls* them), NOT schema

## Step-by-step implementation plan

1. Provider choice: one provider, one model, named in the completion note. Key in server env var (e.g., `LLM_API_KEY`); grep-verify it appears in no client bundle path.
2. Route checks, in order, server-side: (a) valid session → else 401; (b) `ai_council` consent in `consents` → else refuse with clear code; (c) emergency scan (`emergency.ts`) on the incoming question → red-flag: store `stopped_emergency`, return the emergency response, **no model call**; (d) only then call the model.
3. Request contract: `{ memberId, question, agentSpec }` — the route builds the model context server-side from the database (client never sends assembled health context; it sends ids).
4. Basic protections: per-account rate limit (crude counter is fine at POC scale), request timeout, max-token cap per call (cost ceiling), error responses that never leak provider details.
5. `COUNCIL_MODE=mock|real` env flag honored at the route level — `mock` short-circuits to the mock pipeline.
6. Verification build: `npm run build` + inspect output — key present in zero client artifacts.

## Acceptance criteria

- [ ] Key: server env only; grep of build output finds no key material or provider secrets client-side. **Hard blocker.**
- [ ] Unauthenticated call → 401. Consent-off call → refusal, zero provider requests (verify via provider dashboard/log count).
- [ ] Red-flag question → `stopped_emergency` stored, emergency payload returned, zero provider requests. **Hard blocker.**
- [ ] Normal call in `real` mode → model responds; in `mock` mode → mock responds; flag flip requires no code change.
- [ ] Timeout and provider-down simulated → graceful error shape, session recorded with error status.

## QA checklist

- [ ] Rate limit triggers under a burst loop; recovers.
- [ ] Max-token cap present and hit-tested.
- [ ] No health data or provider errors in server logs (grep the added code for `console.`).
- [ ] `docs/coder/security-checklist.md` run on the diff — AI section fully.
- [ ] `docs/coder/qa-checklist.md` sections 3–4.

## Safety/privacy notes

Route-internal checks are the enforcement (UI checks are courtesy). Context sent to the provider is the minimum the agent needs — assembled server-side, logged never. **No real family PHI in prompts during development:** all dev/testing of this route uses `seed.sql` personas (Aravind/Lakshmi/Diya are fictional seed data) or synthetic text — the founder flips `COUNCIL_MODE=real` for family data only after M-018's guard is live.

## What NOT to change

- `emergency.ts`, consent logic (called, not modified)
- No streaming, no multi-provider abstraction, no client-side SDK
- Schema; mock pipeline behavior

## Suggested commit message

```
feat(llm): single secure server-side LLM route with gate checks, cap, and mode flag
```

---
*Completion note (fill on done): date · outcome · provider/model · verified no-key-in-bundle (date)*
