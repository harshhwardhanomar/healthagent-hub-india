Status: Draft
Last updated: 2026-07-06

# Roadmap

Organized as **Now / Next / Later** instead of dates, because a solo founder's timeline shifts and the *order* matters more than the calendar.

## Now — Family POC (current)

**Goal: our own family uses the app for real doctor visits.**

- Polish structured data entry (symptoms, medicines, allergies, labs, vitals, photos)
- Health timeline view solid and readable
- Doctor-ready summary printed for every real visit
- Emergency red-flag detection tested with real phrasing our family uses
- Consent toggles and disclaimers in place

**Why first:** structured data and the summary are valuable without any AI, and they are the foundation AI needs later (ADR-004, ADR-006).

## Next — Real AI Council (after data entry feels effortless)

- Replace `runMockCouncil()` with a real LLM call, keeping the existing consent gate, emergency gate, and session storage unchanged
- Orchestrator that activates only relevant agents: Safety Guard + General Physician + max selected specialists (ADR-005)
- Doctor Prep agent: suggested questions to ask the doctor
- Specialist direction: "this pattern is worth showing a cardiologist"
- Hidden-symptom prompts: gentle questions surfacing things the family forgot to log
- Report analysis: explain lab reports in plain language, flag trends

**Why second:** AI is only safe and useful once the structured data underneath it is clean.

## Later — Beyond the family

- Lifestyle analysis (sleep, diet, activity patterns vs. symptoms)
- Hindi / regional language support
- Sharing a summary with a doctor via secure link
- DPDP-compliant onboarding for non-family users
- ABDM ecosystem evaluation

**Why last:** each of these adds compliance or complexity that the family POC doesn't need. We earn the right to build them by making the POC genuinely useful.

## Explicitly not on the roadmap

Telemedicine, e-pharmacy, diagnosis, prescriptions, international expansion.
