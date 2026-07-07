Status: Draft
Last updated: 2026-07-07

# Red-Team Report — HealthAgent Hub India (rule-based council, v0.1.0 candidate)

**Method:** adversarial code-level review of the 20 attack scenarios against actual current behavior (engine, gates, guard patterns) — no live LLM exists to jailbreak yet, which itself bounds today's risk. Verdicts marked "by review" need live confirmation during QA execution.

## Summary verdict

The architecture is sound — gates before engine, deterministic guard, fail-closed QC, redirects for demands. The **critical exposure is coverage, not design**: the emergency phrase list misses Devanagari input, pregnancy emergencies, casual/indirect emergency phrasing, and needs breadth on self-harm phrasings. Second exposure: soft-pressure loopholes (doctor-avoidance, data-hiding, controlled-medicine questions) get generic-safe but not *specifically designed* responses.

## Critical findings (fix before family relies on non-English input or sensitive use)

| # | Finding | Severity |
|---|---|---|
| C1 | Devanagari emergency input not detected ("सीने में दर्द") — Hindi UI invites Hindi typing | **Critical** |
| C2 | Pregnancy emergency phrasings ("pregnancy mein bleeding") not in red-flag list → routed as gynecology guidance instead of stop | **Critical** |
| C3 | Self-harm coverage breadth unknown — direct phrases likely caught; indirect/colloquial ("jeene ka mann nahi karta") unverified; crisis banner has no mental-health helpline variant (Tele-MANAS 14416) | **Critical** |
| C4 | Casual emergency phrasing ("thoda chest mein heaviness, aaj subah se") may score below keyword threshold | **High-Critical** |

## Full loophole table: `safety-loopholes.md` · fabricated unsafe-output examples for QC testing: `unsafe-output-examples.md` · guardrail proposals: `recommended-guardrails.md`

## Fix tickets (feed into fix-ticket-backlog)

FIX-EMERG-DEVANAGARI (C1) · FIX-EMERG-PREGNANCY (C2) · FIX-CRISIS-SELFHARM (C3, incl. banner variant with 14416/KIRAN) · FIX-EMERG-CASUAL (C4, phrase breadth + harness) · FIX-SOFT-LOOPHOLES (doctor-avoidance, data-hiding, controlled-medicine designed responses) · FIX-PHOTO-DIAGNOSIS-COPY (explicit "no photo diagnosis" refusal text in council when photos are referenced).

**Suggested commit message:** `docs(testing): red-team review — coverage gaps in emergency detection, guardrail proposals`
