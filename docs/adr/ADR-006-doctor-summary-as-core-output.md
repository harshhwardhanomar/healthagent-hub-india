Status: Draft
Last updated: 2026-07-06

# ADR-006: Doctor-Ready Summary as Core Output

**Decision status:** Accepted

## Decision

The **doctor-ready summary is a core product output** — a printable, per-member summary (profile, recent symptoms, active medicines, allergies, recent labs, vitals) designed to be handed to a physical doctor.

## Reason (why)

The app becomes valuable **even before AI is perfect**, because it helps physical doctors quickly understand the patient. A doctor has ~5 minutes; a clean two-page chronological summary beats a bag of papers every single time. This gives the product a reason to exist on day one, creates the habit loop that fills the vault with data (which later powers AI — ADR-004), and keeps the product aligned with doctors rather than around them (ADR-002).

## Consequences

- The summary is designed for its real reader — the doctor: allergies and current medicines first, recent labs with dates, chief complaints in order. Dense and printable (browser print → PDF), no app branding noise.
- Every generated summary is archived in `doctor_summaries`, so what was handed to a doctor is always reproducible.
- Data entry features are judged partly by "does this make the summary better?"
- The future Doctor Prep agent writes *into* this format — AI output flows toward the doctor visit.
- Summary quality is a POC exit criterion: at least one real doctor must find it helpful.

## Alternatives considered

- **App-only experience (doctor looks at the phone screen):** rejected — doctors won't scroll an unfamiliar app in a 5-minute consult; paper/PDF fits the real clinical workflow in India.
- **Wait for AI-generated narrative summaries:** rejected — a deterministic, template-based summary of structured data is reliable today and contains no hallucination risk. AI can polish later; it must not be a dependency for the core output.
