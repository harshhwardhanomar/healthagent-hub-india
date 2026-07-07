Status: Draft
Last updated: 2026-07-07

# Domain Model

**Why this document:** `data-model.md` explains the 16 database *tables*; this explains the *concepts* those tables implement and how they relate. Concepts outlive implementations — if we ever changed databases, this document wouldn't change. Read this first, `data-model.md` second.

## The concepts, in one picture

```
Household Account (one login, the family)
   └── Family Member (a person: self, spouse, child, parent)
         ├── Profile (DOB, blood group, conditions)
         ├── HEALTH VAULT ─ dated records:
         │     Symptom · Medication · Allergy · Lab Report (→ Lab Values)
         │     Vital · Lifestyle Log · Symptom Photo
         │            │
         │            ▼ (derived, never stored)
         │     HEALTH TIMELINE — all records in time order
         │            │
         │            ▼ (compiled on demand, archived)
         │     DOCTOR SUMMARY — printable slice for a real doctor
         │
         └── COUNCIL SESSION (a question to the AI council)
               ├── Routing Decision (which agents were chosen, why)
               ├── Agent Outputs (one per responding agent; flags if guarded)
               └── Status: completed | stopped_emergency | error

Cross-cutting (belong to the household, apply everywhere):
   Consent (per-feature switches, checked in flows)
   Audit Log (who did what, when)
   Safety Gates (emergency scan, consent check — order: always first)
```

## The core relationships (and the why behind each)

**Household → Members (one-to-many).** Health is per-person, caregiving is per-family: one account, many people. *Why:* the Family Health Manager persona maintains records for parents and children who may never log in themselves (POC consent model follows this reality).

**Member → Vault records (one-to-many, always dated).** Every record belongs to exactly one person and one point in time. *Why:* an undated fact can't join the timeline (ADR-001); a shared fact ("family allergy") doesn't exist — each member records their own.

**Vault → Timeline (derivation, not storage).** The timeline is computed from vault records at read time. *Why:* a stored copy would drift from the truth; a derived view is always correct (ADR-001).

**Vault → Doctor Summary (compilation + archive).** The summary is a formatted slice of the vault, compiled on demand — and each generated copy is archived. *Why:* what was physically handed to a doctor must be reproducible later (ADR-006).

**Member → Council Sessions → Agent Outputs (one-to-many-to-many).** A session belongs to a member; each responding agent's output is stored separately. *Why:* per-agent storage makes routing quality and guard behavior auditable (the audit view reads exactly this).

**Session → Status.** `stopped_emergency` is a first-class outcome, not an error. *Why:* the safety net firing is a recorded event the founder reviews.

**Consent ⟂ everything AI.** Consent is not a record *in* the vault; it's a switch *in front of* features. *Why:* checked in the flow at the moment of use — decoration-consent (a settings page nobody enforces) protects no one.

**Audit ⟂ everything that changes.** Writes worth trusting are writes worth logging. *Why:* "who changed Amma's medicine entry?" must always have an answer.

## Concepts that deliberately do NOT exist

- **A "Document"** — we store structured values, not PDF piles (ADR-004). Source photos attach to structured records, never replace them.
- **A "Diagnosis" or "Condition assessment"** — no entity anywhere holds an AI conclusion about what someone *has* (ADR-002). Profiles hold doctor-given conditions the family records; that's reporting, not concluding.
- **A "Timeline table"** — see derivation rule above.
- **A "Doctor" user** — doctors are readers of paper/PDF, not accounts (ADR-006). If that ever changes, it's a new proposal.

## How this maps to implementation

Household Account → `users` · Family Member → `family_members` + `patient_profiles` · vault records → `symptoms`, `medications`, `allergies`, `lab_reports`/`lab_observations`, `vitals`, `lifestyle_logs`, `symptom_photos` · sessions → `council_sessions` + `agent_outputs` · summary archive → `doctor_summaries` · switches → `consents` · trail → `audit_logs`. Details, field-level whys, and RLS notes: `data-model.md`.
