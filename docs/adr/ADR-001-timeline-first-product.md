Status: Draft
Last updated: 2026-07-06

# ADR-001: Timeline-First Product

**Decision status:** Accepted

## Decision

HealthAgent Hub India is **timeline-first**. Every piece of health data is dated and appears on a single chronological timeline per family member. The timeline is the app's organizing spine — not an extra view.

## Reason (why)

Doctors understand health **chronologically**. A timeline helps connect symptoms, labs, medicines, lifestyle changes, and doctor visits — "fatigue began two weeks after the medicine change" is an insight only chronology reveals. The same facts scattered across separate screens are just disconnected data.

## Consequences

- Every entry form requires a date; undated data is treated as a bug.
- The timeline is a *derived view* over the vault tables — no duplicate "timeline table" to keep in sync.
- The doctor-ready summary (ADR-006) is built as a compressed slice of the timeline.
- Future AI (ADR-002, ADR-004) receives chronological context, which is what makes pattern-spotting possible.

## Alternatives considered

- **Category-first navigation** (separate medicines page, labs page, etc.): kept as secondary views, but rejected as the primary model because it hides cross-category connections — the exact thing with medical value.
- **Dashboard-first** (latest numbers and charts): looks impressive, answers "what's happening *now*" but not "how did we get here," which is the question doctors actually ask.
