Status: Draft
Last updated: 2026-07-07

# Security Checklist (per mission)

**Why:** AI-generated code fails security in *predictable* ways — keys pasted into code, RLS bypassed "temporarily," data logged for debugging and left there, public buckets created for convenience. This list targets exactly those patterns. Run it on the diff of every mission that touches data, auth, storage, or AI.

## Secrets

- [ ] No keys, tokens, URLs-with-tokens, or passwords anywhere in the diff.
- [ ] `.env.local` untouched by the diff (never committed, never read into client bundles beyond `NEXT_PUBLIC_*`).
- [ ] `service_role` key not referenced anywhere. (It bypasses RLS — its appearance is an automatic reject.)

## Data access

- [ ] All new queries go through the authenticated Supabase client (RLS-enforced) — no admin clients, no raw SQL endpoints.
- [ ] Two-account test if queries changed: second test account sees zero of the first account's data.
- [ ] Any new API route validates the session before touching data.

## Storage

- [ ] No new buckets. (Bucket creation is a schema-level mission with explicit review.)
- [ ] Photo access still via signed URLs with expiry — no public URLs, no long-lived links.

## Leakage

- [ ] No health data in `console.log`, error messages, or thrown errors — grep the diff for `console.` and check what's interpolated.
- [ ] No new third-party requests (fonts, CDNs, analytics, APIs). External calls carrying health data are forbidden; external calls at all need a mission that says so.
- [ ] No health data in URL query strings (URLs end up in logs and browser history).

## AI-specific (missions touching council/LLM code)

- [ ] Context sent to any model is the minimum the feature needs — not "the whole record because it's easier."
- [ ] Consent gate checked *in the code path*, before the model call, not just in UI.
- [ ] Model outputs treated as untrusted: rendered as text, never as HTML, never executed, never written to the database as trusted fields without the flow that stores them per-agent (`agent_outputs`).
- [ ] Prompt text contains no real family data as "examples."

## Injection & input

- [ ] User input rendered via React defaults (no `dangerouslySetInnerHTML` anywhere in the diff).
- [ ] File uploads (if touched): type and size validated before storage.

**Failure rule:** secrets or RLS bypass in a diff → reject entirely, rotate any exposed key in Supabase immediately, restart mission clean.
