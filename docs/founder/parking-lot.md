Status: Living Document
Last updated: 2026-07-07

# Parking Lot

**Purpose:** ideas that are **good but NOT for current development**. Parking an idea is not rejecting it — rejection lives in `brainstorming.md` with reasons. Parking says: *"yes, later, and here's roughly when."*

**Why it exists:** the biggest threat to the family POC is a good idea arriving at the wrong time. This file lets the founder say "not now" without the fear of forgetting. It also makes scope creep visible: if something is being built that isn't in the current phase, it should have been parked.

**Review cadence:** skim monthly; re-evaluate everything at each phase transition (POC → real AI Council → beyond family). Ideas leave the lot by becoming a proposal.

**Version meanings:** `POC` = current family phase · `v1` = real AI Council phase ("Next" in the roadmap) · `v2` = beyond-family phase ("Later") · `v3+` = far future.

| Idea | Reason Deferred | Future Version | Dependencies |
|---|---|---|---|
| Hindi / regional language UI | POC family reads English; translation is a wide, ongoing cost | v2 | Stable UI text; translated disclaimers & consent (compliance) |
| Secure share-link for doctor summaries | Print/PDF fully serves the POC; links add consent + expiry work | v1–v2 | New consent scope; link-expiry design |
| Lab report photo → structured extraction | Real LLM/OCR work; manual entry acceptable at family scale | v1 | Real-LLM phase; value-confirmation UI (ADR-004) |
| Voice entry for elders | Needs speech-to-structure + regional languages to be genuinely useful | v2 | Hindi/Tamil support; emergency scan on transcripts |
| Vaccination & preventive-care tracker | Valuable but not needed to prove the POC's three questions | v1 | Official Indian schedule sources |
| Monthly family health digest | Needs months of accumulated data to be meaningful | v1 | 3+ months of real family data |
| Per-member logins & individual consent | One trusted household login is fine for family; mandatory before any outside user | v2 (blocker for public) | Auth redesign; consent model rework |
| Medication refill reminders | Many apps do this; not our differentiator; notification infra cost | v2 | Notification infrastructure |
| Wearable / device data import | Big integration surface, unclear value until AI analysis exists | v3+ | Real AI Council live; per-device integrations |
| ABDM (Ayushman Bharat Digital Mission) integration | Regulatory + technical weight; ecosystem still evolving — watch, don't build | v3+ | Legal review; ABDM ecosystem maturity |
| Native mobile apps | Responsive web serves the family; app stores double the release burden | v3+ | Product-market fit beyond family |
| Formal DPIA, privacy policy, breach process | Required before public onboarding, meaningless ceremony before it | v2 (blocker for public) | Legal counsel; DPDP review |
| Automated test suite for safety flows | Manual checklist works at POC scale; automation is the first hire's job — or v1's | v1 | Real-LLM phase (safety surface grows) |
