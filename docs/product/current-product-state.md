Status: Draft
Last updated: 2026-07-07

# Current Product State — v0.1.0 candidate (post mission batch)

## 1. Implemented features

Structured vault (symptoms with emergency scan, medicines, allergies, labs+values, vitals, photos with area/consent workflow, lifestyle logs) · derived health timeline with filters · doctor summary v2 (allergies-first, out-of-range labs, trends, data-aware questions, specialist suggestion, A4 print) · 24-agent mock council (orchestrated routing, hard cap 5, specialist recommendation with urgency, ≤7 discovery questions, companion tone layer, six-check quality gate) · council audit view · founder dashboard · i18n foundation (en/hi/hinglish, nav wired) · secure server-side LLM route skeleton (mock-only, fail-closed) · consent + emergency gates throughout · audit logging.

## 2. Screens

Login · Members · Dashboard · Profile · **Timeline** · Symptoms · Medicines · Allergies · Labs & Vitals (with trends) · Photos · **Lifestyle** · Council · Summary · Settings/Consent · **Audit** · **Founder** (bold = new this batch). Plus `/api/council` (no UI).

## 3. Current user journey

Log in → pick member → log data (fast forms, emergency scan on symptoms) → see it on the timeline → ask the mock council (gated by consent + emergency; get agents, recommendation, questions, companion framing) → generate/print doctor summary → hand to a real doctor. Founder reviews sessions in audit view.

## 4. AI/council capabilities (all rule-based today)

Domain routing across 17 specialist voices (GP always, max 5 selected, never all) · fixed-vocabulary specialist recommendation with routine/soon/urgent · context-aware discovery questions with red-flag priority · empathy layer with forbidden-vocabulary enforcement · deterministic input guard (emergency, diagnosis/prescription demands) + output quality checker (six checks, per-message rewrite).

## 5. Mock vs real

**Everything AI-shaped is mock/rule-based.** No LLM is connected; no key exists. `COUNCIL_MODE=real` fails closed to mock. The council UI runs the engine client-side; the server route exists in parallel awaiting M-017.

## 6. Production-ready (for FAMILY use, after local verification + QA run)

Vault entry flows, timeline, doctor summary + print, emergency detection (English/basic Hinglish), consent gating, photo privacy flow, lifestyle logs, audit view.

## 7. Demo-ready only

Council content quality (canned text is safe but shallow — fine to show, don't oversell) · specialist recommendation (keyword-grade routing) · lab trend indicators (simple math) · Hindi/Hinglish UI (unreviewed safety strings) · founder dashboard (static version/sprint values).

## 8. Unsafe to show real users (beyond the family) yet

Everything — by design (ADR-003: family POC). Specifically: single household login, no per-member consent, no privacy policy/DPDP formalities, unreviewed translations, no automated safety tests, mock council could be mistaken for medical AI without the family context.

## 9. Needs founder approval

Hindi/Hinglish safety strings (emergency banner, consent text) — native review before family use · P-001/P-002/P-003 formal acceptance (implemented in mock ahead of decision — ratify or amend) · ESLint setup choice · deletion of dead `mockCouncil.ts` · brand direction (separate proposal).

## 10. Recommended next 5 engineering tasks

1. **Local verification + first commit** — `npx tsc --noEmit`, `npm run dev`, walk the smoke path, commit the batch (blocks everything).
2. **Execute `manual-qa-run.md`** end-to-end; file failures as fix missions; fix before anything new.
3. **Founder review of hi/hinglish safety strings** + wire `t()` into EmergencyBanner and consent screens once approved.
4. **Emergency coverage expansion** (sprint-02/M-01): harness page + Hinglish/Devanagari battery — the highest-value safety work remaining.
5. **Cleanup commit:** remove `mockCouncil.ts`, delete superseded legacy mission files, set up ESLint.
