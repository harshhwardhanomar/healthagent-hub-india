Status: Draft
Last updated: 2026-07-07

# M-019: Agent Output JSON Validation

## Goal

Every structured field the model produces (recommendation type, routing labels, follow-up question object, agent response envelope) is schema-validated before the app touches it — malformed output degrades gracefully, never crashes, never smuggles.

## Why

Model output is untrusted input wearing a JSON costume: it will eventually produce malformed JSON, invented enum values, missing fields, or extra fields — at 11 pm, for a worried family member. Validation is the difference between "the council answered a bit plainly tonight" and a broken screen (or worse, an off-list "specialist" rendered as advice).

## Files likely touched

- NEW: validation module (e.g., `src/lib/council/schemas.ts`) — one schema per structured output
- Council pipeline: validation stage between model response and storage/render
- Check `package.json`: if `zod` (or similar) is already present, use it; otherwise hand-rolled validators are fine at this scale — ONE new dependency max, named in the completion note
- NOT schema (database), NOT gates

## Step-by-step implementation plan

1. Define schemas for every structured model output: agent response envelope `{ agentId, text }` · recommendation `{ professionalType ∈ fixed-10-list, reason: string }` · routing classification `{ domains ⊆ fixed-label-set }` · follow-up `{ question: string } | null`.
2. Enum enforcement reuses the SAME constants the app uses (M-011's vocabulary function, M-012's domain labels) — one source of truth, validators import it, no duplicated lists to drift.
3. Parse strategy: strict parse → on failure, one bounded repair attempt (extract JSON block from prose wrapping) → still failing: **fallback per field** — recommendation → General Physician default or omitted; routing → GP-only; follow-up → none; response text → if even text is unusable, the M-018 fallback message.
4. All validation failures logged as flagged entries in `agent_outputs` (raw output preserved) so the M-015 audit view shows what the model actually emitted.
5. Unknown/extra fields stripped, never passed through (a model-invented `urgency: "high"` field must die at the boundary).
6. Storage after validation; render after validation + guard (M-018) — order: model → validate → guard → store → render.

## Acceptance criteria

- [ ] Test-injected malformed outputs (broken JSON, prose-wrapped JSON, off-list professionalType, unknown domains, extra fields) → each degrades per the fallback table, zero crashes, zero raw passthrough.
- [ ] Off-list recommendation provably coerced to General Physician and flagged.
- [ ] Extra fields stripped (assert stored + rendered objects contain schema fields only).
- [ ] Validation failures visible in the audit view with raw output preserved.
- [ ] Happy-path outputs unchanged end-to-end.

## QA checklist

- [ ] Run the malformed-output battery through the real pipeline (test injection point).
- [ ] Session storage shapes unchanged for well-formed outputs.
- [ ] No validation errors leak model/provider details to the user.
- [ ] `qa-checklist.md` sections 3–4.

## Safety/privacy notes

Validation is a safety layer, not just robustness: enum enforcement is what makes "the model cannot invent a specialist type" true in *code* rather than in a prompt. Raw failed outputs are stored for audit but never rendered. Store all agent outputs — including the failures; the audit trail is the point.

## What NOT to change

- The fixed vocabularies/labels themselves (constants owned by M-011/M-012)
- Guard behavior (M-018 runs after validation, unchanged)
- Database schema; more than one new dependency

## Suggested commit message

```
feat(council): strict schema validation with graceful fallbacks for all model outputs
```

---
*Completion note (fill on done): date · outcome · validator approach/dependency*
