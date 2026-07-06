# HealthAgent Hub India Founder Bible

Status: Living Document
Last updated: 2026-07-07

## Purpose

This is the founder's operating system — the one document that holds why the company exists, what it believes, and how decisions get made. When a choice feels hard, the answer is usually already written here. As a solo founder, this document is the co-founder that never forgets.

## Why this company exists

Indian families lose health context every day: prescriptions in plastic bags, lab reports in WhatsApp, history in fading memory. Doctors get two minutes and incomplete stories. We exist to give every Indian family an organized health memory — and to make every doctor visit better because of it.

## Vision

Every Indian family walks into every doctor visit with their complete health story organized, chronological, and understood — and walks out with better care because of it.

## Mission

Build a family-first, India-only health platform that stores structured health data on a timeline, produces doctor-ready summaries, and provides safe AI guidance that strengthens the doctor–patient relationship instead of bypassing it.

## Core Beliefs

1. **The health record is the product.** Clean, chronological, structured data is where the value lives — AI is a layer on top, not the foundation.
2. **Doctors are partners, not competition.** Anything that helps a real doctor understand a patient faster is on-mission; anything that positions the app *instead of* a doctor is off-mission.
3. **Family is the unit of health in India.** One person manages health for many. We build for the caregiver, not just the patient.
4. **Trust is earned in the worst moment.** The app's behavior during an emergency, a data mistake, or a privacy question defines it forever.
5. **Focus is survival.** A solo founder wins by doing one narrow thing excellently: India-only, family-first, timeline-first.

## Product Philosophy

Timeline-first (ADR-001). Doctor summary as hero output (ADR-006). Value before AI: the app must be worth using with zero AI features. Every feature is judged by "does this make the next doctor visit better?" Say no by default; ideas go to `brainstorming.md`, good-but-not-now ideas go to `parking-lot.md`.

## Engineering Philosophy

Boring technology, deliberately: one Next.js app, one Supabase project, Vercel deploys. No microservices, no Docker, no clever abstractions (see `/architecture/system-overview.md`). Small reversible changes over big rewrites. Rollback speed matters more than deploy speed. The founder must be able to understand every part of the system — if a solution can't be explained in this document, it's too complex.

## AI Philosophy

AI supports doctors, never replaces them (ADR-002). Structured data before AI (ADR-004). Selected agents, never all agents — tokens are money, noise is a safety problem (ADR-005). Safety gates (consent, emergency) are deterministic code that runs *before* any model. AI output always flows toward the doctor visit: better questions, clearer context, right specialist. The moment an AI feature can't fail safely, it doesn't ship.

## Clinical Philosophy

No diagnosis. No prescriptions. No dosage advice. Ever. Final medical authority belongs to registered medical professionals. The app's clinical role is *preparation and context*: accurate history, visible allergies, trended labs, good questions. Emergency red-flags interrupt everything and point to 112/108/104 — the app gets out of the way when it matters most (see `/compliance/emergency-handling.md`).

## Design Philosophy

Design for a worried family member at 11 pm and a doctor with five minutes. Plain language over medical jargon. Entry in under 60 seconds or it won't happen. Readable beats impressive. Empty states, errors, and disclaimers are written with the same care as features. Phone-first, because that's what the family holds.

## Privacy Philosophy

Privacy is a feature, not paperwork. Enforced by the database (RLS on every table), not by promises. Private storage and expiring links for photos. Consent per feature, checked in the flow, revocable instantly (see `/compliance/consent-model.md`). Data stays in India. Collect less, ask consent, write it down. No health data in logs, analytics, or anyone's ad model — ever.

## Decision Making Framework

1. **Safety veto:** could this harm someone medically or expose their data? If yes → no, immediately.
2. **Mission filter:** does it make doctor visits better for Indian families? If no → `parking-lot.md`.
3. **Phase filter:** does the current phase (see `/product/family-poc-scope.md`) need it? If no → `parking-lot.md`.
4. **Simplicity filter:** can the founder build and maintain it alone? If no → simplify or defer.
5. **Reversibility check:** reversible decisions get decided fast and cheap; irreversible ones (schema, privacy, public exposure) get a proposal → ADR.

Workflow: raw idea → `brainstorming.md` → proposal in `/docs/founder/proposals/` → if accepted, an ADR in `/docs/adr/` → implementation. Decisions leave a paper trail.

## Things We Will Never Compromise

- No diagnosis, no prescriptions, no dosage advice from AI.
- Emergency red-flags always interrupt the AI flow.
- Consent before any AI use of health data.
- Row-level security on every table; photos never public.
- Health data never sold, never shared for advertising, never used to train third-party models without explicit consent.
- Disclaimers visible, honest, and never buried.

## Things We Will Never Build

- A symptom-checker that outputs probable diagnoses.
- Medicine ordering / e-pharmacy.
- Telemedicine (we prepare visits; we don't replace them).
- Ad-supported anything.
- Social/community feeds on top of health data.
- Dark-pattern consent screens.

## Definition of Success

**POC:** our own family logs weekly and every doctor visit starts with a printed summary (exit criteria in `/product/family-poc-scope.md`). **Product:** a doctor says "this summary saved me ten minutes" and a family says "we finally feel in control." **Company:** thousands of Indian families with organized health memories, doctors who recognize and trust our summary format, and a business sustained by families paying for value — not by their data.

## Founder Notes

Personal, dated notes live in `/docs/company/founder-notes.md` and daily entries in `daily-log.md`. This section holds only the durable ones — notes that changed how the founder thinks.

- 2026-07-07: Writing documentation *before* scaling the product felt slow, but it already pays: decisions stopped being re-argued.

## Lessons Learned

- A mock AI Council was the right call: the full safety flow (consent gate, emergency gate, audit trail) got built and tested for free (ADR-004 in practice).
- Structured entry only happens if it's under 60 seconds — friction, not motivation, is the enemy of logging.
- The doctor summary convinces skeptical family members faster than any explanation of the app.

*(Append new lessons with dates. Never delete one — outdated lessons get a correction note, because the wrong-turn history is the valuable part.)*

## Future Dreams

Written down so they stop leaking into today's scope: Hindi and regional language support · gentle report explanation for parents · ABDM ecosystem participation · a summary format so good Indian doctors ask patients "do you have that app?" · a health companion families genuinely trust (see P-003) · national rollout — *after* the family POC earns it (ADR-003).
