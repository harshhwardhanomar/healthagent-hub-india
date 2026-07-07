Status: Draft
Last updated: 2026-07-07

# HealthAgent Hub India — Documentation

This folder is the single source of truth for **why** and **how** HealthAgent Hub India is built. It exists so a solo, non-technical founder can make consistent decisions, onboard future collaborators, and never lose the reasoning behind a choice.

## How the docs are organized

| Folder | What lives here | Read it when… |
|---|---|---|
| `/company` | Vision, product principles, founder notes | You need to remember why this app exists |
| `/founder` | Founder Bible, daily log, meeting notes, brainstorming, parking lot, proposals | You are running the company day-to-day |
| `/product` | PRD, roadmap, personas, feature backlog, POC scope | You are deciding what to build next |
| `/architecture` | System overview, data model, health vault, timeline, AI Council, privacy & security | You need to understand how the app works technically |
| `/adr` | Architecture Decision Records (ADRs) — one big decision per file | You wonder "why did we do it this way?" |
| `/compliance` | India privacy notes, consent model, safety disclaimers, emergency handling | You touch anything involving user data or AI answers |
| `/operations` | Local setup, Supabase setup, Vercel deployment, testing & release checklists | You are setting up, testing, or shipping the app |
| `/coder` | Copy-paste AI coding missions, context brief, standards, QA/security checklists, 6-sprint plan | You are starting an AI coding session |

## Founder Documentation

The `/founder` folder is the founder's operating system — how a solo founder runs this like a software company, not just an app:

- **[Founder Bible](founder/founder-bible.md)** — the living master document: purpose, vision, all philosophies (product, engineering, AI, clinical, design, privacy), the decision-making framework, and the never-compromise / never-build lists. When a choice feels hard, the answer is usually already here.
- **[Daily Log](founder/daily-log.md)** — the solo founder's standup: progress, problems, solutions, ideas, questions, next steps. Five minutes a day.
- **[Meeting Notes](founder/meeting-notes.md)** — every meaningful conversation (family users, doctors, advisors) with decisions and action items, captured the same day.
- **[Brainstorming](founder/brainstorming.md)** — raw idea capture. No decisions, no filtering; evaluation happens later.
- **[Parking Lot](founder/parking-lot.md)** — good ideas deliberately deferred, with the reason and a target version, so "not now" never means "forgotten."
- **[Proposals](founder/proposals/)** — structured evaluation of big ideas (`proposal-template.md`), covering problem, solution, benefits, risks, complexity, and medical/safety impact.

## The documentation workflow — how anything gets built

Every feature travels this path, with a document at every step:

```
   Ideas            (daily-log.md — captured raw, no judgment)
     ↓
   Brainstorm       (founder/brainstorming.md — why, value, complexity, safety)
     ↓
   Proposal         (founder/proposals/P-XXX — full evaluation in writing)
     ↓
   Founder Review   (judged against founder-bible.md decision filters)
     ↓
   ADR              (/adr — the permanent record of what was decided and why)
     ↓
   Implementation   (built the simplest way that works)
     ↓
   Testing          (/operations/testing-checklist.md — safety & privacy first)
     ↓
   Release          (/operations/release-checklist.md — checked, reversible)
```

**Why a pipeline:** ideas become **Proposals**, accepted proposals become **ADRs**, ADRs become **implementation** — so every significant choice can be traced backwards: the code points to an ADR, the ADR points to a proposal, the proposal points to the original idea and its reasoning. This creates a **traceable decision history**: nothing is re-argued from scratch, safety review can't be skipped in enthusiasm, and "no" happens early, when it's cheap. Rejected ideas keep their reasons (brainstorming), deferred ideas keep their triggers (parking lot) — so nothing good is lost and nothing bad returns unrecognized.

## Documentation rules

1. Every document explains **why** a decision exists, not just what it is.
2. Every document starts with `Status:` and `Last updated:`.
3. Language stays beginner-friendly — no unexplained jargon.
4. The app is **India-only** and **family-first** until the docs say otherwise.
5. AI is **guidance and doctor-preparation support only** — never diagnosis or prescription.
6. Don't over-engineer: the docs describe the simplest thing that works for a solo founder.

## Where to start

New to the project? Read in this order: `founder/founder-bible.md` → `company/vision.md` → `product/prd.md` → `architecture/system-overview.md` → the six ADRs in `/adr`.
