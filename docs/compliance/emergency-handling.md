Status: Draft
Last updated: 2026-07-06

# Emergency Handling

**Why this document:** the most dangerous thing a health app can do is behave normally during an emergency. If someone types "chest pain and breathless" into a symptom tracker or an AI chat, the correct response is not data entry or an AI answer — it is *"call for help now."* This file defines that behavior.

## The rule

> **Emergency detection runs before everything else, and a detected red-flag stops the AI flow completely.**

This is deterministic code (`src/lib/emergency.ts`), not AI. **Why not let the AI judge:** an emergency decision must never depend on a language model behaving well. Simple keyword scanning is dumb, predictable, and auditable — exactly what a safety layer should be.

## What is scanned

- Every **symptom entry** at the moment of logging.
- Every **AI Council question** before any agent (mock or real) runs.

## Red-flag categories

Chest pain / pressure / heaviness (incl. casual phrasing) · heart attack phrasings · severe breathlessness / can't breathe · seizures · stroke signs (face droop, slurred speech, one-sided weakness, लकवा) · severe allergic reactions (throat swelling, anaphylaxis) · heavy uncontrolled bleeding / blood in vomit-stool-urine · loss of consciousness (behosh / बेहोश) · suicidal intent & self-harm (direct and indirect phrasings) · poisoning / overdose / snakebite · **pregnancy emergencies** (bleeding, severe pain, reduced fetal movement) · **pediatric red-flags** (infant high fever, dehydration signs). The authoritative list lives in `emergency.ts`; this doc explains the intent, code holds the truth.

**Language coverage (SFX-02, 2026-07-07):** patterns cover English, Latin-script Hinglish (with common spelling variants: seene/sine, saans/sans), and **Devanagari Hindi** across all categories. Expansions are ADDITIVE ONLY — no phrase is ever removed or narrowed. The founder's test harness lives at `/dev/emergency-test` (logged-in only, stores nothing) with a built-in must-match/must-not-match battery; every coverage change is verified there before deploy.

## Mental-health crisis variant (SFX-03, 2026-07-08)

Self-harm/suicidal-intent phrasings live in a dedicated pattern list (`SELF_HARM_PATTERNS`) covering direct, indirect and colloquial phrasing in English, Hinglish and Devanagari. A match stops the flow exactly like every red-flag, but shows the **mental-health banner variant**: gentler wording ("You deserve support right now — please reach out"), **Tele-MANAS 14416** and **KIRAN 1800-599-0019** as primary call buttons, and 112 for immediate danger. Gentle never means less urgent — same full stop, same `stopped_emergency`, and the companion is silent by architecture.

> **⚠ VERIFICATION REQUIRED BEFORE ANY RELEASE BEYOND THE FAMILY:** the helpline numbers are hardcoded from project documentation (`MENTAL_HEALTH_HELPLINES` in `emergency.ts`). The founder must confirm both from official government sources (and re-check periodically) — a dead crisis number is worse than no number.

## What happens on a match

1. An **urgent banner** appears immediately with Indian emergency numbers: **112** (national emergency) · **108** (ambulance) · **104** (health helpline). India-only product → Indian numbers, no ambiguity (ADR-003).
2. **The AI flow is paused/stopped.** No agent responds to an emergency question.
3. The session is stored with status **`stopped_emergency`** — an audit trail proving the safety layer fired (and letting us review misses and false alarms).
4. The user can still see their data — the app never locks someone out during a crisis; it just refuses to *substitute* for emergency care.

## Tuning: misses vs. false alarms

- A **missed red-flag** is the worst failure this app can have. When discovered, adding the phrasing to `emergency.ts` is the highest-priority fix — same day.
- A **false alarm** (banner on a harmless entry) is annoying but safe. We accept a bias toward false alarms; the banner is dismissible and the family can proceed with data entry.
- Real family phrasing (including Indian-English and code-mixed phrases like "seene mein dard") must be tested — see `/operations/testing-checklist.md`. POC exit requires zero missed red-flags in testing.

## What this app never claims

The app is not an emergency service, does not dispatch help, and does not stay silent to seem smart. In an emergency its whole job is to say **"call 112"** loudly and get out of the way.
