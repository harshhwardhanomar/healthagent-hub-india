Status: Draft
Last updated: 2026-07-06

# AI Medical Council — Architecture

**What it is:** a panel of AI agents a family can consult for health *guidance* — better questions, patterns worth mentioning, specialist direction, plain-language report explanations. **Never diagnosis, never prescriptions (ADR-002).**

**Why a council instead of one chatbot:** separating roles makes safety enforceable. A dedicated Safety Guard can veto; a Doctor Prep agent keeps output pointed at real doctors; specialists stay in their lane. One monolithic chatbot blurs exactly the lines we need to keep sharp.

## The flow (already built, currently with mock agents)

```
User question
   │
   ▼
1. Consent gate      — is the `ai_council` consent ON? If not, stop.
   │
   ▼
2. Emergency gate    — src/lib/emergency.ts scans the question.
   │                   Red-flag? Show 112/108/104 banner, store session
   │                   as `stopped_emergency`, and STOP the AI flow.
   ▼
3. Orchestrator      — picks ONLY the relevant agents (ADR-005):
   │                   Safety Guard (always) + General Physician (always)
   │                   + at most a few selected specialists.
   ▼
4. Agents respond    — each output stored in `agent_outputs`.
   │
   ▼
5. Response shown    — with disclaimers; session stored in `council_sessions`.
```

**Why gates before agents:** consent and emergency checks are deterministic code, not AI. Safety-critical decisions must never depend on an LLM behaving well.

## The agents

| Agent | Role | Why |
|---|---|---|
| **Safety Guard** | Always active. Checks questions/answers for danger, blocks diagnosis/prescription language | The non-negotiable safety layer |
| **General Physician** | Always active. General guidance, decides what's worth a doctor visit | Every consultation needs a generalist anchor |
| **Specialists** (cardio, endo, derm, …) | Activated only when relevant | Depth without noise |
| **Doctor Prep** | Turns the session into questions to ask a real doctor | Keeps the product pointed at doctors, not around them (ADR-002, ADR-006) |

## Why "max selected agents, not all agents" (ADR-005)

Running every agent on every question wastes tokens (= money), slows responses, and buries useful output in noise. The Orchestrator selects: Safety Guard + General Physician + at most a small capped number of relevant specialists.

## Why mock first (ADR-004)

`src/lib/mockCouncil.ts` returns topic-aware canned responses today. This let us build and test the *entire safe flow* — consent gate, emergency gate, session storage, per-agent outputs — for free. Swapping in a real LLM later means replacing one function (`runMockCouncil()`); the safety architecture around it does not change.

## Hard rules (regardless of which LLM we use)

1. No diagnosis. No prescriptions. No dosage advice. Ever.
2. Emergency gate runs *before* any model call.
3. Every session and agent output is stored — full audit trail.
4. Every response carries the standard disclaimer (`/compliance/safety-disclaimers.md`).
5. AI output always ends by pointing to a real doctor when medical action is implied.
