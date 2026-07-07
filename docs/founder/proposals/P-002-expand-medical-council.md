# P-002: Expanded Medical Council

- **Proposal Number:** P-002
- **Title:** Expanded Medical Council
- **Status:** Discussion
- **Author:** Aravind (founder)
- **Date:** 2026-07-07

## Problem

A family's real health needs span far more than general medicine: children's growth, skin issues, dental pain, women's health, sexual health, and mental health. The current council roster (4 mock agents: General Care, Nutrition, Lifestyle, Doctor Prep) can't speak usefully to these — and several of them (sexual health, mental health) are precisely the topics Indian families find hardest to discuss openly, where private, judgment-free guidance matters most.

## Current Situation

The mock council proves the safe flow (consent gate → emergency gate → orchestrator → stored outputs) but with a generalist-only roster. ADR-005 already establishes the routing rule: Safety Guard + General Physician always, plus a capped set of selected specialists — the architecture is designed for a larger roster; the roster just doesn't exist yet.

## Proposed Solution

Evaluate adding these agents to the council roster:

| Agent | Always active? | Why this one |
|---|---|---|
| General Physician | **Yes — always** | The generalist anchor of every session (per ADR-005) |
| Dermatologist | No — routed | Skin issues are common, visual (symptom photos exist), and low-stigma |
| Dentist | No — routed | Dental pain is frequent and families rarely know what's urgent |
| Gynecologist | No — routed | Women's health questions often go unasked in family settings |
| Pediatrician | No — routed | The Diya persona; children's issues have different reference ranges entirely |
| Sexual Health Specialist | No — routed | High-stigma topic where private guidance has outsized value |
| Psychologist | No — routed | Mental wellbeing, stress, sleep, habits |
| Psychiatrist | No — routed | Recognizes when concerns warrant a medical mental-health professional |

Routing rules (unchanged from ADR-005, restated as binding here):
- **Maintain orchestrator routing** — the orchestrator selects relevant agents per question.
- **Never activate all agents simultaneously.** Safety Guard + General Physician + a small capped number of routed specialists, full stop.
- Every agent obeys ADR-002: no diagnosis, no prescription, no dosage advice.

## Benefits

- One app serves the whole family's real question space — matching the family-first identity (ADR-003).
- Stigma-sensitive topics (sexual health, mental health) get safe, private guidance — arguably the highest-impact additions.
- Better specialist coverage improves P-001's recommendation vocabulary.
- Under ADR-005 routing, cost per session stays roughly flat as the roster grows.

## Risks

- **Mental-health agents touch crisis territory.** Psychologist/Psychiatrist agents will encounter distress and possibly self-harm signals. The emergency red-flag list must cover this *before* these agents exist, and their tone design needs the most care.
- Each agent is a safety surface: eight prompts to design, test, and maintain — a real burden for a solo founder.
- Gynecology/pediatrics involve pregnancy and children — domains where wrong guidance is most harmful; these agents need the tightest "see a doctor" bias.
- Orchestrator misrouting embarrasses the product (dentist answering a skin question). Mitigation: per-agent outputs are stored (`agent_outputs`), so routing quality is auditable and tunable.

## Engineering Impact

**Medium.** No schema changes (`council_sessions` / `agent_outputs` are agent-agnostic). Work is: orchestrator routing logic across 8 domains, per-agent prompt/persona design with per-domain safety rules, and mock versions first (ADR-004 pattern) to test routing cheaply. The cap and always-on rules are already architecture (ADR-005) — this proposal only grows the roster, not the model.

## Medical Impact

High-attention areas:
1. **Emergency list expansion is a prerequisite:** self-harm/suicidal-intent phrasing (already listed in `/compliance/emergency-handling.md`), pregnancy emergencies, and pediatric red-flags (infant fever thresholds, dehydration) must be in `emergency.ts` before the corresponding agents ship.
2. Psychiatrist agent explicitly does **not** discuss medications — even naming drug classes drifts toward prescription (ADR-002).
3. Sexual health agent: complete privacy (existing per-session storage + RLS suffices, but no session content ever appears in any digest/summary without explicit action).
4. Pediatrician agent biases hard toward "see a doctor" — children deteriorate fast and self-management guidance is riskier.
5. Safety Guard reviews all specialist output, unchanged.

## Privacy Impact

Same consent scope (`ai_council`), same storage (`council_sessions` / `agent_outputs`), same RLS, data stays in Supabase Mumbai. Two sharpened points: (1) sensitive-topic sessions (sexual health, mental health) must never surface in any digest, summary, or shared output without an explicit user action; (2) minors' sessions with sensitive agents raise a consent-model question flagged below — the guardian-consent model was designed for data entry, not for a teenager's private questions.

## User Experience Impact

A teenager can privately ask a sexual-health question; a mother can ask about a child's fever pattern; anyone can talk through stress or low mood — all inside the family's private, consented space, all ending in "here's what to discuss with a real professional." Failure mode: occasional misrouting, visible as a less-relevant answer — annoying, not dangerous, and auditable.

## Questions

- Roll out all 8 at once, or in waves (low-risk first: Dermatologist, Dentist, Pediatrician → then Gynecologist, Sexual Health → mental health last, after crisis handling is verified)? (Leaning: waves.)
- What is the specialist cap per session — 2? 3?
- Do minors' sessions with sensitive agents need distinct consent handling within the guardian-consent model? (Needs thought before, not after.)
- Should mental-health agents have India-specific helpline numbers (e.g., Tele-MANAS 14416) added to the emergency banner variants?

## Recommendation

Accept in principle, implement in waves as mocks first, with the mental-health wave gated on expanded crisis handling in `emergency.ts`. Settle the specialist cap and minors question before wave 2. This sequencing honors ADR-004 and ADR-005 while getting the low-risk agents useful early.

## Decision

*Pending — status Discussion.*
