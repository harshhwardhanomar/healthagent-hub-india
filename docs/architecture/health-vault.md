Status: Draft
Last updated: 2026-07-06

# Health Vault

**What it is:** the "vault" is our name for the complete stored health record of a family member — symptoms, medicines, allergies, labs, vitals, lifestyle logs, and photos, all structured and private.

**Why it exists:** the vault replaces the plastic bag of prescriptions. It is the raw material for the two things that matter: the timeline (ADR-001) and the doctor summary (ADR-006), and later the fuel for safe AI (ADR-004).

## What goes in the vault

| Category | Examples | Entry rule |
|---|---|---|
| Symptoms | "Headache, moderate, since Tuesday" | Always dated; scanned for emergency red-flags on entry |
| Medicines | Metformin 500mg, twice daily | Active vs. past clearly separated |
| Allergies | Penicillin → rash | Reaction recorded, not just the allergen |
| Lab reports & values | HbA1c 6.9% on 2026-06-14 | Values stored individually so they can trend |
| Vitals | BP 130/85 at home | Date + context (home/clinic) |
| Lifestyle | Sleep, diet, activity notes | Optional; low-friction |
| Photos | Skin rash progression | Private storage only, linked to a dated entry |

## Why structured entry (the vault's core rule)

Free-text notes feel easier but are nearly useless later: they can't be trended, summarized, or safely fed to AI. Structured fields cost 20 extra seconds at entry and pay back at every doctor visit and every future AI feature. This is ADR-004 in practice.

## How photos are protected

Photos live in the private `symptom-photos` Supabase Storage bucket — never public. Access uses per-user folder policies and short-lived **signed URLs**, so a leaked link expires quickly. The database row (in `symptom_photos`) carries the date and the link to the symptom, keeping photos on the timeline.

## Privacy of the vault

Every vault table has row-level security: the database only returns rows belonging to the logged-in family's account. Details in `privacy-security.md`.

## What the vault is not

Not a document dump. Uploading a 10-page PDF without extracting the values defeats the purpose. During the POC, key lab values are entered as structured data; smarter report ingestion is a "Next" roadmap item.
