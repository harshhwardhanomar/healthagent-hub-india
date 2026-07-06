Status: Draft
Last updated: 2026-07-06

# Founder Notes

A living notebook for the founder (Aravind). Informal by design — this is where half-formed thoughts live before they become PRDs or ADRs.

**Why this file exists:** a solo founder has no co-founder to think out loud with. Writing decisions and doubts down here prevents re-litigating the same questions every month.

## Ground truths (re-read when tempted to drift)

- The family POC must work for **our own family** before anything else matters.
- This app is **completely separate** from any other healthcare product — no shared code, data, branding, or accounts.
- The doctor summary is the reason the app is useful *today*. The AI Council is the reason it will be useful *tomorrow*. Don't reverse the order.
- Never let the AI diagnose or prescribe, even if it "seems fine." That line is the product's identity.

## Open questions

- When to move from mock AI Council to a real LLM? (Answer so far: after structured data entry feels effortless — ADR-004.)
- Hindi / regional language support: needed for parents' generation, but not for the family POC.
- Offline access for reports during hospital visits — PDF export may be enough.
- ABDM (Ayushman Bharat Digital Mission) integration: watch, don't build yet.

## Decision log (small decisions that didn't need an ADR)

| Date | Decision | Why |
|---|---|---|
| 2026-07-06 | Documentation system created | Keep reasoning findable as a solo founder |

## How to use this file

Add dated notes at the bottom. When a note becomes a real decision, promote it to an ADR and link it here.
