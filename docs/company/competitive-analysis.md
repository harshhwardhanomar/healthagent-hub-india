Status: Draft
Last updated: 2026-07-07 (landscape facts need refresh before any strategic use — categories age slowly, specific apps age fast)

# Competitive Analysis

**Why this document:** knowing the landscape keeps us honest about what's genuinely different here — and stops us from accidentally rebuilding something that exists. During the family POC we don't *compete* with anyone; this analysis exists so decisions (especially "not us" calls in `non-goals.md`) are made with open eyes.

## The real competitor: the plastic bag

Our primary competition is not an app. It's **paper prescriptions in a plastic bag, lab reports as WhatsApp images, and memory**. It has 100% market share in most Indian households, costs nothing, needs no onboarding — and fails exactly when it matters: in front of the doctor. Every product decision should be tested against "is this genuinely better than the bag, for a 60-year-old, on the day of a doctor visit?"

## Category map (who does what, and why we're not them)

| Category | Examples (verify currency before citing) | What they do well | Why we're different |
|---|---|---|---|
| Telemedicine + booking platforms | Practo, Apollo 24/7, Tata Health | Appointments, consultations, pharmacy | They own the *transaction*; nobody owns the family's longitudinal story. We prepare the visit, they book it — complementary, not competitive |
| PHR / govt health lockers | ABDM ecosystem apps (ABHA-linked lockers) | Official records, interoperability rails | Document-centric, individual-centric, adoption still uneven. We are *family*-centric and *structured-data*-centric (timeline, not PDF pile). ABDM is a future rail, not a rival (parked) |
| Symptom checkers | Ada, WebMD-class tools | Instant "what might this be" | They do exactly what we refuse to do (ADR-002). Their existence proves demand — and the anxiety spiral they create is what our council is designed *not* to do |
| Chronic-condition apps | Diabetes/BP trackers | Deep single-condition tracking | Vertical silos; a family has many conditions across many members. We're horizontal by design |
| Global AI health assistants | ChatGPT-style general use | Availability, fluency | No structured personal data, no India grounding, no guardrails, no doctor summary. Families already use them — our job is being the *safe, grounded* alternative for our family |

## What is actually different here (the honest list)

1. **Family-first:** one caregiver managing many members is the real Indian unit of health — almost everything else is individual-first.
2. **Timeline + doctor summary as the core**, not chat: value exists with AI switched off (ADR-006). Most AI health products are chat-first, value-maybe-later.
3. **Safety architecture as identity:** deterministic emergency gate, consent gates, capped council, fail-closed guard — not disclaimers bolted onto a chatbot.
4. **India-only depth:** 112/108/104, Hinglish red-flags, DPDP-shaped privacy, Mumbai residency, bilingual doctor summary.

## What we should honestly envy (and steal the lesson from)

Telemedicine apps' onboarding polish (minutes to first value) · chronic apps' logging streak mechanics (adapted without guilt-tripping — tone guide applies) · ABDM's interoperability ambition (someday, as a rail).

## Standing rule

This document informs; it doesn't drive. We are building for one family until the POC proves itself — the bag is the benchmark, not the funded apps. Refresh the specifics (via web research) before this document is used for any real strategic or investor conversation.
