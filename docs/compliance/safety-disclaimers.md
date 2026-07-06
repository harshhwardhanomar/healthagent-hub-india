Status: Draft
Last updated: 2026-07-06

# Safety Disclaimers

**Why this document:** disclaimers define what the app promises and, more importantly, what it does not. They protect users from over-trusting AI output and protect the product's identity: **guidance and doctor preparation, never diagnosis or prescription (ADR-002).** This file is the single source of truth for disclaimer text, so wording stays consistent everywhere.

## The master disclaimer (app-wide)

> **This app provides health information and doctor-preparation support. It does not diagnose, prescribe, or replace a registered medical practitioner. For medical decisions, always consult a qualified doctor. In an emergency, call 112 (or 108 for ambulance).**

Shown on: the login/landing screen, and referenced from settings.

## AI Council disclaimer (every session)

> **The AI Council offers general guidance and questions to discuss with your doctor. It is not a doctor, cannot diagnose any condition, and cannot recommend or adjust any medicine. Its suggestions may be incomplete or wrong. Final medical decisions belong to a registered medical professional.**

Shown: at the start of every AI Council session and attached to stored session output. **Why every session:** a disclaimer seen once at signup is forgotten by the second use.

## Doctor summary disclaimer (printed on the document)

> **This summary was compiled by the patient's family using HealthAgent Hub India from self-recorded data. It may be incomplete. Please verify critical details (allergies, medicines, doses) with the patient.**

**Why:** doctors must know the summary is family-entered data, not verified clinical records — mislabeled provenance could itself cause harm.

## Emergency banner text

> **Some of what you described may need urgent medical attention. Please contact emergency services now: 112 (national emergency) · 108 (ambulance) · 104 (health helpline). This app cannot help in an emergency.**

Shown whenever `emergency.ts` detects a red-flag. The AI flow stops — see `emergency-handling.md`.

## Writing rules for all disclaimers

1. Plain language — a worried family member at 11 pm must understand it in one read.
2. Never buried in fine print, never behind a link, never dismissible before being visible.
3. Consistent wording from this file only — improvised variants drift and weaken.
4. English for the POC; translated versions become mandatory the moment the app supports other languages.

## What disclaimers do NOT excuse

A disclaimer is not a license to be unsafe. The hard rules (no diagnosis, no prescriptions, emergency gate before AI) are enforced in code and agent design — the disclaimer is the *last* layer, not the only one.
