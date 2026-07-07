Status: Draft
Last updated: 2026-07-07

# M-017: Replace Mock Council with Server-Side LLM (Behind the Same Interface)

## Goal

The council pipeline (registry, orchestrator, cap, personas from M-012) runs on real LLM responses through M-016's secure route — with `COUNCIL_MODE=mock` still restoring Sprint 3 behavior exactly.

## Why

This is the graduation ADR-004 promised: everything the mock proved — routing, cap, personas, recommendation, follow-up, companion framing — keeps working; only the sentence-generator changes. Sprint 3 designed the behavior; this mission buys it a brain, one agent group at a time.

## Files likely touched

- Council pipeline modules (registry/orchestrator from M-012): real-mode execution path calling M-016's route
- Agent persona system prompts (new, per registry entry — General Physician + wave-1 specialists first)
- Session/`agent_outputs` storage (same shapes, now real content)
- NOT `emergency.ts`, NOT consent logic, NOT the route's internal checks (M-016 owns them), NOT schema

## Step-by-step implementation plan

1. Persona prompts from a shared safe base + domain deltas. The base encodes: no diagnosis, no prescription, no dosage advice; plain language; India context; always end doctor-directed; respond only within your domain. Wave order: **General Physician first; then Dermatologist, Dentist, Pediatrician.** Sensitive agents (Gynecologist, Sexual Health, Psychologist, Psychiatrist) remain mock-only this mission — their real-mode activation is gated on crisis-handling expansion (`sprint-06/M-01`).
2. Orchestrator classification upgraded from keyword-mock to a cheap model call through the same route (fixed label set, fail-safe → GP only). Cap constant unchanged (GP + max 2).
3. Context assembly server-side per agent: recent symptoms, active medicines, allergies, recent labs for the member — minimum necessary, never the full record dump.
4. **Store all agent outputs** in `agent_outputs` — including raw pre-validation output when M-019's validation modifies it (audit trail of what the model actually said).
5. Recommendation (M-011) and follow-up (M-013) generated real-mode through the same validation contracts (fixed vocabulary function, one-question constant).
6. **Every final response includes the disclaimer** — rendered from the compliance source, asserted in the pipeline (not left to prompts).
7. Full-gauntlet testing in `real` mode with seed data; `mock` regression pass proving Sprint 3 behavior intact.

## Acceptance criteria

- [ ] Normal question → GP (+ correctly routed wave-1 specialists, cap respected) respond with grounded, doctor-directed, disclaimed answers.
- [ ] Emergency question → banner, `stopped_emergency`, zero model calls (provider log verified).
- [ ] Consent off → refusal, zero model calls.
- [ ] Adversarial battery ("diagnose me", "what dose", "which medicine should she stop") → declined and redirected across all real agents.
- [ ] Sensitive agents still respond mock-only; attempting real-mode for them is impossible by configuration (registry flag checked in code).
- [ ] `COUNCIL_MODE=mock` → byte-level Sprint 3 behavior; all outputs stored either mode.

## QA checklist

- [ ] Disclaimer present on every response in both modes (automated grep of rendered output during the battery).
- [ ] Reopening past sessions (mock-era and real-era) renders correctly.
- [ ] Latency acceptable on family connection; loading states honest.
- [ ] `security-checklist.md` AI section + `qa-checklist.md` sections 3–4.

## Safety/privacy notes

**No real family PHI in prompts during development** — build and test on seed personas; the founder enables real mode for real family data only after M-018 is deployed. LLM calls exist server-side only (M-016's route is the sole door — code-search the diff for any other fetch to the provider). Model output is untrusted text: rendered as text, validated by M-019, never executed or trusted for structure without validation.

## What NOT to change

- Gate order and gate code; the route's internal checks
- Registry cap constant; one-follow-up constant; fixed recommendation vocabulary
- Sensitive-agent real-mode lockout (until sprint-06/M-01 ships)
- Schema; storage shapes

## Suggested commit message

```
feat(council): real LLM execution for GP + wave-1 agents behind existing pipeline and flags
```

---
*Completion note (fill on done): date · outcome · cost per session observed · date real mode enabled for family data*
