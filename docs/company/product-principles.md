Status: Draft
Last updated: 2026-07-06

# Product Principles

These principles settle arguments before they start. When two features conflict, the higher principle wins.

## 1. Safety before cleverness

**Why:** Health is high-stakes. A wrong AI answer can hurt someone. So: emergency red-flags always interrupt the AI flow, disclaimers are never hidden, and the AI suggests — it never diagnoses or prescribes (ADR-002).

## 2. Timeline-first

**Why:** Doctors think chronologically. Every piece of data (symptom, medicine, lab, photo) gets a date and lands on the timeline, because connections between events are where the medical value lives (ADR-001).

## 3. Structured data before AI

**Why:** AI on top of messy data is expensive guesswork. AI on top of clean, structured symptoms/labs/medicines is cheap, safe, and useful. We invest in good data entry first (ADR-004).

## 4. The doctor-ready summary is the hero output

**Why:** Even with zero AI, a printable two-page summary makes every doctor visit better. This makes the app valuable from day one (ADR-006).

## 5. India-only, family-first

**Why:** Focus. Indian emergency numbers (112/108/104), Indian privacy law (DPDP Act), Indian lab formats. Our own family is user #1 (ADR-003).

## 6. Consent and privacy are features, not paperwork

**Why:** Health data is the most sensitive data a family has. Every AI use is behind an explicit consent toggle; every table has row-level security; photos live in private storage.

## 7. Don't over-engineer

**Why:** A solo non-technical founder maintains this. One Next.js app, one Supabase project, deploy on Vercel. No microservices, no Docker, no Kubernetes until real users force the issue.

## 8. Spend AI tokens like money

**Why:** Because they are money. The Orchestrator activates only the agents a question needs — Safety Guard + General Physician + at most a few selected specialists — never all agents (ADR-005).
