Status: Draft
Last updated: 2026-07-07

# M-013: Hidden Symptom Discovery Agent (Mock)

## Goal

Council sessions may include at most **one** gentle, optional follow-up question surfacing context the family didn't log — mock-generated, skippable, never leading toward a condition.

## Why

Families under-report: the headache gets mentioned, the new medicine started two weeks prior doesn't. Doctors discover context by asking; the council can too — safely, because *questions about context* don't diagnose. Mock mode designs the interaction pattern (one question, gentle, optional) that the real model later inherits as a hard rule.

## Files likely touched

- Mock council flow (`mockCouncil.ts` / registry pipeline from M-012)
- Session UI: follow-up question card with answer/skip
- Quick-log handoff wiring to existing entry forms (prefill only)
- NOT gates, NOT schema

## Step-by-step implementation plan

1. Mock gap-detection: rules keyed on the question topic vs. the member's data — e.g., tiredness question + no recent sleep/lifestyle entries → "Has her sleep changed recently? I don't see recent sleep notes." Build 6–10 such rules covering the mock topic set.
2. Hard limit in code: **one** follow-up per session, ever. A constant, not a convention.
3. Question card UI: the question, an answer field, a clearly equal "skip" — skipping proceeds with zero difference.
4. Answered → answer joins the session context (stored with session); offer (never force) a one-tap quick-log prefilling the relevant entry form.
5. **Answers pass through the emergency scan** — an answer containing a red-flag phrase fires the banner and stops the flow. This is the mission's most important wire.
6. Question style audit: every rule's question is observational-contextual ("any recent changes in sleep/medicines/diet?"), never symptom-hunting ("do you also have tingling in your left arm?").

## Acceptance criteria

- [ ] Tiredness question with no sleep data → sleep follow-up appears; with recent sleep data → doesn't.
- [ ] Exactly one question per session across the whole battery (code constant verified).
- [ ] Skip → session completes identically to no-question sessions.
- [ ] Answer containing "chest pain" → emergency banner, flow stops, `stopped_emergency`. **Critical.**
- [ ] Quick-log prefills the right form; nothing saves without explicit user submit.

## QA checklist

- [ ] All follow-up rule questions audited against the leading-question rule.
- [ ] Consent off → no session, no question.
- [ ] Answered context visible when reopening the stored session.
- [ ] Blast-radius + `docs/coder/qa-checklist.md` sections 3–4.

## Safety/privacy notes

The line between "context question" and "symptom-checker interview" is count and direction: one question, about context, never about additional symptoms of a suspected condition. No diagnosis, no prescription, ever — including in question phrasing ("since it might be thyroid…" is forbidden). Answers are health data: stored with the session, RLS-scoped, never logged.

## What NOT to change

- The one-question limit (a constant future missions must break tests to change)
- Gates and their order; the emergency scan on ALL user input paths
- Schema; no LLM calls

## Suggested commit message

```
feat(council): single gentle follow-up question with skip, quick-log, and emergency scan
```

---
*Completion note (fill on done): date · outcome*
