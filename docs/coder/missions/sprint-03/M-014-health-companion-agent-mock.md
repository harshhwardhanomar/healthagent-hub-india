Status: Draft
Last updated: 2026-07-07

# M-014: Health Companion Agent (Mock)

## Goal

A warm companion voice exists in the council experience — opening/closing framing that reduces panic and encourages the family — built as a mock tone layer with a written tone guide and forbidden-vocabulary list that all future agents inherit.

## Why

P-003's review verdict was: accept the direction, defer the full build, and write the tone guide NOW as the cheap de-risking step. This mission is that step, made concrete: the companion appears only as session framing (not app-wide presence), and its real deliverable is the tone system — the hardest safety problem (empathy vs. urgency) solved in words before it's solved in models.

## Files likely touched

- NEW: `docs/coder/tone-guide.md` (the deliverable that outlives the mock)
- Mock council pipeline: companion framing stage (opening acknowledgment, closing encouragement) around agent responses
- NOT gates, NOT schema, NOT app-wide UI

## Step-by-step implementation plan

1. Write `docs/coder/tone-guide.md`:
   - Voice: calm relative who happens to be organized — warm, plain, brief; never clinical-cold, never cheery-dismissive.
   - **Forbidden vocabulary (urgency-adjacent):** "don't worry", "it's probably nothing", "no need to see a doctor", "relax", minimizers attached to symptoms.
   - **Forbidden behaviors:** celebrating trends the data doesn't support; comfort that replaces (rather than accompanies) a doctor-directed next step; any medication commentary beyond adherence acknowledgment.
   - Emergency rule: during any red-flag event the companion voice is SILENT — the banner speaks alone, full strength.
2. Companion framing in mock: opening line acknowledging the concern in the user's terms; closing line with genuine encouragement + the doctor-directed next step. Canned variants per topic, all written against the tone guide.
3. Framing renders as distinct companion voice (labeled) so agents remain clearly medical-role and companion clearly supportive-role.
4. Audit pass: every canned companion string checked against the forbidden list; adversarial review of emergency-adjacent topics.

## Acceptance criteria

- [ ] `tone-guide.md` exists with voice definition, forbidden vocabulary, forbidden behaviors, emergency silence rule.
- [ ] Sessions open/close with companion framing that passes the guide (full canned-string audit recorded).
- [ ] Red-flag phrase → banner only; zero companion text anywhere in the emergency path. **The mission fails if a single warm word softens that screen.**
- [ ] Worried-toned question ("I'm scared about Amma's readings") → acknowledgment + grounded framing + doctor-directed close, no false reassurance.
- [ ] Companion never appears outside council sessions (scope check).

## QA checklist

- [ ] Grep all companion strings against every forbidden term.
- [ ] Consent off → no session, no companion.
- [ ] Disclaimers unaffected by framing placement.
- [ ] Blast-radius + `docs/coder/qa-checklist.md` sections 3–4.

## Safety/privacy notes

Empathy in *tone*, never in *content*: the medical substance (see a doctor, here's what to ask) is never softened, delayed, or replaced by warmth. Never hide emergencies; never reduce urgency. The companion makes hard information kinder to receive — it never makes it smaller.

## What NOT to change

- Emergency banner content/behavior — architecturally untouchable by companion code
- Agent responses themselves (framing wraps, never edits)
- No app-wide companion presence, no persona/avatar decisions (P-003 open questions stay open)
- Gates, schema; no LLM calls

## Suggested commit message

```
feat(council): companion tone framing (mock) + tone guide with forbidden vocabulary
```

---
*Completion note (fill on done): date · outcome · family reaction to the voice*
