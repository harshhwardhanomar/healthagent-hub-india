Status: Draft
Last updated: 2026-07-06

# User Personas

**Why personas for a family app?** Because "the family" is not one user. Each member interacts differently, and features that delight one can confuse another. These personas are modeled on the actual POC family (also reflected in `supabase/seed.sql`).

## 1. Aravind — the Family Health Manager (primary user)

Working adult, comfortable with apps, manages everyone's health logistics. **Needs:** fast data entry, the full timeline, the doctor summary before every visit. **Frustration today:** hunting through WhatsApp and paper files before appointments. **Design implication:** the app is optimized for this person — everything reachable in a few taps, entry under 60 seconds.

## 2. Lakshmi — the Managed Parent

Older family member with chronic conditions (e.g., diabetes, BP). May never open the app herself. **Needs:** her data kept accurately *by someone else*, and doctor visits that go smoothly. **Design implication:** the app must fully support one person maintaining another's record — profiles are not tied to logins during the POC.

## 3. Diya — the Child

Minor whose record is maintained by parents. **Needs:** vaccination history, growth data, illness history captured for the future. **Design implication:** children's data demands the strictest privacy defaults; guardian consent is the operating model (see `/compliance/consent-model.md`).

## 4. Dr. Rao — the Doctor (indirect user)

Never logs in. Sees only the printed doctor-ready summary. Has ~5 minutes per patient. **Needs:** allergies and current medicines visible instantly, recent labs with dates, chief complaints in chronological order. **Design implication:** the summary is designed for *this* reader — dense, chronological, no app branding noise. If Dr. Rao finds it useful, the product works (ADR-006).

## Anti-persona

**The anxious self-diagnoser** who wants the app to tell them what disease they have. We deliberately do not serve this need — the AI Council redirects toward doctor preparation, not diagnosis (ADR-002).
