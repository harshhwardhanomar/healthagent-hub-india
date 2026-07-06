Status: Draft
Last updated: 2026-07-06

# ADR-004: Structured Data Before AI

**Decision status:** Accepted

## Decision

We build **structured data before AI**. Clean, structured entry of symptoms, labs, medicines, allergies, vitals, photos, and lifestyle data comes first; real AI features come only after that foundation works.

## Reason (why)

Clean symptoms, labs, medicines, allergies, vitals, photos, and lifestyle data make AI **safer, cheaper, and more useful**. Safer — the AI reasons over verified facts instead of hallucinating context. Cheaper — compact structured context uses far fewer tokens than raw documents and rambling notes. More useful — trends, patterns, and specialist direction all require comparable, dated, typed data.

## Consequences

- The database uses 16 purpose-specific tables with typed fields, not free-text blobs (`/architecture/data-model.md`).
- Entry forms enforce structure: dates required, severity scales, dose fields, units on lab values.
- The AI Council ships as a **mock** (`mockCouncil.ts`) until the family POC proves structured data entry actually happens weekly. The mock validated the full safety flow (consent gate, emergency gate, session storage) at zero AI cost.
- POC exit criteria (`/product/family-poc-scope.md`) must be met before real LLM integration begins.

## Alternatives considered

- **AI-first ("just chat with an AI about your health"):** rejected. Without structured context the AI guesses, and guessing about health is dangerous. It also produces nothing durable — no timeline, no summary.
- **Document-dump-first (upload PDFs, let AI extract later):** rejected for POC. Extraction is unreliable, and unverified extracted values feeding AI advice is a safety risk. Smarter report ingestion is a "Next" roadmap item, with human confirmation of extracted values.
