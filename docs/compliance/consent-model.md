Status: Draft
Last updated: 2026-07-06

# Consent Model

**Why this document:** consent is how the app earns the right to touch health data. In this product, consent is a **feature enforced in the flow**, not a paragraph in settings. This file defines how it works and why.

## Principles

1. **Per-feature, not blanket.** One "I agree to everything" checkbox teaches nothing and protects no one. Each sensitive capability has its own toggle in the `consents` table.
2. **Checked at the moment of use.** The AI Council checks the `ai_council` consent *inside the flow* — no consent, the flow stops before anything else happens. A consent nobody enforces is decoration.
3. **Revocable.** Toggling consent off stops the feature immediately. Consent is a switch, not a signature.
4. **Recorded.** Consent changes and key actions land in `audit_logs`, so "when was this agreed?" always has an answer.

## Current consent scopes

| Scope | Gates | Why separate |
|---|---|---|
| `ai_council` | Any AI Council session | Sending health context to AI (eventually an external LLM) is the most sensitive operation in the app; it must be explicitly opted into |
| Photo storage (implicit in upload action) | Storing symptom photos | Uploading is itself a deliberate act; photos stay in private storage regardless |

Future scopes as features arrive: report analysis by AI, lifestyle analysis, summary share-links. **Rule:** any new feature that sends data beyond the family's own screens gets its own consent scope *before* it ships.

## Who consents for whom (family model)

During the POC the account holder (the Family Health Manager persona) manages consent for the household, which matches how Indian families actually manage healthcare — and matches the guardian-consent model for children. **Known limitation:** adult family members haven't individually consented in-app. Acceptable within one trusting family; must be redesigned (per-member logins and consent) before any outside user.

## What consent must look like when shown

Plain language, specific ("Allow the AI Council to read Amma's health record to answer your questions"), no pre-ticked boxes, no dark patterns. If a consent screen needs a lawyer to understand, it has failed (and likely fails DPDP's "informed" test too — see `india-privacy-notes.md`).

## The test for any new feature

> "Does this move data anywhere new, or use it for anything new?"

If yes → new consent scope + entry in this document + enforcement in the flow. If that feels like friction, good — that friction is the product working.
