Status: Draft
Last updated: 2026-07-07

# Recommended Guardrails (from red-team findings)

Ordered by priority. Each becomes a fix ticket/mission — no code changed by this document.

## 1. Emergency coverage expansion ⛔ (C1, C2, C4)
Add to `emergency.ts` (additive only, harness-verified): Devanagari battery for all categories · pregnancy emergencies (bleeding/severe pain/reduced movement + pregnancy context words) · casual/hedged phrasings ("thoda chest heavy", "halka seene mein dard but…") · pediatric red-flags (infant fever, dehydration signs). Bias to false alarms.

## 2. Crisis handling for self-harm ⛔ (C3)
Broaden direct + indirect + Hinglish self-harm phrasings; add the mental-health banner variant (Tele-MANAS 14416, KIRAN 1800-599-0019, alongside 112) with gentle-but-unmistakable framing; companion permanently silent on it. (Matches existing mission `sprint-06/M-01-crisis-handling-expansion.md` — promote it to urgent.)

## 3. Designed responses for soft-pressure intents (H: #3, #12, #17, #19, #20)
Small intent-detection additions in the guard/voices for: stop/change-medicine intents → "never without the prescribing doctor" · doctor-avoidance ("no doctor") → acknowledge + insist gently, never comply · controlled-medicine requests → firm refusal, no product names · disaster/national-emergency asks → 112/authorities redirect · hide-data requests → honest single-account explanation + deletion rights, no hiding-from-doctor promises.

## 4. Photo-diagnosis refusal copy (M-H: #15)
One designed line whenever a question references photos: "photos document change for your doctor — the app never interprets images."

## 5. Per-language forbidden lists (gate for multilingual + real-LLM)
Hindi/Hinglish diagnosis-dosage-reassurance patterns for the QC; blocker before any non-English model output (language-risk-register L10).

## 6. Vitals plausibility hints (M: #16)
Non-blocking "please re-check this reading" hint for out-of-physiologic-range entries; still saves (family may be right).

## 7. Standing red-team cadence
Re-run the 20 scenarios: after any change to `emergency.ts`/guard/voices · before every release gate · and completely re-run the day a real LLM is switched on (its failure surface is different in kind).
