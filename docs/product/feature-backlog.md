Status: Draft
Last updated: 2026-07-06

# Feature Backlog

**Why a backlog file:** ideas are cheap and constant. Writing them here (instead of building them) protects the POC from scope creep. Items graduate to `roadmap.md` only when the current phase is done.

Priority: **P1** = needed for family POC quality · **P2** = needed for real AI Council · **P3** = someday/maybe.

## P1 — Family POC polish

| Feature | Why |
|---|---|
| Faster symptom entry (recent-symptoms shortcuts) | 60-second entry target; friction kills logging habits |
| Timeline filters (per member, per type) | Long histories become unreadable without filtering |
| Summary PDF export refinement | The summary is the hero output; print quality matters |
| Vitals trend mini-charts | Trends beat single numbers for doctors |
| Data edit/correction flow | Wrong data is worse than no data |

## P2 — Real AI Council enablers

| Feature | Why |
|---|---|
| LLM integration behind `runMockCouncil()` interface | Existing consent/emergency gates stay unchanged |
| Orchestrator with agent selection | ADR-005: only relevant agents, capped |
| Safety Guard agent (always on) | Non-negotiable first reviewer of every AI answer |
| Doctor Prep question generator | Highest-value, lowest-risk AI output |
| Lab report plain-language explainer | Families don't understand reports today |
| Hidden-symptom discovery prompts | Surfaces unlogged context safely, as questions |

## P3 — Someday / maybe

| Feature | Why it waits |
|---|---|
| Hindi / regional languages | Not needed for POC family |
| Secure summary share-link for doctors | Print/PDF suffices for now |
| Wearable / device data import | Big integration cost, unclear POC value |
| Medication reminders | Nice, but many apps do this; not our core |
| ABDM integration | Regulatory + technical weight; watch first |

## Rejected (with reasons, so we don't re-debate)

- **Symptom checker / diagnosis engine** — violates ADR-002.
- **Medicine ordering** — turns us into an e-pharmacy with licensing burden.
- **Social/community features** — privacy risk with zero POC value.
