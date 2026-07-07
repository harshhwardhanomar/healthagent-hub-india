Status: Draft
Last updated: 2026-07-07

# M-024: Sarvam / Bhashini Integration Plan (Planning Only — No Integration)

## Goal

A written evaluation and integration plan for India-focused language AI services (Sarvam AI, Bhashini, and alternatives) — architecture, costs, privacy analysis, and go/no-go criteria — **without integrating anything or calling any paid API**.

## Why

The multilingual layer will eventually want real machine translation, better detection, and possibly speech-to-text for elders (parked "voice entry" idea) — India-focused providers handle Indian languages and code-mixing far better than global generic APIs. But integrating a third-party service that would touch health text is a **privacy decision first and a technical decision second** (DPDP, consent scopes, data residency). This mission does the thinking while it's free, so the future integration mission inherits decisions instead of making them under pressure.

## Files likely touched

- NEW: `docs/architecture/language-services-plan.md` (the deliverable — a document, not code)
- Possibly a stub interface file (e.g., `src/lib/i18n/translate.ts` with `translateText()` placeholder throwing "not implemented") IF trivially useful — otherwise zero code
- NOT: any API client, any key, any network call, any dependency

## Step-by-step implementation plan

1. Research (public docs only, no signups requiring payment): **Sarvam AI** (Indian LLM/speech company — translation, STT, TTS for Indian languages), **Bhashini** (Government of India's national language technology platform / ULCA APIs), and 1–2 alternatives (e.g., AI4Bharat's open models — self-hostable, no data leaves us; generic clouds as baseline).
2. For each, document: languages covered (need: Hindi now; Tamil/Telugu/Bengali next) · code-mixing/Hinglish handling · pricing model · **data handling: retention, training-use policy, residency (India?)** · API auth model · offline/self-host options.
3. Privacy analysis against our rules: translating a *symptom description* sends health data to a third party → requires its own consent scope (`/docs/compliance/consent-model.md` test: "does this move data anywhere new?" — yes), minimum-necessary payloads, and a DPDP lens (`/docs/compliance/india-privacy-notes.md`). UI-string translation (no user data) carries none of this weight — separate the two use-cases explicitly.
4. Architecture sketch: all language services behind our own server-side interface (mirroring M-016's single-door pattern): `translateText()`, `detectLanguage()` (upgrading M-023), future `speechToText()` — providers swappable, callers ignorant.
5. Define go/no-go criteria for the future integration mission: provider must offer no-training-on-inputs terms, defined retention, India residency (or self-host), per-call cost that survives family-scale math, and the consent scope must exist first.
6. Recommendation section: which provider, for which use-case, in which order — and what stays placeholder until then.

## Acceptance criteria

- [ ] `language-services-plan.md` exists covering Sarvam, Bhashini, and ≥ 1 alternative with the full comparison table.
- [ ] Privacy section explicitly separates UI-string translation from user-health-text translation, with the consent-scope requirement stated.
- [ ] Go/no-go criteria written and specific enough to be testable.
- [ ] Zero code changes touching network, keys, or dependencies (diff inspection).
- [ ] Plan cross-linked from `docs/founder/parking-lot.md` (voice entry row) and this sprint's context.

## QA checklist

- [ ] Claims about providers carry source links and an "as of (date)" stamp (pricing/policies drift).
- [ ] No API keys created or stored anywhere during research.
- [ ] Document readable by the non-technical founder — the decision is theirs.

## Safety/privacy notes

The core finding this plan must not soften: **health text leaving our Supabase boundary to any translation provider is a new data flow** requiring consent, contract review, and probably the DPDP maturity we deferred to "pre-public." If that makes real translation a v2 feature — good, the plan should say so plainly.

## What NOT to change

- No integration, no trials with real keys, no paid signups
- M-023's detection interface (the plan proposes its upgrade path, doesn't implement it)
- Gates, schema, dependencies

## Suggested commit message

```
docs(i18n): Sarvam/Bhashini evaluation and integration plan — planning only
```

---
*Completion note (fill on done): date · outcome · recommended provider/order*
