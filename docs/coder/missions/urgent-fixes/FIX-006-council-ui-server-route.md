Status: Draft
Last updated: 2026-07-07

# FIX-006: Council UI → Server Route (single enforced path)

- **Issue:** council UI runs the engine client-side and inserts rows itself; the secure `/api/council` route (auth + consent + emergency enforced server-side) exists in parallel, unused. Consent is currently enforceable client-side only in the UI path. (Known-issues #4.)
- **Severity:** High (privacy/architecture) — and a prerequisite for the real-LLM phase
- **Why it matters:** one door means consent/emergency checks can't be bypassed by any future UI mistake; storage happens where checks happen.
- **Affected:** `src/app/(app)/council/page.tsx` (call route instead of engine) · `src/app/api/council/route.ts` (session + agent_outputs inserts move here; light member context assembly) · no engine changes

## Implementation steps
1. Move session insert + agent_outputs flattening (incl. recommendation/discovery/prep/QC rows) into the route after `runCouncil`.
2. Route assembles the light context server-side (recent symptom text, photo presence, ageYears from member DOB) — client sends `{memberId, question}` only.
3. UI: replace direct engine call with `fetch('/api/council')`; render from the returned CouncilResult; handle 401/403 (consent-off message) and error shapes gracefully.
4. Keep the UI's pre-flight emergency check for instant banner UX — but the route's own gate remains authoritative (defense in depth).
5. Verify audit view still reads sessions identically (same rows, same shapes).

## Acceptance criteria
- [ ] Consent off → route returns 403 and UI shows the consent message; zero engine execution (server log check)
- [ ] Emergency phrase → `stopped_emergency` recorded by the route; banner shown; no output rows
- [ ] Normal/sensitive/redirect sessions behave and store byte-identically to before (compare audit view before/after)
- [ ] No client-side supabase inserts remain in council/page.tsx

## QA test
qa-checklist §3 full · council cases 3, 25, 9 (sensitive flag survives) · second-account isolation re-check.

## What not to change
Engine logic, registry, cap, QC · `COUNCIL_MODE` behavior (still mock) · no LLM key, no real calls.

## Suggested commit message
```
refactor(council): UI consumes /api/council — consent and emergency enforced server-side on a single path
```
