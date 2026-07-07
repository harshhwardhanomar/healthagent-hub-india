Status: Draft
Last updated: 2026-07-07

# M-015: Council Session Audit View

## Goal

A founder-facing audit screen lists all council sessions with their routing decisions, per-agent outputs, sensitive flags, and emergency stops — the review tool that makes council quality and safety inspectable.

## Why

The council stores everything (`council_sessions`, `agent_outputs`) precisely so it can be audited — but stored-and-invisible is stored-and-ignored. Before Sprint 4 puts a real model behind this pipeline, the founder needs one screen answering: what was asked, who responded, why them, what got flagged, and did any session hit `stopped_emergency`. This view is how routing accuracy and guard behavior get *reviewed* instead of assumed.

## Files likely touched

- New audit route/page under `src/` (within the authenticated app; account-scoped by RLS like everything else)
- Read-only queries over `council_sessions` + `agent_outputs`
- NOT schema, NOT gates, NOT any write path

## Step-by-step implementation plan

1. Session list, newest first: date, member, question preview, status (completed / `stopped_emergency` / error), sensitive flag, responding agents.
2. Filters: status, member, sensitive-only, date preset — the founder's review question is usually "show me all emergency stops" or "all sensitive sessions this month."
3. Session detail: full question, routing decision (domains matched, agents selected — from M-012's stored data), each agent's output labeled, companion framing (M-014), follow-up question + answer (M-013), recommendation block (M-011), flags.
4. `stopped_emergency` sessions visually prominent (these are the safety net firing — each one deserves a look).
5. Read-only throughout: no edit/delete of sessions from this view (audit trails don't get curated).
6. Sensitive sessions appear in the audit view (the account holder is the POC consent model) but marked, with content collapsed by default — deliberate expansion, not casual scroll-past exposure.

## Acceptance criteria

- [ ] All seeded + newly created sessions listed with correct status, member, agents.
- [ ] An emergency-stopped session shows prominently; detail shows the question and that no agents ran.
- [ ] Routing data visible per session (domains → selected agents) for M-012-era sessions.
- [ ] Sensitive session: flagged in list, content collapsed until expanded.
- [ ] View is strictly read-only (no mutation calls in the diff).

## QA checklist

- [ ] Logged-out access → redirect; second account sees only its own sessions (RLS).
- [ ] Filters return correct subsets.
- [ ] Long outputs render without breaking layout; 375px usable (founder reviews on phone too).
- [ ] Blast-radius + `docs/coder/qa-checklist.md` sections 3–4.

## Safety/privacy notes

This screen concentrates the most sensitive content in the app — it stays inside the authenticated, RLS-scoped app (never a separate "admin" surface with separate auth). No session content in URLs, logs, or exports. Collapsed-by-default sensitive content is a dignity feature for family members sharing one account.

## What NOT to change

- Session/output storage shapes (read them as they are)
- Gates, schema, any write path — read-only mission
- No analytics, no aggregation dashboards (counting can come later; reading comes first)

## Suggested commit message

```
feat(council): read-only session audit view with routing, flags, and emergency stops
```

---
*Completion note (fill on done): date · outcome*
