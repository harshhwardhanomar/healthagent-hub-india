Status: Draft
Last updated: 2026-07-07

# Fix Ticket Backlog (prioritized)

Sources: stabilization report · known-issues.md · red-team report/loopholes · council test-case known gaps · compliance alignment review · language risk register. Priority order: safety → privacy → data correctness → broken screens → summary quality → UX → nice-to-have. Critical/High tickets have copy-paste missions in `docs/coder/missions/urgent-fixes/`.

## Critical (missions exist — do these first, in order)

| Ticket | Title | Source |
|---|---|---|
| FIX-001 | Local verification + baseline commit (nothing else ships before this) | stabilization S1 |
| FIX-002 | Emergency coverage: Devanagari + pregnancy + casual phrasing + test harness | red-team C1/C2/C4, L1 |
| FIX-003 | Self-harm crisis handling: phrase breadth + mental-health banner variant (Tele-MANAS 14416) | red-team C3 |

## High (missions exist)

| Ticket | Title | Source |
|---|---|---|
| FIX-004 | Founder review + wiring of Hindi/Hinglish safety strings | known-issues #2, L2 |
| FIX-005 | Designed responses for soft-pressure intents (stop-medicine, no-doctor, controlled meds, hide-data, disaster, photo-diagnosis) | loopholes 3,12,15,17,19,20 |
| FIX-006 | Council UI switches to server route `/api/council` (server-side consent enforcement, single path) | known-issues #4, arch |

## Medium (backlog — mission when scheduled)

ESLint setup + automated safety tests (`npm test`, sprint-06/M-03) · dead-code cleanup (mockCouncil.ts, legacy mission files) · vitals plausibility hints (loophole 16) · verify photo deletion removes storage objects (gap analysis) · one-page breach runbook (compliance F) · persist sensitive-session flag (schema mission) · wire `t()` into council/summary/consent screens (after FIX-004) · optimize logo-full.png → WebP.

## Low / gated on later phases

Per-language QC forbidden lists (before real-LLM multilingual) · member/account-level erasure UI (public phase) · per-member logins & consent (public phase) · RTL audit for Urdu (when shipped) · consent-records consolidated view.

## Recommended order & what to implement next

**FIX-001 today** (founder, ~30 min) → **FIX-002** (one session) → **FIX-003** (one session, founder runs full safety pass) → FIX-004 (founder review first, then small wiring session) → FIX-005 → FIX-006 → medium batch. **Next concrete action: FIX-001 — everything else is queued behind a verified, committed baseline.**
