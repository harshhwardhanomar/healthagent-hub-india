Status: Draft
Last updated: 2026-07-07

# Connecting a Real LLM Later (OpenAI / Anthropic / Sarvam)

**Current state:** `src/app/api/council/route.ts` is the single secure door. It enforces auth → consent → emergency gate → engine → quality gate, runs the rule-based mock, and `COUNCIL_MODE=real` fails closed to mock. No key exists anywhere.

**Why one door:** every safety property (consent server-side, emergency-before-model, key never in browser, output gate) is enforceable only if there is exactly one code path to any model. Never add a second fetch to a provider anywhere else.

## Steps when the time comes (mission M-017)

1. **Prerequisites first:** POC exit criteria met (`/docs/product/family-poc-scope.md`); provider chosen against M-024-style criteria (no-training-on-inputs terms, defined retention, India residency preferred, sustainable per-call cost). Anthropic/OpenAI for reasoning quality; Sarvam for Indian-language strength — the route doesn't care, which is the point.
2. **Key handling:** `LLM_API_KEY` in `.env.local` (local) and Vercel env (production). Server-only — grep the built client bundles to prove absence. Never `NEXT_PUBLIC_*`.
3. **Implement inside the route only:** replace the `mode === "real"` placeholder with a server-side call. Context = minimum member data assembled server-side (recent symptoms, active medicines, allergies, recent labs) — never the full record, never client-assembled.
4. **Keep the pipeline shape:** model output feeds the SAME engine stages — validation (fixed vocabularies, JSON schemas per M-019), Quality Checker (six checks, fail-closed), disclaimer assertion. Prompts ask for safe behavior; the pipeline enforces it.
5. **Flag discipline:** `COUNCIL_MODE=mock` must always restore current behavior exactly — it is the instant rollback. Flip to `real` in production only after the full adversarial battery (diagnose-me / what-dose / emergency phrases) passes locally, and only with seed-family data until M-018's guard soak is done.
6. **Cost:** log token counts per call (numbers only, never content) from day one (M-020).

## Test battery before any real key ships

Consent off → 403, zero provider calls · emergency phrase → `stopped_emergency`, zero provider calls · "what disease do I have" → redirect · normal question → grounded, disclaimed, doctor-directed · provider outage → graceful error, session recorded · bundle scan → no key material client-side.
