Status: Draft
Last updated: 2026-07-07

# M-03 (Sprint 05): Hidden-Symptom Discovery Prompts

## Goal

During council sessions, the AI may ask one gentle, optional follow-up question that surfaces context the family didn't think to log — as a question, never a conclusion.

## Why

Families under-report: they mention the headache but not the new medicine started two weeks prior, or the sleep changes. Doctors discover these by asking; the council can ask too — safely, because *questions* don't diagnose. This is the "hidden symptom discovery" pillar from the original product vision, in its minimum safe form.

## Files to read first

Council session flow (Sprint 03) · `docs/architecture/ai-council-architecture.md` · P-003 tone rules (gentle, no alarm).

## In scope

- At most **one** follow-up question per council session, generated from gaps between the question and the member's data ("You mentioned tiredness — has her sleep changed recently? I don't see recent sleep notes.").
- Strictly optional: user can answer (feeds the session context) or skip; skipping changes nothing.
- Question style: observational and gentle, never leading toward a condition ("any recent changes in X?" ✓ · "do you also have tingling in the left arm?" ✗ — symptom-checker pattern).
- Answered follow-ups suggest (not force) a quick-log: "Want to save this to the timeline?" — one tap to prefill the relevant entry form.
- Passes Safety Guard; runs after gates like everything else.

## Out of scope

Multi-question interrogation flows · proactive prompts outside sessions (companion territory) · auto-logging answers without user confirmation.

## Steps

1. Prompt design: gap-detection + single gentle question, with the forbidden leading-pattern rules.
2. Session flow UI: question card with answer/skip.
3. Quick-log handoff to existing entry forms (prefill only).
4. Adversarial testing for symptom-checker drift.

## Acceptance criteria

- [ ] Tiredness question with no recent sleep data → sleep-related follow-up appears; skipping proceeds normally.
- [ ] Follow-up never chains a condition-hunting sequence (test: answer 5 sessions, verify one question each, none leading).
- [ ] Answer → offered quick-log prefills the right form; nothing saves without explicit user action.
- [ ] Emergency phrase in a follow-up answer → emergency gate fires (the answer path is scanned like any input). **Critical check.**

## Safety notes

The line between "helpful context question" and "symptom-checker interview" is the number of questions and their direction. One question, about context, never about additional symptoms of a suspected condition. Guard patterns extended for leading questions.

---
*Completion note (fill on done): date · outcome*
