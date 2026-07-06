Status: Draft
Last updated: 2026-07-06

# ADR-002: AI Supports Doctors, It Does Not Replace Them

**Decision status:** Accepted

## Decision

AI in this app **supports doctors but does not replace them**. The AI Council may suggest patterns, questions to ask, and specialist direction — but final diagnosis and prescription belong to registered medical professionals, always.

## Reason (why)

The app may suggest patterns, questions, and specialist direction, but final diagnosis and prescription belong to registered medical professionals. This is a safety boundary, a legal boundary (practicing medicine requires registration in India), and a trust boundary — families should feel the app makes their doctor visits *better*, not that it competes with doctors.

## Consequences

- Hard rules in the AI Council: no diagnosis, no prescriptions, no dosage advice, ever — enforced by the Safety Guard agent and by prompt design.
- Every AI response carries a disclaimer and, where medical action is implied, ends by directing the user to a real doctor.
- The Doctor Prep agent exists specifically to convert AI sessions into questions for a human doctor.
- Product framing everywhere says "guidance" and "doctor preparation," never "diagnosis" or "treatment."
- The doctor-ready summary (ADR-006) is the bridge: AI output feeds *into* the doctor relationship.

## Alternatives considered

- **AI symptom-checker with probable conditions:** rejected. Even with disclaimers, ranked "possible diagnoses" function as diagnosis for a worried family, with real potential for harm and legal exposure.
- **No AI at all:** rejected long-term — safe guidance (better questions, report explanations, specialist direction) is real value the app should eventually deliver. But structured data comes first (ADR-004).
