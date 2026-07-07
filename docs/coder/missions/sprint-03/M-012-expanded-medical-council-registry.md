Status: Draft
Last updated: 2026-07-07

# M-012: Expanded Medical Council Registry (Mock)

## Goal

A typed agent registry defines the full council roster and an orchestrator selects which agents respond — Safety Guard always first, General Physician always active, max selected specialists, never all agents — running entirely on mock personas.

## Why

P-002 + ADR-005 in executable form. The registry/orchestrator is the council's skeleton; building it in mock mode gives real routing data (which domains family questions actually hit) before a single paid token, and Sprint 4 plugs a real engine into a *tested* structure.

## Files likely touched

- New `src/lib/council/registry.ts` (or equivalent): agent definitions
- New orchestrator/routing module (keyword/topic classifier — mock-grade, interface designed for later LLM classification)
- `src/lib/mockCouncil.ts` refactored to run selected agents from the registry
- Session storage: routing decision saved with each session
- NOT gates, NOT schema

## Step-by-step implementation plan

1. Registry entries (typed): `{ id, name, domain, alwaysActive, sensitive, mockPersona }` for:
   General Physician (**alwaysActive: true**) · Dermatologist · Dentist · Gynecologist · Pediatrician · Sexual Health Specialist (**sensitive**) · Psychologist (**sensitive**) · Psychiatrist (**sensitive**). Safety Guard is NOT a registry specialist — it is a pipeline stage that wraps every response (position not configurable).
2. Orchestrator: classify the question to domains (mock-grade keyword mapping, interface: `classify(question) → domains[]`), then select: General Physician + up to **2** matched specialists. **The cap is a code constant.** Unclassifiable → GP only.
3. Pipeline order hard-coded: consent gate → emergency gate → orchestrator → selected agents (mock) → Safety Guard pass (M-018's future home; in mock, a stub stage that exists and logs) → render with disclaimers.
4. Sensitive agents: sessions routed to them flagged sensitive in storage; excluded from any summary/prep surface without explicit user action. Mock personas for sensitive agents use judgment-free tone; Psychiatrist mock never mentions medications.
5. Per-agent outputs stored in `agent_outputs` (existing pattern); routing decision + selected agents stored with the session.
6. UI: responding agents labeled by name/role; non-selected agents simply absent (no "8 agents thinking" theater).

## Acceptance criteria

- [ ] "Diya has a rash" → GP + Dermatologist + Pediatrician-capped-at-2 logic verified (cap test with a 4-domain question).
- [ ] All-agents activation impossible: selection function unit-provably returns ≤ 3 responders (GP + 2).
- [ ] Sensitive-routed session flagged; generating a summary afterward shows none of its content.
- [ ] Gibberish question → GP only, no error.
- [ ] Every response path passes the guard stage stub (log evidence); disclaimers on all outputs.

## QA checklist

- [ ] Emergency phrase → banner before any routing occurs (order verified in code and behavior).
- [ ] Consent off → nothing runs.
- [ ] Mock personas for all 8 agents respond in-character and in-bounds for their domains.
- [ ] Psychiatrist mock: zero medication mentions across its canned battery.
- [ ] `docs/coder/qa-checklist.md` sections 3–4.

## Safety/privacy notes

No diagnosis, no prescription — audit all 8 personas' canned text against ADR-002. Safety Guard's position (always first around outputs, non-configurable) is architecture, not preference. Sensitive-session exclusion is a privacy contract that Sprint 4+ inherits — test it here while it's cheap.

## What NOT to change

- Consent/emergency gates and their order upstream of everything
- Schema; existing `agent_outputs` shape
- No LLM calls; no new dependencies

## Suggested commit message

```
feat(council): agent registry, orchestrator routing with hard cap, sensitive-session flagging
```

---
*Completion note (fill on done): date · outcome · observed routing accuracy on family questions*
