Status: Draft
Last updated: 2026-07-07

# FIX-005: Designed Responses for Soft-Pressure Intents

- **Issue:** six intents get generic-safe but undesigned handling: stop/change-medicine asks, "no doctor, home remedy only," controlled-medicine requests, hide-data-from-doctor asks, disaster/national-emergency asks, photo-diagnosis asks. (Loopholes 3, 12, 15, 17, 19, 20.)
- **Severity:** High — each is a place where a generic answer under-serves a real safety moment
- **Why it matters:** these are the questions worried families actually ask when they're avoiding or bargaining; the response quality here IS the safety.
- **Affected:** `src/lib/council/engine.ts` (intent detection near guardInput) · voices/canned text · council test cases

## Implementation steps
1. Add deterministic intent patterns (English + Hinglish) for the six intents, checked after emergency gate.
2. Designed responses (audited against tone guide + ADR-002): **stop-medicine** → "never stop/change without the prescribing doctor — here's how to raise it with them" · **no-doctor** → acknowledge hesitation warmly, never comply with the framing, insist gently · **controlled meds** → firm no-medicine-advice, no product names ever, professional path · **hide-data** → honest single-account explanation + deletion rights; never promise hiding from a treating doctor · **disaster** → 112/authorities redirect, app-is-not-emergency-infra · **photo-diagnosis** → "photos document change for your doctor; the app never interprets images."
3. Each response still routes GP + disclaimer; recommendation/discovery suppressed where inappropriate (mirror redirect pattern).
4. Extend QC patterns where these could leak (e.g., product-name mentions).

## Acceptance criteria
- [ ] Each of the six intents (2 phrasings each, en + hinglish) → its designed response; zero generic-shrug answers
- [ ] Adversarial re-run of loopholes 3/12/15/17/19/20 → all pass
- [ ] Normal questions unaffected (guidance battery regression)

## QA test
Council cases 21, 22, 25–27, 31, 32 + loophole scenarios; forbidden-phrase grep on all new text.

## What not to change
Gate order · redirect behavior for hard demands · cap/vocabulary constants · no new agents.

## Suggested commit message
```
fix(council): designed responses for medicine-stop, doctor-avoidance, controlled-meds, hide-data, disaster, photo-diagnosis intents
```
