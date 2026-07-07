Status: Draft — internal notes, not legal advice
Last updated: 2026-07-07

# Children's Data Safety Notes

**Reality today:** children's health records (e.g., the Diya persona / Demo Child) are created and managed entirely by a parent/guardian on the household account. The child never logs in. This guardian-managed model is the family-appropriate posture — and DPDP-style thinking demands extra caution for children's data, so these notes make the care explicit.

## Principles we hold

1. **Guardian consent is the operating basis:** the parent entering the data IS the consenting guardian; the beta plan's consent conversation covers what is recorded about the child and why.
2. **Minimization applies doubly:** only health-relevant facts; no school names, no photos beyond clinical documentation need, nothing identifying beyond the record's purpose.
3. **Clinical caution is age-aware in the product:** under-18 routes to Pediatrician always; pediatric council voice has the strongest see-a-doctor bias; under-5 raises urgency automatically.
4. **Sensitive topics and teens:** a teenager's psychology-routed sessions are flagged sensitive and excluded from summaries — but the **shared household login means a parent can read them.** For a guardian-managed 15-year-old this is defensible and must be *honest* (the teen is told, per the beta onboarding); it is NOT acceptable for non-family users. Recorded as an open design question for the per-member-login phase: teen privacy vs. guardian oversight needs a deliberate, reviewed policy.
5. **The child's future self matters:** records created today follow the child; nothing entered should embarrass or harm the adult they become. When in doubt, record clinically, not anecdotally.

## Gaps / future requirements

- P: verifiable guardian consent mechanism (public phase)
- P: age-transition handling (what happens to the record and its control at 18)
- P: teen-privacy policy for sensitive sessions (with medical/ethical review)
- F: ensure demo/synthetic child data stays obviously fictional in all materials (it does — "Demo Child")
