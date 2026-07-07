Status: Draft
Last updated: 2026-07-07

# Language Risk Register

| # | Risk | Language(s) | Severity | Mitigation | Status |
|---|---|---|---|---|---|
| L1 | Devanagari emergency input not detected ("सीने में दर्द" misses the red-flag gate) | hi | **Critical** | Extend `emergency.ts` with Devanagari phrase battery + harness verification (FIX ticket) — BEFORE promoting Hindi UI to family | Open |
| L2 | Unreviewed Hindi/Hinglish safety strings shipped in locales | hi, hinglish | **High** | Founder native review + sign-off; until then family uses English UI | Open |
| L3 | Translation softens urgency (e.g., "needs review soon" → casual "dikha lena") | all | High | Back-translation check + urgency-word checklist per string | Standing control |
| L4 | Translation introduces diagnosis phrasing ("aapko X hai") | all | High | Per-language forbidden lists; scan after every translation change | Standing control |
| L5 | Hinglish spelling variance defeats keyword detection (sine/seene/chest; sans/saans) | hinglish | Medium-High | Phrase list carries common variants + misspellings; harness battery grows with real family phrasing | Partially mitigated |
| L6 | Code-mixed sentences split across scripts confuse detection | hi+hinglish | Medium | Scanner checks raw text against ALL language lists unconditionally (never gate detection on detected language) | Mitigated by design — verify in tests |
| L7 | Urdu (RTL script) breaks layout assumptions | ur | Medium (future) | RTL audit before Urdu ships; placeholder only now | Deferred |
| L8 | Regional scripts (ta/te/kn/ml/bn/gu/pa) render badly on old Android system fonts | placeholders | Medium (future) | Device testing per language at ship time | Deferred |
| L9 | Council answers in English to Hindi questions feels broken to elders | hi | Medium | Set expectation in UI copy this phase; real multilingual answers arrive with LLM phase + reviewed guard lists | Open |
| L10 | Per-language guard/forbidden lists don't exist for real-LLM phase | all | High (future gate) | Blocker item in the real-LLM connection checklist — no multilingual model output without them | Tracked |
| L11 | Family members with different language settings share one device confusingly | all | Low | Per-device persistence documented in onboarding | Accepted |
