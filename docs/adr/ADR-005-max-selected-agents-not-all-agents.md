Status: Draft
Last updated: 2026-07-06

# ADR-005: Max Selected Agents, Not All Agents

**Decision status:** Accepted

## Decision

The **Orchestrator activates only relevant agents** for each AI Council question. The working set is: **Safety Guard + General Physician + at most a small selected number of specialists**. All agents never run at once.

## Reason (why)

Running all agents on every question **wastes tokens, slows responses, and creates noise**. Tokens are money — for a solo founder, cost discipline decides whether the AI Council is sustainable at all. Latency matters — a worried family member won't wait for ten agents. And noise is a safety problem in itself: five irrelevant specialist opinions bury the one answer that matters.

## Consequences

- The Orchestrator is a routing step that classifies the question and selects agents *before* any specialist runs.
- Two agents are non-optional: **Safety Guard** (safety layer) and **General Physician** (generalist anchor). Specialists are additive and capped.
- Each agent's output is stored separately in `agent_outputs`, so we can audit whether the Orchestrator picked well and tune it.
- Cost per session stays roughly constant as we add more specialist agents to the roster — the roster can grow without the bill growing.

## Alternatives considered

- **All agents, every time:** rejected — cost scales with roster size, responses get slower and noisier, and most output is irrelevant to any given question.
- **Single mega-agent with one long prompt:** rejected — blurs the role separation that makes safety enforceable (the Safety Guard must be able to veto independently), and one giant prompt is harder to test and improve than focused agents.
- **User manually picks specialists:** rejected as the default — families don't know which specialist matters; that's part of what the product is for. (Manual override may come later.)
