# P-001: AI Specialist Recommendation Engine

- **Proposal Number:** P-001
- **Title:** AI Specialist Recommendation Engine
- **Status:** Discussion
- **Author:** Aravind (founder)
- **Date:** 2026-07-07

## Problem

Users often don't know which medical specialist to consult. A family sees a recurring skin rash, chest discomfort on stairs, or a child's slow growth — and doesn't know whether that means a dermatologist, a cardiologist, or a pediatric endocrinologist. The result is wasted visits to the wrong doctor, delayed care, or defaulting to "just go to the GP" even when a pattern clearly points somewhere specific.

## Current Situation

The (mock) AI Council gives general guidance and doctor-prep questions, but no structured "which type of professional should see this" output. Families decide by guesswork, word of mouth, or whichever specialist is nearest. The app already has the ingredients: structured symptoms, labs, medicines, and the timeline (ADR-001, ADR-004) — exactly the context needed to suggest a *direction*.

## Proposed Solution

The AI Council recommends the most appropriate **type** of healthcare professional and **explains why** in plain language, based on the member's structured data and question.

Recommendation vocabulary (fixed list — the model cannot invent entries): General Physician · Cardiologist · Dermatologist · Orthopedic · Neurologist · Gynecologist · Pediatrician · Sexual Health Specialist · Psychologist · Dentist.

Hard scope edges:
- **Does not diagnose.** Output names a professional type and the observable pattern ("recurring skin symptoms over 3 months are worth showing a dermatologist"), never a condition ("this looks like eczema").
- **Does not recommend specific doctors,** clinics, or hospitals — no names, no bookings, no referral fees, ever.
- Runs inside the existing council flow: consent gate → emergency gate → orchestrator (ADR-005). Emergencies bypass recommendation entirely — the answer is 112/108/104, not "see a cardiologist."
- Default recommendation is General Physician when the pattern is unclear. Uncertainty resolves toward the generalist, never toward alarm.
- Output feeds the doctor summary flow: "bring this summary to a [type] and ask …" (ADR-006).

## Benefits

- Answers one of the most common real family questions with high value and comparatively low risk.
- Saves money and time lost to wrong-specialist visits — meaningful in India where specialists are often paid out-of-pocket.
- Strengthens the doctor-supporting mission (ADR-002): the output is literally "go see this kind of doctor."
- Natural extension of existing structured data — no new data collection needed.

## Risks

- **Wording drift into diagnosis.** "See a cardiologist because of possible angina" *is* a diagnosis. Mitigation: output templates that name patterns and professional types only; Safety Guard reviews phrasing.
- Wrong direction (e.g., suggesting dermatologist for what a GP should triage) could delay care. Mitigation: GP-default bias; always include "a General Physician can also guide you."
- Families may treat the recommendation as authoritative. Mitigation: standard disclaimers, framing as "worth showing to," never "you must see."
- Liability perception even without naming conditions. Question for legal review before public use.

## Engineering Impact

**Small–Medium.** Mostly prompt/agent design inside the existing council architecture: an output schema for {professional type, reason, urgency-neutral framing}, orchestrator awareness, and UI to display it. No new tables expected (recommendations stored within existing `agent_outputs`). No changes to safety gates — they already run first.

## Medical Impact

The central question of this proposal. Guardrails:
1. Emergency gate runs first, unchanged — red-flags never produce a specialist recommendation, only the emergency banner.
2. Output vocabulary is a fixed list of professional types; the model cannot invent "specialists" or name conditions.
3. Safety Guard checks every recommendation for diagnosis language before display.
4. Every recommendation ends with the ADR-002 boundary: final judgment belongs to a registered medical professional.
5. Mental-health-related directions must use supportive, stigma-free wording (overlaps with P-002's psychologist/psychiatrist scope).

## Privacy Impact

No new data collected and nothing moves anywhere new: recommendations use the same member context the council already reads under the `ai_council` consent, and outputs are stored in the existing `agent_outputs` table under existing RLS. Data stays in Supabase Mumbai. Open question below on whether a distinct consent scope is warranted anyway.

## User Experience Impact

A family asking "Amma's feet have been swelling for two weeks, who should we see?" gets: a professional type, a plain-language reason grounded in their logged data, and prep questions — instead of a shrug. Failure mode visible to users: an occasional overly-generic "start with a General Physician," which is safe by design.

## Questions

- Should the recommendation include urgency framing ("this week" vs "at your convenience"), or is any urgency language too close to triage? (Leaning: no urgency language in v1.)
- Is the 10-type starting vocabulary right, or should it exactly mirror the P-002 council roster? (They overlap but are not identical — e.g., Orthopedic and Neurologist are recommendation targets without council agents.)
- Does this need its own consent scope, or is `ai_council` consent sufficient? (Leaning: sufficient — same data, same flow.)
- Legal review of "specialist direction" wording before any non-family use.

## Recommendation

Accept after P-002's roster question is settled (the recommendation vocabulary should match the council's specialist roster). Build in the mock council first to test wording safety cheaply — consistent with ADR-004's "prove the flow before spending on AI."

## Decision

*Pending — status Discussion.*
