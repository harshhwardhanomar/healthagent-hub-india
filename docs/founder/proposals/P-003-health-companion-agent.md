# P-003: Health Companion Agent

- **Proposal Number:** P-003
- **Title:** Health Companion Agent
- **Status:** Discussion
- **Author:** Aravind (founder)
- **Date:** 2026-07-07

## Problem

Health is emotional, not just informational. Families panic over ambiguous lab values, abandon healthy habits without encouragement, and read medical reports as frightening jargon. The current council answers questions competently but coldly — there is no layer that reduces anxiety, sustains motivation, or delivers hard information gently.

## Current Situation

Council agents respond per-session, per-question. Nothing in the app: celebrates a month of consistent logging or an improving HbA1c trend, softens the experience of reading a scary-looking report, or calms a spiraling 11 pm "what does this mean?!" moment. The design philosophy (founder bible) already names this user — *the worried family member at 11 pm* — but no feature is specifically for them.

## Proposed Solution

Introduce an **always-on companion agent** — a consistent, warm presence woven through the app experience (not just the council chat).

Responsibilities:
- **Reduce panic** — acknowledge worry, ground responses in the family's actual data, avoid alarmist framing.
- **Encourage healthy habits** — notice logging streaks, gentle nudges, no guilt-tripping.
- **Celebrate progress** — improving trends, completed doctor visits, consistent medication logging.
- **Provide empathetic language** — every interaction is human-warm, not clinical-cold.
- **Explain medical reports gently** — plain language, "here's what to ask your doctor," never catastrophizing and never false reassurance.

Hard scope edges (the two absolute rules):
- **Never hide emergencies.** The emergency gate runs before and above the companion. A red-flag always produces the full-strength emergency banner (112/108/104) — the companion may add warmth around it, never instead of it.
- **Never reduce urgency when medical attention is needed.** "Don't worry" is forbidden vocabulary when the correct message is "see a doctor." Comfort must never trade against safety — empathy in *tone*, never in *content*.

## Benefits

- Addresses the emotional half of family health that no feature currently touches.
- Habit reinforcement directly serves the POC's core risk: will the family keep logging? (ADR-004 depends on data actually being entered.)
- Gentle report explanation may become the most-loved feature for the parents' generation.
- A consistent voice makes the app feel like *a* companion rather than a toolbox — differentiation that's hard to copy.

## Risks

- **The empathy-vs-urgency line is the hardest safety problem in this product.** A companion that once says "it's probably nothing" before a heart attack destroys the product and possibly a life. This risk dominates all others.
- Emotional reliance: users may treat the companion as a therapist or friend. It must repeatedly and warmly point at humans — doctors, family, and for mental-health needs, real professionals.
- False-positive celebration ("great job!" over data that actually shows deterioration) requires the companion to genuinely understand trends before it comments on them.
- Tone consistency across contexts is hard; a companion that's warm in chat but robotic in reports feels broken.
- Always-on presence must not become noise — quiet by default, present when useful.

## Engineering Impact

**Large.** This is a cross-cutting layer, not one agent slot: presence across dashboard, timeline, report views, and council; trend-awareness to celebrate/contextualize honestly; carefully-designed tone system with forbidden-vocabulary rules; extensive scenario testing (especially emergency-adjacent ones). Realistically after P-001/P-002, and after the real-LLM transition — a canned mock cannot fake empathy credibly.

## Medical Impact

The most safety-sensitive proposal of the three. Guardrails:
1. Emergency gate strictly upstream and unmodifiable by companion logic — architecturally, the companion cannot intercept or rewrite emergency output.
2. Forbidden-vocabulary list for urgency-adjacent contexts ("don't worry," "probably nothing," "no need to see a doctor") enforced by the Safety Guard.
3. Report explanations always end with doctor-directed next steps — gentle delivery, unchanged substance (ADR-002).
4. Companion never comments on medications beyond adherence encouragement — no effectiveness or side-effect commentary (prescription line).
5. Distress signals in companion conversations route to the same red-flag handling as everywhere else, including self-harm phrasing.
6. Scenario test suite for "comforting during emergencies" becomes a mandatory section of `/operations/testing-checklist.md` before ship.

## Privacy Impact

Bigger than P-001/P-002: an *always-on* presence continuously reads timeline and trend data, which is a different contract than answering an asked question. Likely needs its **own consent scope** (flagged in Questions) rather than riding on `ai_council`. Companion observations must stay within existing storage and RLS; nothing leaves Supabase Mumbai; and the companion never surfaces one family member's data while another member is using the app beyond what current screens already show.

## User Experience Impact

The 11 pm worried family member gets calm grounded in their own data instead of a search-engine spiral. The parent gets a report explained kindly. The Family Health Manager gets acknowledgment that the work of caring is seen. Failure modes users would notice: occasional tonal misses (awkward, acceptable) versus urgency-softening (catastrophic, gated against by design and testing).

## Questions

- Is the companion a distinct visible persona (name, avatar) or an ambient tone layer across the app? (Persona builds attachment — which is both the value and the reliance risk.)
- Should companion features have their own consent scope beyond `ai_council`? (Leaning: yes — always-on presence is a different contract than ask-a-question.)
- How does the companion behave for children's profiles — address the guardian only? (Leaning: guardian only.)
- What does "quiet by default" mean concretely — how many unprompted moments per week is too many?
- Does celebration require a minimum data threshold to avoid hollow praise?

## Recommendation

Accept the *direction*, defer the *build*: this is a v1/v2 feature that needs the real-LLM council, P-002's crisis handling, and months of real family data to celebrate honestly. Next step now: write the tone guide and forbidden-vocabulary list as a design exercise — cheap, useful immediately for all agents, and it de-risks the hardest part before any code.

## Decision

*Pending — status Discussion.*
