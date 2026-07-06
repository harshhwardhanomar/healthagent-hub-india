Status: Draft
Last updated: 2026-07-06

# ADR-003: Family-First and India-Only

**Decision status:** Accepted

## Decision

HealthAgent Hub India is **family-first and India-only**. The first POC is for private family use in India before any national rollout. No other countries, no public sign-ups during the POC.

## Reason (why)

The first POC is for private family use in India before any national rollout. Building for our own family gives real data, real doctor visits, and honest feedback with zero marketing cost. Staying India-only keeps every hard problem singular: one emergency number set (112/108/104), one privacy law (DPDP Act 2023), one healthcare culture, one set of lab formats. A solo founder cannot afford to solve these per-country.

## Consequences

- Emergency handling shows Indian numbers only (`/compliance/emergency-handling.md`).
- Privacy work targets the DPDP Act, not GDPR/HIPAA (`/compliance/india-privacy-notes.md`).
- Supabase region is Mumbai (`ap-south-1`) — data stays in India.
- Lab reference ranges, units, and medicine names follow Indian conventions.
- The app remains **completely separate** from any other healthcare product — separate repo, separate database, separate accounts.
- "National rollout" is a *later* phase that must not leak requirements into the POC.

## Alternatives considered

- **Global-ready from day one:** rejected. Multi-region, multi-language, multi-regulation architecture is exactly the over-engineering the product principles forbid, and it delays the only milestone that matters: does this help our family?
- **Public beta immediately:** rejected. Onboarding strangers' health data before the consent/privacy model is battle-tested would be irresponsible and adds DPDP obligations before we're ready.
