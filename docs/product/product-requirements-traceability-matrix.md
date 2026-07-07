Status: Draft
Last updated: 2026-07-07

# Product Requirements Traceability Matrix (RTM)

**Why this document:** traceability means every requirement can answer four questions — *why does it exist* (decision), *how is it built* (architecture), *when is it built* (mission), and *how do we know it works* (test). A requirement missing any column is a gap; a mission missing a requirement row is scope creep. This matrix is the map between all the other documents.

**How to read:** R-IDs are requirements from the PRD and ADRs. Status: ✅ built · 🔨 missioned (file exists, not yet implemented) · 📋 planned (roadmap/proposal only).

## Core product requirements

| R-ID | Requirement | Why (decision) | Architecture | Mission(s) | Verified by | Status |
|---|---|---|---|---|---|---|
| R-01 | Family member profiles under one household account | ADR-003, PRD | domain-model, data-model | (built pre-library) | qa-checklist §2 | ✅ |
| R-02 | Structured entry: symptoms, medicines, allergies, labs, vitals, photos | ADR-004 | health-vault | M-006–M-008 (polish) | smoke test, qa §1 | ✅/🔨 |
| R-03 | Chronological timeline per member, derived not stored | ADR-001 | health-timeline, domain-model | M-001, M-002 | M-001/2 acceptance criteria | 🔨 |
| R-04 | Printable doctor-ready summary, allergies prominent, archived | ADR-006 | (summary flow) | M-003, M-004, M-025 | doctor summary print test (M-030) | ✅→🔨 v2 |
| R-05 | Lifestyle logging | ADR-004, roadmap | data-model (`lifestyle_logs`) | M-010 | M-010 criteria | 🔨 |
| R-06 | Lab trends without interpretation | ADR-002 boundary | (charts) | M-009 | M-009 criteria (no-verdict check) | 🔨 |
| R-07 | Edit/delete with audit trail | PRD ("wrong data worse than none") | privacy-security (audit) | sprint-01/M-03 legacy, M-006 | J7 journey walk | 🔨 |

## Safety requirements

| R-ID | Requirement | Why | Architecture | Mission(s) | Verified by | Status |
|---|---|---|---|---|---|---|
| R-10 | Emergency red-flag detection stops AI flow, shows 112/108/104 | emergency-handling.md | ai-council-architecture (gate order) | built; expansion: sprint-02/M-01, sprint-06/M-01 legacy | emergency gate test — every release gate | ✅ (coverage growing) |
| R-11 | AI never diagnoses/prescribes/doses | ADR-002 | Safety Guard design | M-018 (+ M-012 personas) | adversarial battery, guard flags | 🔨 (mock: ✅ by canned text) |
| R-12 | Consent gate enforced in-flow for all AI | consent-model.md | (gate order) | built; verified M-029 | consent toggle test | ✅ |
| R-13 | Max selected agents, never all (GP always, cap 2) | ADR-005 | ai-council-architecture | M-012 (mock), M-017 (real) | cap unit test (M-019/M-03 legacy) | 🔨 |
| R-14 | Disclaimers on every AI output + printed summary | safety-disclaimers.md | (render pipeline) | M-017 step 6, M-003 | disclaimer grep in batteries | ✅/🔨 |
| R-15 | Sensitive sessions excluded from summaries/digests | P-002 privacy impact | domain-model | M-012, sprint-06/M-02 legacy | exclusion test | 🔨 |
| R-16 | Multilingual red-flag coverage (Hinglish; Devanagari pending) | Sprint 5 plan | emergency.ts | sprint-02/M-01 legacy + gap noted | trilingual battery (M-030) | 📋 partial |

## Privacy requirements

| R-ID | Requirement | Why | Architecture | Mission(s) | Verified by | Status |
|---|---|---|---|---|---|---|
| R-20 | RLS on every table | privacy-security | data-model | schema (built) | M-027 16-table check, second-user test | ✅ (verify at gates) |
| R-21 | Photos private, signed URLs, expiring | privacy-security | health-vault | M-008 | photo privacy test (M-030) | ✅ |
| R-22 | No service-role key outside password manager | privacy-security | — | M-016, M-026 | bundle/repo scans | ✅ (verify at gates) |
| R-23 | LLM calls server-side only, minimum context, keys hidden | M-024 principle, security-checklist | single-door (M-016) | M-016, M-017 | no-key-in-bundle blocker | 🔨 |
| R-24 | Data residency: India (Mumbai) | ADR-003, india-privacy-notes | system-overview | M-027 region check | dashboard check | ✅ |
| R-25 | No real family data before consent conversation | consent-model, DPDP spirit | — | M-028 | consent records cross-check (M-030) | 📋 (beta) |

## Language requirements

| R-ID | Requirement | Why | Mission(s) | Verified by | Status |
|---|---|---|---|---|---|
| R-30 | UI in English, Hindi, Hinglish | family-first reality | M-021, M-022 | trilingual sweep | 📋 |
| R-31 | Safety strings human-reviewed, never machine-only | Sprint 5 risk call | M-022, M-025 | review sign-offs | 📋 |
| R-32 | No paid language APIs without plan + consent scope | M-024 | M-024 (plan only) | diff inspection | 📋 |

## How to maintain this

When a mission completes: flip its rows to ✅ with the date. When a new requirement appears (accepted proposal): add a row *before* its mission is written — a requirement without a row is how scope sneaks in. When a row has an empty "Verified by": that's a testing gap to close, not a formatting quirk. Review the matrix at each sprint close and at M-030.
