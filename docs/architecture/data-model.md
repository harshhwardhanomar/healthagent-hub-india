Status: Draft
Last updated: 2026-07-06

# Data Model

**Why this document:** the database is the app's foundation. This explains the 16 tables in `supabase/schema.sql` in plain language — what each stores and *why it exists*.

## Design rules

1. **Everything hangs off a family member.** Health data belongs to a person, and people belong to a household account.
2. **Everything gets a date.** Dated rows are what make the timeline possible (ADR-001).
3. **Structured over free-text.** Named fields (severity, dose, value, unit) instead of one big notes box — because structure is what makes future AI safe and cheap (ADR-004).
4. **Row-level security (RLS) on every table.** The database itself refuses to serve another family's rows, even if app code has a bug.

## The tables

### Identity & family

| Table | Stores | Why |
|---|---|---|
| `users` | The account holder (linked to Supabase Auth) | One login per household for the POC |
| `family_members` | Each person in the family | Health data is per-person |
| `patient_profiles` | Per-member details (DOB, blood group, conditions) | The header of every doctor summary |

### Health record (the vault)

| Table | Stores | Why |
|---|---|---|
| `symptoms` | Dated symptom entries with severity | The most common entry; feeds timeline + emergency scan |
| `medications` | Active and past medicines with doses | Doctors always ask this first; needed for interaction awareness later |
| `allergies` | Known allergies and reactions | Safety-critical; must appear on every summary |
| `lab_reports` | A report event (date, lab, type) | Groups observations from one test |
| `lab_observations` | Individual values inside a report (e.g., HbA1c = 6.9) | Individual values are what trend over time |
| `vitals` | BP, pulse, weight, sugar readings | Home measurements between doctor visits |
| `lifestyle_logs` | Sleep, diet, activity notes | Enables lifestyle-vs-symptom analysis later |
| `symptom_photos` | Metadata for photos (file lives in Storage) | Skin/wound issues need images; DB row carries date + linkage |

### AI Council

| Table | Stores | Why |
|---|---|---|
| `council_sessions` | Each AI consultation (question, status incl. `stopped_emergency`) | Full auditability of every AI interaction |
| `agent_outputs` | What each agent said in a session | Per-agent records let us review and improve safety |

### Outputs & governance

| Table | Stores | Why |
|---|---|---|
| `doctor_summaries` | Archived copies of each generated summary | What was handed to a doctor must be reproducible |
| `consents` | Per-feature consent toggles (e.g., `ai_council`) | Consent is checked in the flow, not assumed (see `/compliance/consent-model.md`) |
| `audit_logs` | Key actions with timestamps | Trust requires knowing who did what, when |

## Why 16 tables and not 5

Tempting to merge everything into a generic "events" table — but named tables keep validation simple (a medicine has a dose; a lab value has a unit), keep RLS policies obvious, and keep the schema readable by a non-technical founder. This is the "don't over-engineer" principle applied in *both* directions: no clever abstractions either.

## Changing the schema

Edit `supabase/schema.sql`, apply via the Supabase SQL Editor, and record *why* in this file (or an ADR if it's a big decision).
