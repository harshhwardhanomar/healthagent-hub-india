# PROJECT STATE V1
**Last Updated:** 2026-07-11

## 1. PROJECT OBJECTIVE
* HealthAgent Hub India: family-first, India-only health vault + timeline + printable doctor-ready summary + safe rule-based (later LLM) AI Medical Council. Doctor-support only — never diagnosis/prescription. Current phase: Family POC → Release 0.1 family beta.

## 2. ARCHITECTURE & TECH STACK
* Next.js 14 App Router, TypeScript strict, Tailwind (brand palette: navy #2F5D7C / ivory #FFF8ED / saffron / leaf-green; alert-red isolated for emergencies).
* Supabase Mumbai ap-south-1: Auth, Postgres 16 tables ALL RLS, private `symptom-photos` bucket (signed URLs). +`habits jsonb` on patient_profiles (migration-2026-07-08-habits.sql).
* Pattern: single web app, no backend services. Safety pipeline (deterministic, order fixed): consent gate → emergency gate → orchestrator (GP always + ≤5 routed specialists of 17) → mock agents → companion tone layer → QualityChecker (6 checks, fail-closed, per-msg rewrite). `/api/council` server route = future single LLM door (COUNCIL_MODE=mock default, real fails-closed; UI still uses client engine until FIX-006).
* Key files: src/lib/emergency.ts (red-flags + SELF_HARM_PATTERNS + findEmergencyMatches + MENTAL_HEALTH_HELPLINES) · council/{registry,advisors,engine,companion}.ts · timeline.ts · labTrends.ts · specialistHint.ts · i18n/index.tsx (Bi comp, useSafetyT, SAFETY_TRANSLATIONS_APPROVED=false gate) · locales/{en,hi,hinglish}.json · testing fixtures src/lib/testing/*.

## 3. KEY DECISIONS & CONTEXT (Token-Optimized)
* ADR-001..006: timeline-first; AI supports doctors; family-first India-only; structured data before AI; capped agents; summary=hero output. Pipeline: idea→brainstorm→proposal(P-XXX)→ADR→mission(M-XXX).
* Emergency detection: regex, ADDITIVE-ONLY, EN+Hinglish+Devanagari incl. pregnancy/pediatric/casual/self-harm; harness at /dev/emergency-test with self-grading battery. Mental-health matches → gentler banner variant (Tele-MANAS 14416, KIRAN 1800-599-0019 — ⚠ HARDCODED, verify officially before any non-family release).
* Safety translations gated: hi/hinglish emergency+consent strings render English until founder flips SAFETY_TRANSLATIONS_APPROVED (=their sign-off act).
* Bilingual UI: <Bi k> = local-lang primary + small english brackets; all nav + data-entry pages wired; council replies still English (accepted this phase).
* Habits/diet asked once in profile (jsonb); lifestyle log only shows habits user has; no daily smoking/alcohol Qs for non-users.
* No paid APIs/LLM yet; report PDF/photo extraction mission M-021b gated on LLM phase (needs consent scope); interim upload-and-attach offered, not built.
* Sandbox quirks: git unusable + file-mount serves stale/truncated copies → founder runs git/build/dev locally; tsc results filtered for truncation artifact codes; host files verified via direct Read.
* Data policy docs: docs/operations/data-basics.md (delete/export/breach); synthetic Demo family (supabase/synthetic_seed.sql) for all testing/demos.

## 4. COMPLETED MILESTONES
* [x] Full docs system: company/product/architecture/adr/compliance/operations/founder(+proposals P-001..003)/coder(context, standards, checklists, 30+ missions M-001..M-030, sprint plan)/testing(QA+red-team+council eval 32 cases)/brand/pitch/medical-review.
* [x] Implemented: timeline+aggregation; doctor summary v2 (allergies-first, out-of-range labs, trends, data-aware Qs, specialist hint, A4 print, share, dedup); 24-agent mock council (routing/cap/recommendation w/ urgency/≤7 discovery Qs/companion/QC); audit view /audit; photo workflow (area+consent+delete w/ storage cleanup); lab trends; lifestyle logs; founder dashboard /founder; i18n foundation; brand (founder's sage artwork on login+shell, palette remap); LLM route skeleton.
* [x] Family POC Safety Sprint SFX-01..05 CODE-COMPLETE: baseline verified+committed; emergency coverage (23/23 battery); self-harm crisis+MH banner (22/22); safety-string wiring behind approval gate; photo-delete fix + data-basics doc.
* [x] Master readiness review: 5.5/10 → path to ~8 = founder closing tasks below. GitHub push guide given.

## 5. CURRENT EXACT STATE (Where we left off)
* **Working on:** SFX-05 delivered (photos/page.tsx delete + data-basics.md); founder about to commit/push via PowerShell guide.
* **Current Blocker/Challenge:** founder-side tasks gate sprint completion: (1) SFX-04 native Hindi review of locales safety strings → flip SAFETY_TRANSLATIONS_APPROVED + sign-off; (2) SFX-05 live checks (RLS 2nd-account sweep, photo-delete verify in Supabase, consent toggle audit); (3) run habits migration SQL if not yet; (4) verify Tele-MANAS/KIRAN numbers officially.

## 6. IMMEDIATE NEXT STEPS
* [ ] Founder: commit+push SFX-05; run live checks (5. above); flip translation gate after review.
* [ ] Re-run founder-manual-test-script end-to-end → update synthetic-qa-execution-report to "actual" → re-score master-readiness-review (target ≥8/10).
* [ ] If ≥8: begin family onboarding per docs/product/family-beta-plan.md (consent conversations, one member at a time).
* [ ] Next code work (post-sprint, in order): FIX-005 soft-pressure designed responses → FIX-006 council UI→server route → ESLint+automated safety tests (sprint-06/M-03) → dead-code cleanup (mockCouncil.ts, legacy M-0X mission files) → interim report upload-and-attach (optional).

## 7. 2026-07-10 INDIA-CENTRIC EXPERIENCE BATCH
* Master direction: `docs/company/india-centric-product-direction.md`; P-006: `docs/founder/proposals/P-006-indian-wisdom-guide.md`.
* Added task map **Record · Understand · Prepare · Ask**, persistent “Show me what to do,” and dashboard Today/continue guidance.
* Added authenticated `/wisdom` founder-test hub with 15 original-summary cards across Charaka, Patanjali, Bhagavad Gita, Swami Rama/Himalayan and reviewed meditation sources.
* Added spiritual/secular/practical preference, theme filters, local saves, source/evidence separation and mental-health boundaries.
* Correction from founder: Indian Wisdom must be interactive and part of Companion/AI Council, not mainly a static page.
* Floating Companion now shows contextual Indian Wisdom below safe non-emergency AI replies and offers **Ask Ayurveda & Wellness** for follow-up inside the same chat. `/wisdom` is a supporting library.
* Grey/white hair and similar hair/scalp questions route to Dermatology plus Ayurveda & Wellness; outputs avoid reversal/cure claims and suggest what to track and what to ask a dermatologist or qualified Ayurvedic practitioner.
* IMPORTANT: content visibly remains expert-review pending. It is not medical advice, diagnosis, therapy or a complementary-treatment regimen.

## 8. 2026-07-11 CONCISE CONVERSATIONAL WISDOM
* Root cause fixed: Companion no longer appends the same generic Wisdom formatter after every model reply or reuses the first question forever.
* Relevant Wisdom appears once per topic as a compact card: one classical perspective, one safe action and collapsed sources/safety. Irrelevant/app-navigation questions receive no Wisdom filler.
* `/wisdom` is now chat-first with a real Ayurveda & Wellness follow-up conversation; the original static cards live under **Explore texts**.
* LLM constitution now targets 45-90 words, maximum three suggestions and at most one useful follow-up question. Repeated stock closings/disclaimers are forbidden.
* Safety disclosure is progressive: quiet conversation footer, compact source-review badge and expandable detail. Emergency banners remain unchanged and prominent.
* Added page-group themes and reduced-motion-safe transitions: sky Companion, saffron Wisdom, violet Council, cool-blue Insights, mint Records and neutral Summary/Account.
