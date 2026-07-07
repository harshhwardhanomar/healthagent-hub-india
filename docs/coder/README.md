Status: Draft
Last updated: 2026-07-07

# Coder Mission Library — Index & Operating Guide

**What this folder is:** everything needed to run cheap, safe AI coding sessions on HealthAgent Hub India. The founder prepares nothing per session — the thinking is pre-done in these files.

## The recommended order (every coding session)

1. **Read `context.md`** — the project brief and non-negotiables. Always first, no exceptions.
2. **Read `coding-standards.md`** — how code is written here.
3. **Read `sprint-plan.md`** — where the current mission sits and why.
4. **Implement ONE mission only** — the mission file is the scope fence.
5. **Run tests** — the mission's acceptance criteria + `qa-checklist.md` (and `npm test` once automated tests exist).
6. **Report changed files** — every file, what changed, why, in plain language; anything unfinished flagged loudly.
7. **Suggest a commit message** — the mission file has one; adjust if reality diverged.

## How the founder uses this folder

- Pick the next mission from `sprint-plan.md` (in order — the order is the contract).
- Start a Claude/Cowork session: paste `context.md`, then the mission file. That's the whole prompt.
- When the session reports done: run `qa-checklist.md` (sections 3–4 minimum) and `security-checklist.md` on the diff, then check `definition-of-done.md`.
- Accept → commit locally with the suggested message → deploy per `release-checklist.md`. Reject → restart the mission clean (don't patch a session that lost the plot).
- Log the outcome: one line in `/docs/founder/daily-log.md`, completion note in the mission file.

## How Claude uses context.md

`context.md` is read **before every coding session, every time** — it carries the safety rules (no diagnosis, emergency gate first, consent gate, RLS privacy, India-only), the stack constraints, and the code map. A session that skips it will rediscover the project expensively and risk crossing a line it never knew existed. Context first, mission second, code third.

## Why one mission at a time

One mission = one session = one small reversible change = one deploy. If production breaks, the founder knows exactly which change did it and rolls back in one click. Batching missions destroys that traceability. If a mission grows past its brief mid-session: stop, report, split.

## How to verify completion

A mission is done only when ALL hold: its own acceptance criteria pass · `definition-of-done.md` every box (safety and privacy sections are unconditional blockers) · `qa-checklist.md` run · diff audited against scope (only expected files changed) · docs updated if behavior changed · completion note filled. The founder is the only role that declares "done."

## Why Git is done locally only

Two reasons. **Practical:** git does not work in the Claude sandbox — the file mount jams git's lock files; any git command will fail or corrupt state. **Governance:** committing and deploying are decision acts, and decisions belong to the founder (see `ai-workforce-manual.md`). AI sessions edit files and *suggest* commit messages; the founder reviews, commits, and pushes from their own machine.

## How to suggest commit messages

Every mission file ends with a suggested message in conventional-commit style — `type(scope): what changed` (e.g., `feat(timeline): readable event cards, type/date filters, empty states`). The session's final report repeats it, amended if the actual work diverged from the brief. The founder may edit it; it's a suggestion, not a decision.

---

## Index — core documents

| File | What it is |
|---|---|
| `context.md` | Paste-first project brief: stack, code map, non-negotiables, session rules |
| `coding-standards.md` | 19 rules for how code is written here (and why each exists) |
| `definition-of-done.md` | What "finished" means; safety/privacy boxes are blockers |
| `qa-checklist.md` | Per-mission manual test pass, biased to how AI code fails |
| `security-checklist.md` | Diff review: secrets, RLS, storage, leakage, AI-specific checks |
| `release-checklist.md` | Coder-edition pre-deploy steps; wraps `/docs/operations/release-checklist.md` |
| `sprint-plan.md` | The 6-sprint (~12 week) plan: goals, missions, risks, testing per sprint |
| `ai-workforce-manual.md` | Role definitions: Founder, ChatGPT (CTO), Claude (engineer), future QA AI, future Medical Reviewer |
| `smoke-test.md` | *(created by mission M-005)* — the reusable 10-minute production pass |
| `tone-guide.md` | *(created by mission M-014)* — companion voice + forbidden vocabulary |

## Index — missions (M-001 – M-030)

**Sprint 01 — Timeline + doctor summary**
| Mission | Title |
|---|---|
| M-001 | Health timeline (view & usability) |
| M-002 | Timeline data aggregation layer |
| M-003 | Doctor summary v2 (content & structure) |
| M-004 | Printable doctor summary |
| M-005 | Basic testing checklist (sprint verification + smoke-test script) |

**Sprint 02 — Health vault + reports/photos**
| Mission | Title |
|---|---|
| M-006 | Health vault detail pages |
| M-007 | Report upload & metadata |
| M-008 | Photo upload workflow v2 |
| M-009 | Lab trends (basic, neutral) |
| M-010 | Lifestyle logs v1 |

**Sprint 03 — Mock AI Council v2**
| Mission | Title |
|---|---|
| M-011 | AI specialist recommendation (mock, fixed 10-type vocabulary) |
| M-012 | Expanded medical council registry (8 agents, orchestrator, hard cap) |
| M-013 | Hidden symptom discovery agent (mock, one gentle question) |
| M-014 | Health companion agent (mock + tone guide) |
| M-015 | Council session audit view |

**Sprint 04 — Real LLM, safely, server-side**
| Mission | Title |
|---|---|
| M-016 | Secure LLM API route (the single server-side door) |
| M-017 | Replace mock council server-side (GP + wave-1 agents) |
| M-018 | Safety Guard before AND after the LLM (fail-closed) |
| M-019 | Agent output JSON validation |
| M-020 | LLM cost & token logging |

**Sprint 05 — Multilingual India layer**
| Mission | Title |
|---|---|
| M-021 | Language selector (en / hi / hinglish) |
| M-022 | Translation files with reviewed safety strings |
| M-023 | Language detection (placeholder) |
| M-024 | Sarvam/Bhashini integration plan (planning only, no paid APIs) |
| M-025 | Doctor summary — bilingual |

**Sprint 06 — Deployment, QA, privacy, family beta**
| Mission | Title |
|---|---|
| M-026 | Vercel deployment (production verified) |
| M-027 | Supabase production checklist |
| M-028 | Family beta readiness |
| M-029 | Privacy & consent review (whole-app audit) |
| M-030 | Release 0.1 checklist (the gate) |

**Queued beyond the 12 weeks** (older-format files, still valid): crisis handling expansion (`sprint-06/M-01`) → wave-2 sensitive specialists (`sprint-06/M-02`) → automated safety tests (`sprint-06/M-03`, ideally before M-030) → lab report explainer (`sprint-05/M-01`) → doctor prep generator (`sprint-04/M-03`) → emergency Hinglish/Devanagari coverage (`sprint-02/M-01`).

## Mission rules (unchanged, binding)

One mission per session, in sprint order. Missions never weaken safety gates, RLS, or consent flows unless explicitly stated — and those are safety-critical missions with founder-run full safety testing. If a mission outgrows its brief: stop and split. Every mission ends with its completion note filled.
