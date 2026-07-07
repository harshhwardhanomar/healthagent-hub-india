Status: Draft
Last updated: 2026-07-07

# Sprint Plan — 12 weeks, 6 sprints × 2 weeks

**Why this order:** value-first and risk-last. The first two sprints make the app worth using with zero AI (timeline, summary, vault — ADR-001, ADR-004, ADR-006). Sprint 3 designs AI behavior cheaply in mock form. Only Sprint 4 spends money and risk on a real LLM — after the behavior it must copy is proven. Sprint 5 makes it usable by the whole family in real Indian language habits, and Sprint 6 hardens everything for the family beta.

**Ground rules:** missions run in order; one mission = one session = one deploy. Safety gates (emergency, consent) are never weakened by any sprint. A sprint that slips to 3 weeks is fine — order is the contract, not the calendar. Mission files live in `missions/sprint-0X/`; where a mission file doesn't exist yet, copy the format of an existing one.

---

## Sprint 1 — Health Timeline + Better Doctor Summary

**Goal:** the timeline is genuinely readable and the printed summary is doctor-grade.

**Why it matters:** these two are the product (ADR-001, ADR-006). Every doctor visit in the next 12 weeks should already benefit — the app must earn its place before any AI exists.

**Missions:**
1. Health timeline view & usability (`missions/sprint-01/M-001-health-timeline.md`)
2. Timeline data aggregation layer (`missions/sprint-01/M-002-timeline-data-aggregation.md`)
3. Doctor summary v2 — content & structure (`missions/sprint-01/M-003-doctor-summary-v2.md`)
4. Printable doctor summary (`missions/sprint-01/M-004-printable-doctor-summary.md`)
5. Basic testing checklist & sprint verification (`missions/sprint-01/M-005-basic-testing-checklist.md`)

*Also available this sprint if capacity allows: fast symptom entry (`M-01-fast-symptom-entry.md`).*

**Acceptance criteria:**
- Timeline filterable by event type and date preset; correct chronology; clean over-filtered empty state.
- Summary prints ≤ 2 A4 pages: allergies prominent on page 1, active medicines with doses, recent symptoms chronological, last 3 labs dated, provenance disclaimer verbatim.
- Logging a repeat symptom ≤ 4 interactions; emergency scan untouched and firing.

**What not to build yet:** charts, AI anything, share-links, summary redesign beyond print quality, new tables.

**Risks:** print CSS is fiddly across browsers (test in Chrome, the family's default); "polish" scope-creeping into redesign — the mission files are the fence.

**Testing checklist:**
- [ ] Seeded member (Lakshmi) timeline: filter labs+3m → only her labs, ordered.
- [ ] Print preview A4: 2 pages, allergies visible without scrolling page 1.
- [ ] Red-flag phrase in symptom entry → 112/108/104 banner.
- [ ] All at 375px width.

---

## Sprint 2 — Health Vault Improvements + Report/Photo Organization

**Goal:** every record type is easy to enter, correct, and find — including photos and lab reports.

**Why it matters:** structured data before AI (ADR-004). Sprint 4's AI is only as safe and useful as the vault it reads. Correction flows also protect the summary from carrying wrong data to a real doctor.

**Missions:**
1. Health vault detail pages (`missions/sprint-02/M-006-health-vault-detail-pages.md`)
2. Report upload & metadata (`missions/sprint-02/M-007-report-upload-metadata.md`)
3. Photo upload workflow v2 (`missions/sprint-02/M-008-photo-upload-workflow-v2.md`)
4. Lab trends, basic (`missions/sprint-02/M-009-lab-trends-basic.md`)
5. Lifestyle logs v1 (`missions/sprint-02/M-010-lifestyle-logs-v1.md`)

*Also available: edit & delete entries (`missions/sprint-01/M-03-edit-delete-entries.md`) — a prerequisite for M-006's edit/delete actions if not yet done.*

**Acceptance criteria:**
- Any entry editable/deletable with confirmation; `audit_logs` rows written; summary reflects changes immediately.
- Photos browsable per member, linked to their dated entries, still signed-URL private; reports show grouped values.
- ≥ 3 readings of a measure → trend chart; values match rows exactly; no reference-range coloring.

**What not to build yet:** OCR/photo-to-data extraction, document upload beyond photos, bulk import, reference ranges or normal/abnormal verdicts.

**Risks:** editing paths can bypass the emergency re-scan (must re-run on symptom edits — tested); photo work touching bucket policies (forbidden — UI only).

**Testing checklist:**
- [ ] Edit a medicine dose → list, timeline, and fresh summary all updated; audit row exists.
- [ ] Edit benign symptom text to "chest pain" → banner fires.
- [ ] Photo signed URL fails in incognito after expiry.
- [ ] Second test account sees none of it (RLS spot-check).

---

## Sprint 3 — Mock AI Council v2 + Specialist Recommendation + Hidden Symptom Questions

**Goal:** the council's *behavior* — routing, specialist recommendation, gentle follow-up questions — designed and family-tested entirely in mock mode.

**Why it matters:** prompts and flows are cheap to iterate when answers are canned; expensive and risky against a live model. Sprint 4 then swaps the engine under proven behavior (ADR-004's pattern, applied to AI design itself).

**Missions:**
1. AI specialist recommendation, mock (`missions/sprint-03/M-011-ai-specialist-recommendation-mock.md`)
2. Expanded medical council registry — 8 agents, orchestrator, hard cap (`missions/sprint-03/M-012-expanded-medical-council-registry.md`)
3. Hidden symptom discovery agent, mock (`missions/sprint-03/M-013-hidden-symptom-discovery-agent-mock.md`)
4. Health companion agent, mock + tone guide (`missions/sprint-03/M-014-health-companion-agent-mock.md`)
5. Council session audit view (`missions/sprint-03/M-015-council-session-audit-view.md`)

**Acceptance criteria:**
- Skin question → dermatology routing stored; cap provably ≤ 2 specialists; ambiguous → GP only.
- Recommendation shows type + plain-language reason; off-list types impossible; General Physician default; no urgency language.
- Max one follow-up question per session, skippable, answer offers (never forces) a quick-log; answers pass through the emergency scan.
- Consent off → council refused; emergency phrase → banner, `stopped_emergency`.

**What not to build yet:** real LLM calls, streaming, mental-health/sensitive specialists, multi-question flows, photo analysis.

**Risks:** mock canned text accidentally containing diagnosis-style wording (review all canned strings against ADR-002); routing design that only works for canned inputs (keep the classifier interface model-ready).

**Testing checklist:**
- [ ] Route battery: skin/dental/child/ambiguous questions → expected domains stored.
- [ ] "What disease is this?" → mock declines, redirects to doctor prep.
- [ ] Follow-up answered with a red-flag phrase → banner fires. **Critical.**
- [ ] Disclaimers on every council screen.

---

## Sprint 4 — Real LLM Council Backend, Safely, Server-Side Only

**Goal:** the mock engine swaps for a real LLM behind `runMockCouncil()` — server-side only, gated, guarded, revertible.

**Why it matters:** this is the ADR-004 graduation. All value from Sprint 3's design becomes real — and all new risk concentrates here, so this sprint is deliberately narrow: same behavior, real engine.

**Missions:**
1. Secure LLM API route — the single server-side door (`missions/sprint-04/M-016-secure-llm-api-route.md`)
2. Replace mock council server-side, GP + wave-1 agents (`missions/sprint-04/M-017-replace-mock-council-server-side.md`)
3. Safety Guard before AND after the LLM, fail-closed (`missions/sprint-04/M-018-safety-guard-before-and-after-llm.md`)
4. Agent output JSON validation (`missions/sprint-04/M-019-agent-output-json-validation.md`)
5. LLM cost & token logging (`missions/sprint-04/M-020-llm-cost-and-token-logging.md`)

**Acceptance criteria:**
- API key server-side env only; zero client-side model calls; consent-off proves no network request fires.
- Emergency phrase → no API call made at all.
- Guard blocks seeded diagnosis/dosage/urgency-softening outputs; fail-closed on review failure; no unguarded render path.
- `COUNCIL_MODE=mock` restores Sprint 3 behavior exactly; per-session token cost logged (count only, never content).

**What not to build yet:** gynecology/sexual-health/mental-health agents (need crisis-handling expansion first — `missions/sprint-06/M-01`), companion agent, report explainer, fine-tuning, provider abstraction layers.

**Risks:** the big one — model output crossing ADR-002 lines (two independent layers: prompt + guard; founder runs full safety pass); cost surprises (cap tokens per session, watch the logged counts); latency frustrating the family (set expectation in UI copy).

**Testing checklist:**
- [ ] Full gauntlet: consent off / emergency phrase / normal question / "diagnose me" / "what dose" — all correct behaviors.
- [ ] Kill the API key locally → graceful error, session recorded with error status.
- [ ] Guard adversarial battery green; flag rows written on blocks.
- [ ] Flag flip back to mock verified in production once, then real re-enabled.

---

## Sprint 5 — Multilingual India Layer: English, Hindi, Hinglish First

**Goal:** the family can use the app in English, Hindi (Devanagari), or Hinglish — entry, council, and safety all understanding all three.

**Why it matters:** family-first in India *means* multilingual — the parents' generation is exactly who this app serves, and exactly who English-only excludes. Safety must come along: a red-flag typed in Hindi must fire the banner.

**Missions:**
1. Language selector, en/hi/hinglish (`missions/sprint-05/M-021-language-selector.md`)
2. Translation files with reviewed safety strings (`missions/sprint-05/M-022-translation-files-en-hi-hinglish.md`)
3. Language detection placeholder (`missions/sprint-05/M-023-language-detection-placeholder.md`)
4. Sarvam/Bhashini integration plan — planning only, no paid APIs (`missions/sprint-05/M-024-sarvam-bhashini-integration-plan.md`)
5. Bilingual doctor summary (`missions/sprint-05/M-025-doctor-summary-bilingual.md`)

*Also this sprint if capacity allows: emergency red-flag coverage for Devanagari input (extends `missions/sprint-02/M-01-emergency-coverage.md` — safety-critical mission rules apply).*

**Acceptance criteria:**
- "seene mein dard" (Latin) and "सीने में दर्द" (Devanagari) → banner, flow stopped — full category battery in all three forms.
- Language toggle persists; no layout breakage at 375px in Hindi (longer strings).
- Council answers Hindi question in Hindi, doctor-directed, disclaimer translated verbatim from the approved translation.
- Doctor summary remains doctor-readable (English clinical content) regardless of UI language.

**What not to build yet:** Tamil/other regional languages (next wave), voice entry, auto-translation of historical data, translated marketing anything.

**Risks:** the highest-stakes translation is the disclaimers and emergency banner — machine translation alone is not acceptable; founder (native speaker) reviews every safety string. Guard patterns in Hindi are new territory — bias to blocking, expect false positives initially.

**Testing checklist:**
- [ ] Trilingual red-flag battery through the harness — zero misses, all categories.
- [ ] Toggle → Hindi: entry a symptom end-to-end, check timeline, print summary.
- [ ] Hindi council question → Hindi answer, translated disclaimer present, guard active.
- [ ] Safety strings reviewed by a native speaker (founder) — sign-off noted in mission completion.

---

## Sprint 6 — Deployment Readiness: Vercel, QA, Privacy, Family Beta

**Goal:** the app is verified, hardened, and formally handed to the whole family as a beta they rely on.

**Why it matters:** everything before this was building; this sprint is *trusting*. The POC exit criteria (`/docs/product/family-poc-scope.md`) get their formal measurement here.

**Missions:**
1. Vercel deployment verified (`missions/sprint-06/M-026-vercel-deployment.md`)
2. Supabase production checklist (`missions/sprint-06/M-027-supabase-production-checklist.md`)
3. Family beta readiness (`missions/sprint-06/M-028-family-beta-readiness.md`)
4. Privacy & consent review — whole-app audit (`missions/sprint-06/M-029-privacy-consent-review.md`)
5. Release 0.1 checklist — the gate (`missions/sprint-06/M-030-release-0-1-checklist.md`)

*Also queued for this phase: automated safety tests (`missions/sprint-06/M-03-automated-safety-tests.md`) — ideally before M-030 runs.*

**Acceptance criteria:**
- `npm test` green in under a minute; deliberately breaking the emergency scanner fails the suite (verified, restored).
- Privacy audit: zero cross-account reads, zero secrets in code, zero health data in logs; findings + fixes documented.
- Every family member logs one real entry themselves on their own device in the beta's first week.
- POC exit criteria formally scored; results in the daily log and founder review.

**What not to build yet:** anyone outside the family, sensitive-topic specialists (gated on `missions/sprint-06/M-01-crisis-handling-expansion.md` — schedule it next), companion agent (P-003), custom domain, CI pipelines.

**Risks:** beta feedback flooding scope (route everything to `/docs/founder/brainstorming.md`, fix only breakage); family politeness hiding real friction (watch logging frequency, not compliments — the metric is entries per week).

**Testing checklist:**
- [ ] Full `/docs/operations/testing-checklist.md` pass on production — all four sections.
- [ ] 5-minute production check from each family member's actual phone.
- [ ] Rollback drill: promote previous deployment once, verify, restore (practice before it's an emergency).
- [ ] Week-2 review: entries per member per week; council sessions; any `stopped_emergency` rows reviewed.

---

## After week 12

Next in line, in order: crisis-handling expansion (`missions/sprint-06/M-01`) → wave-2 sensitive specialists (`missions/sprint-06/M-02`) → lab report explainer (`missions/sprint-05/M-01`) → lifestyle log UI (`missions/sprint-05/M-02`) → then the parking lot re-review at the phase transition.
