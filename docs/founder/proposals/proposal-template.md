Status: Template
Last updated: 2026-07-07

# Proposal Template

**Why proposals exist:** big product ideas need structured evaluation *before* they become decisions. A proposal forces the hard questions (safety, complexity, cost) to be answered in writing while saying "no" is still cheap. Accepted proposals become ADRs in `/docs/adr/`; the ADR records the final decision, the proposal preserves the full evaluation.

**Statuses:** `Discussion` → `Accepted` (→ ADR-XXX) or `Rejected` (kept, with reasons) or `Parked` (→ `parking-lot.md`).

**Numbering:** P-001, P-002, … — never reused, even for rejected proposals.

---

Copy everything below into `P-XXX-short-name.md`:

```markdown
# P-XXX: Title

- **Proposal Number:** P-XXX
- **Title:**
- **Status:** Discussion | Accepted | Rejected | Parked
- **Author:**
- **Date:** YYYY-MM-DD

## Problem

What real problem does this solve? For whom? How do we know it's real?

## Current Situation

What happens today without this? What already exists in the app that's relevant?

## Proposed Solution

What exactly is proposed. Include what is explicitly NOT proposed (scope edges).

## Benefits

Why this is worth doing — for families, for the product, for the mission.

## Risks

What could go wrong: safety, privacy, cost, complexity, mission drift.

## Medical Impact

The most important section. Does this touch diagnosis/prescription lines (ADR-002)?
Emergency handling? Children or pregnancy? What are the guardrails?

## Engineering Impact

Honest sizing (Small / Medium / Large) with the main technical work items.
Remember who maintains this: a solo founder.

## Privacy Impact

Does this move health data anywhere new, or use it for anything new?
New consent scope needed (see /compliance/consent-model.md)? RLS implications?
Does any data leave Supabase Mumbai?

## User Experience Impact

How the family's experience changes — including the failure modes they'd see.

## Questions

Open questions that must be answered before a decision.

## Recommendation

The author's honest recommendation and reasoning.

## Decision

Filled in when status changes: what was decided, when, why, and the ADR link if accepted.
```
