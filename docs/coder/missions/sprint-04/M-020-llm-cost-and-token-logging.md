Status: Draft
Last updated: 2026-07-07

# M-020: LLM Cost & Token Logging

## Goal

Every model call records token counts and estimated cost (numbers only, never content); a simple founder view shows spend per day/session/agent — making ADR-005's "tokens are money" a measured fact instead of a hope.

## Why

The council's economics decide whether it survives: a solo founder funding an LLM feature needs to see cost per session *this week*, not on next month's invoice. Cost data also validates the routing cap empirically (is GP+2 actually holding spend flat?) and catches runaway loops or prompt bloat the day they appear, not after they compound.

## Files likely touched

- M-016's route: capture usage metadata from provider responses (prompt/completion token counts)
- Storage: prefer attaching usage numbers to existing `agent_outputs`/session records IF current columns/JSON fields allow; if a schema addition is genuinely required, STOP and record the gap for an explicit schema mission
- Founder cost view: simplest honest option — a section in the M-015 audit view (totals per session) plus a daily rollup
- NOT gates, NOT guard, NOT personas

## Step-by-step implementation plan

1. Capture per call, at the route: `{ timestamp, agentId, callType (agent|classify|guard-review), promptTokens, completionTokens, model }`. **Never any prompt or response content in this record.**
2. Cost estimation: single config map `{ model → price per 1K prompt/completion tokens }` with a `pricesUpdatedOn` date shown wherever costs render (prices drift; the date keeps the number honest).
3. Aggregate views: per session (all calls including classification and guard-review — the hidden costs), per day, per agent; simple totals rendered in/beside the audit view.
4. Soft alert: daily total crossing a founder-set env threshold → visible warning banner on the audit view (no emails/infra — a visible number is enough at POC scale).
5. Verify against the provider dashboard after a test day: logged totals within rounding of billed reality.

## Acceptance criteria

- [ ] Every real-mode call (agent + classification + guard-review) produces a usage record; session detail shows its total tokens and estimated cost.
- [ ] Daily rollup matches provider dashboard within reasonable rounding for a test day.
- [ ] Grep-proof: usage records contain numbers/ids/timestamps only — no question text, no response text. **Hard blocker.**
- [ ] Threshold breach renders the warning banner.
- [ ] `COUNCIL_MODE=mock` → zero cost records (mock is free and stays that way).

## QA checklist

- [ ] A 3-agent session logs ≥ 5 calls (agents + classify + reviews) — the full picture, not just agent calls.
- [ ] Cost view loads fast and renders at 375px.
- [ ] Logging failure (storage hiccup) never blocks or delays the user-facing council response — usage logging is best-effort, fire-and-forget.
- [ ] `qa-checklist.md` sections 3–4.

## Safety/privacy notes

The whole privacy design here is what's ABSENT: no content, ever, in cost records. Token counts are safe metadata; prompt text is health data. Cost data stays inside the authenticated app (RLS-scoped like everything) — it reveals usage patterns (session frequency per member) that are themselves mildly sensitive.

## What NOT to change

- Response flow timing (logging must never sit between the user and their answer)
- Database schema without an explicit follow-up mission (record the gap instead)
- Guard, gates, cap, personas
- No analytics services, no external dashboards — numbers stay in the app

## Suggested commit message

```
feat(llm): per-call token and cost logging with founder spend view
```

---
*Completion note (fill on done): date · outcome · observed cost/session · prices verified on (date)*
