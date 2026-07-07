Status: Draft — future-readiness notes, not a commitment or compliance claim
Last updated: 2026-07-07

# ABDM Future Readiness

**Position:** no ABDM integration in the POC (parked, deliberately — `parking-lot.md`). These notes record which current design choices age well toward India's Ayushman Bharat Digital Mission ecosystem, so a future decision starts informed, not from zero.

## What already ages well

- **Structured records, not document blobs (ADR-004):** ABDM/FHIR-style interoperability presumes structured data; our typed tables (symptoms, medications, allergies, lab observations with units/ranges, vitals) map conceptually onto standard record types far better than PDF piles would.
- **Consent-based design:** ABDM's architecture is consent-artefact-centric; our consent-in-the-flow philosophy (scopes checked at use time, revocable) is the right mental model, even though ABDM's Consent Manager framework is a different, formal machinery.
- **Per-member data model:** records hang off individuals — the shape an ABHA (health account) linkage would require.
- **India residency + audit logging:** consistent with ecosystem expectations.

## What does NOT exist (and must not be implied)

No ABHA creation/linking · no PHR app compliance · no Health Information Provider/User role · no FHIR endpoints · no ABDM sandbox participation. The app should never suggest ABDM affiliation in any copy.

## What a future integration decision would need (trigger conditions)

POC exit criteria met + public-phase blockers cleared (per-member consent, legal review) + ABDM ecosystem maturity assessment + a dedicated proposal (P-XXX) covering: sandbox registration path, FHIR mapping cost for our 16 tables, Consent Manager integration, and whether families actually want it (user pull, not tech push).

## Standing rule

Watch, don't build. Revisit at each phase transition; note ecosystem changes in the decision log when noticed.
