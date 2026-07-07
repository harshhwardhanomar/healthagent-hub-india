Status: Draft
Last updated: 2026-07-07

# M-03 (Sprint 03): Orchestrator v1 — Routing Skeleton + Agent Cap

## Goal

A routing layer classifies each council question and selects which agents run: Safety Guard + General Physician always, plus at most **2** routed specialists — enforced in code, ready for Sprint 04's specialist roster.

## Why

ADR-005: selected agents, never all agents — tokens are money, noise is a safety problem. Building the router *before* the specialists exist means Sprint 04 plugs agents into a tested routing system instead of bolting routing onto a live zoo.

## Files to read first

Sprint 03 M-01 + M-02 implementations · `docs/adr/ADR-005-max-selected-agents-not-all-agents.md` · `docs/architecture/ai-council-architecture.md`.

## In scope

- Router step between the gates and the agents: classifies the question into domains (dermatology, dental, pediatric, gynecology, sexual-health, mental-health, general) via one cheap/fast LLM classification call with a fixed label set.
- Agent selection rule in code: Safety Guard (always) + GP (always) + up to 2 specialists whose domains matched. **The cap is a constant, not a prompt instruction.**
- With no specialists implemented yet, routing decisions are computed and **stored** (in the session record) but only GP runs — giving real routing-accuracy data before Sprint 04 ships specialists.
- Unclassifiable/ambiguous questions → GP only. Uncertainty resolves toward the generalist.

## Out of scope

The specialist agents themselves (Sprint 04) · user-facing routing display · manual specialist selection · changing gate order (gates remain strictly upstream).

## Steps

1. Design the fixed domain label set (align with the P-002 roster).
2. Implement classification call; fail-safe = general.
3. Enforce the cap in the selection function; unit-testable pure function preferred.
4. Store routing decisions with each session.

## Acceptance criteria

- [ ] "Diya has a rash on her arm for a week" → routes dermatology (+ pediatric), stored with session; GP answers.
- [ ] "Feeling stressed and not sleeping" → mental-health domain stored.
- [ ] Gibberish/ambiguous question → general only, no error.
- [ ] Selection function provably never returns > 2 specialists (test with a question matching 4+ domains).
- [ ] Classification failure → GP-only flow, user unaffected.

## Safety notes

Router runs AFTER consent and emergency gates — an emergency question must never reach classification. Verify order in code.

---
*Completion note (fill on done): date · outcome · routing accuracy notes from family questions*
