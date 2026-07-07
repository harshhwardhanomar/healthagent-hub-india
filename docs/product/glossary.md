Status: Draft
Last updated: 2026-07-07

# Glossary

**Why this document:** shared vocabulary prevents silent misunderstandings — between the founder, AI sessions, future collaborators, and future-you. When a term drifts ("vault" meaning different things in two docs), decisions built on it drift too. One definition each, plain language, with the *why it matters* where the term carries a rule.

## Product terms

- **Health Vault** — the complete structured health record of one family member: symptoms, medicines, allergies, labs, vitals, lifestyle logs, photos. Replaces the plastic bag. All structured and dated (ADR-004).
- **Health Timeline** — the chronological view of everything in a member's vault. A *derived view*, never a copied table — always correct by construction (ADR-001).
- **Doctor-Ready Summary** — the printable ~2-page document (profile, allergies first, medicines, symptoms, labs, vitals) designed for a doctor with five minutes. The hero output (ADR-006).
- **AI Medical Council** — the panel of AI agents for guidance, questions, and specialist direction. Never diagnoses, never prescribes (ADR-002). Currently mock.
- **Agent** — one AI persona with one role (General Physician, Dermatologist…). Defined in the council registry.
- **Orchestrator** — the routing step that picks which agents answer a question: GP always + max selected specialists (ADR-005).
- **Safety Guard** — the non-optional layer that reviews AI output and blocks diagnosis/prescription/urgency-softening language. Fail-closed: when in doubt, block.
- **Companion** — the planned warm tone layer (P-003). Empathy in tone, never in content; silent during emergencies.
- **Red-flag** — a phrase indicating possible emergency ("chest pain", "saans nahi aa rahi"). Detected by deterministic code in `emergency.ts`, before any AI runs.
- **Emergency gate** — the check that stops everything on a red-flag and shows 112/108/104. Runs first, always.
- **Consent gate / consent scope** — per-feature permission checked *in the flow* (e.g., `ai_council`). No consent, no feature. New data flow → new scope.
- **Sensitive session** — a council session routed to a sensitive agent (sexual health, mental health); excluded from summaries/digests without explicit user action.
- **Family Health Manager** — the persona who maintains everyone's records (user #1). See `user-personas.md`.

## Process terms

- **ADR (Architecture Decision Record)** — one permanent file per big decision: what + why + alternatives. In `/docs/adr/`.
- **Proposal (P-XXX)** — structured evaluation of a big idea before it becomes a decision. Pipeline: idea → brainstorm → proposal → founder review → ADR → implementation.
- **Mission (M-XXX)** — one copy-paste implementation brief for one AI coding session. One mission = one session = one deploy.
- **Sprint** — ~2 weeks of ordered missions. Order is the contract, not the calendar.
- **Definition of Done** — the checklist that decides "finished"; safety/privacy items are unconditional blockers.
- **Parking lot** — good ideas deliberately deferred, with reasons and triggers.
- **Release 0.1** — the formally gated family beta (M-030).

## Technical terms (plain-language)

- **RLS (Row-Level Security)** — the database itself refusing to return rows that don't belong to the logged-in account. Our primary privacy enforcement — protection even if app code has bugs.
- **Signed URL** — a temporary, expiring link to a private file (photos). Leaked link = dead link soon.
- **Anon key vs. service-role key** — the anon key is safe in the browser (RLS still applies); the **service-role key bypasses RLS entirely** and must exist only in the founder's password manager.
- **`COUNCIL_MODE`** — the mock|real switch for the council engine. Instant revert path.
- **Seed data** — the fictional family (Aravind, Lakshmi, Diya in `seed.sql`) used for development and testing so real health data never appears in dev work.
- **DPDP Act** — India's Digital Personal Data Protection Act, 2023; our privacy reference law (`/docs/compliance/india-privacy-notes.md`).
- **ABDM / ABHA** — India's national digital health mission and health account; a possible future rail, parked.
- **Hinglish** — Hindi-English code-mixing in Latin script ("pet mein dard"). First-class language in UI and, critically, in red-flag detection.
