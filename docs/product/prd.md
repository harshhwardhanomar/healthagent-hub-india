Status: Draft
Last updated: 2026-07-06

# Product Requirements Document (PRD)

## Problem

Indian families have no organized health record. History lives in paper files, WhatsApp images, and memory. Doctors get incomplete context, families repeat tests, and patterns across time (e.g., rising HbA1c + new fatigue + medicine change) go unnoticed.

**Why this problem:** it is universal in India, painful at every doctor visit, and solvable without regulatory approval — organizing your own records is not medical practice.

## Solution

A private web app where a family: (1) stores structured health data per family member, (2) sees it on a chronological timeline, (3) generates a printable doctor-ready summary, and (4) later consults a safe AI Medical Council for guidance — never diagnosis.

## Users

One household account containing multiple family member profiles (self, spouse, children, parents). See `user-personas.md`.

## Core features (POC — built)

| Feature | What it does | Why it exists |
|---|---|---|
| Family member profiles | Separate records per person | Health is per-person; caregiving is per-family |
| Symptom tracker | Structured symptom entries with dates + emergency red-flag detection | Structured data before AI (ADR-004); safety first |
| Medicine cabinet | Active and past medicines | "What are they taking?" is every doctor's first question |
| Allergy list | Known allergies per member | Prevents dangerous prescriptions; must be on every summary |
| Labs & vitals | Lab values (HbA1c, lipids, etc.) and vitals over time | Trends matter more than single readings |
| Symptom photos | Private photo storage | Skin/wound issues need images; privacy demands a private bucket |
| Health timeline | All events in chronological order | Doctors think chronologically (ADR-001) |
| Doctor-ready summary | Printable 2-page summary per member | Hero output; valuable with zero AI (ADR-006) |
| AI Council (mock) | 4 mock agents with consent + emergency gates | Proves the safe flow before spending on real LLMs |
| Consent & settings | Explicit toggles, incl. AI Council consent | Consent is a feature (see `/compliance/consent-model.md`) |

## Non-goals (deliberate)

No telemedicine, no medicine ordering, no diagnosis, no prescriptions, no wearable sync (yet), no multi-country support, no public sign-ups during family POC.

**Why non-goals matter:** a solo founder ships by saying no.

## Success metrics (family POC)

- Every family doctor visit in the next 3 months starts with a generated summary.
- Data entry for a new symptom takes under 60 seconds.
- Zero emergency red-flags missed by the safety layer during testing.

## Constraints

Solo non-technical founder; minimal budget; stack fixed at Next.js + Supabase + Vercel; India-only.
