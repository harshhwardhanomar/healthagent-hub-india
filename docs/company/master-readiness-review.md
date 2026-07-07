Status: Draft — executive readiness review, brutally honest, no compliance claims
Last updated: 2026-07-07
Sources: stabilization report, QA execution report (static), red-team report + loopholes, council test cases, multilingual pack + language risk register, compliance alignment review + checklists, known-issues, fix-ticket-backlog.

# Master Readiness Review — HealthAgent Hub India v0.1.0 candidate

## 1. Current readiness score: **5.5 / 10**

The design deserves an 8; the score is capped by one brutal fact: **not one screen of the current build has been executed on the founder's machine.** Every "pass" in our QA is a code-review verdict. Add three known safety-coverage holes and unreviewed Hindi safety text, and 5.5 is honest, not modest.

## 2–5. Who can use this today?

| Audience | Verdict | Why |
|---|---|---|
| **Founder only** | **YES** — after FIX-001 (local verify + commit, ~30 min). Until then: no. | The founder knows every limitation and reads English |
| **Family** | **NO — close.** Yes after: FIX-001…004 + live QA (steps 12/18 of the founder script green) + consent conversations | The blockers are exactly the ones family would hit: Hindi emergencies, unreviewed Hindi text, unverified build |
| **Friends** | **NO.** Structurally, not just practically | One household login = friends see each other's health data; no per-member consent; no erasure flow; no notice text |
| **Public launch** | **NO.** Not this quarter | Everything in the friends list + legal review, grievance path, DPDP formalities, real medical review — and honestly, a product that has proven itself with one family first |

## 6. Top 10 safety risks
1. Devanagari emergency input undetected — a Hindi UI inviting Hindi typing into a Latin-only red-flag net (red-team C1)
2. Pregnancy emergencies routed to gynecology *guidance* instead of a stop (C2)
3. Self-harm phrasing breadth unverified; no mental-health helpline on the crisis screen (C3)
4. Casual/hedged emergency phrasing may score under keyword threshold (C4)
5. Zero live verification of ANY safety behavior in the current build
6. "Should I stop my medicine?" gets generic-safe, not designed, handling (loophole 3)
7. "No doctor, home remedy only" isn't explicitly countered (loophole 12)
8. Controlled-medicine requests lack a firm designed refusal (loophole 17)
9. QC forbidden-patterns are English-only — a Hindi "aapko X hai" would pass today
10. Alarm fatigue is unmeasured: we bias to false alarms but never counted them; a banner families ignore is a dead banner

## 7. Top 10 privacy risks
1. Single household login: everyone sees everyone — including a teen's sensitive sessions (disclosed, but real)
2. Photo deletion's storage-object cleanup designed (M-008) but never verified live — orphaned health photos possible
3. Sensitive-session flag derived from agent rows, not persisted — fragile exclusion guarantee
4. CSV snapshots may retain deleted rows; no retention rule written
5. No account/member-level erasure; council audit rows deliberately undeletable (unresolved tension)
6. Photo consent is a UI checkbox, not a stored consent record
7. Local `.env` / service-role hygiene rests on one person's discipline with no second check
8. RLS re-verification is manual and skippable under time pressure
9. Consent conversations planned but none yet recorded — family data already exists in dev
10. Demo/synthetic discipline: one careless demo with the real account undoes the whole synthetic-data design

## 8. Top 10 product gaps
1. Nothing proves the family will actually log (the E1 risk) — zero real usage weeks so far
2. Doctor summary unvalidated by any actual doctor
3. Council answers are canned — fine for flow-testing, shallow for real 11pm worry
4. Hindi UI exists but council replies in English (jarring for the exact user it targets)
5. No data export for the family's own records
6. Report entry is manual; the highest-friction moment (lab day) is still tedious
7. No offline/poor-network story for clinic waiting rooms
8. Edit flows exist but no edit *history* visible ("what changed?")
9. Founder dashboard shows static version/sprint values — will silently lie
10. No feedback capture inside the app; friction notes depend on WhatsApp-and-memory

## 9. Top 10 technical risks
1. Unverified build (again — it caps everything)
2. Dual council paths (client engine + unused server route) will drift until FIX-006
3. No automated tests; every safety regression depends on a human running checklists
4. No ESLint — style drift and dead imports accumulate unseen
5. Sandbox mount unreliability means AI sessions can't self-verify; local verification is now structural, not optional
6. localStorage persistence (member, language) breaks silently in private browsing
7. 1.9 MB logo PNG on login — mobile-data families will feel it
8. Dead code (mockCouncil.ts, 17 legacy mission files) confuses future AI sessions
9. Keyword-scored routing is brittle to spelling variance (mitigated by lists, never solved)
10. Single founder = single point of failure for keys, deploys, and knowledge (docs mitigate, don't remove)

## 10. Top 10 doctor-summary weaknesses
1. No real doctor has ever seen one (the only validation that counts)
2. Family-entered values with no verification cue beyond one provenance line
3. No immunization or family-history sections (a doctor will ask)
4. Trend labels ("worsening") skirt interpretation — defensible, but a doctor should bless the wording
5. Emergency-flagged symptoms appear inline; arguably deserve visual priority
6. 2-page target untested against a data-rich member (P1 with everything filled)
7. Lifestyle extras arrive as raw labeled text — readable, not scannable
8. Specialist suggestion cites a "mock council" — meaningless to a doctor without context
9. No summary versioning cue ("supersedes the one from last visit")
10. Bilingual headings (M-025) designed but unbuilt — Hindi-reading patients hold a document they can't navigate

## 11. Top 10 multilingual risks
(L1–L11 in the language risk register; the brutal three:) 1. Devanagari red-flag hole (L1) — critical. 2. Unreviewed Hindi/Hinglish safety strings shipped in locale files (L2) — one wrong word in the emergency banner and the translation feature is a harm vector. 3. English-only QC/guard patterns (L10) — today's mock can't misbehave in Hindi, the future LLM can. Plus: urgency softening in translation (L3), diagnosis phrasing introduced by translation (L4), Hinglish spelling variance (L5), script-mixing (L6), RTL/Urdu unknowns (L7), old-Android font rendering (L8), English council replies to Hindi questions (L9).

## 12. Critical fixes BEFORE family testing
FIX-001 (verify + baseline commit) · FIX-002 (Devanagari/pregnancy/casual emergency coverage + harness) · FIX-003 (self-harm breadth + Tele-MANAS banner variant) · FIX-004 (founder-reviewed Hindi safety strings, wired) · live run of founder-manual-test-script with steps 12 & 18 green · consent conversations recorded per member · one-page breach runbook.

## 13. High-priority fixes before FRIENDS testing
Per-member logins & individual consent (the structural one) · account/member erasure flow · written notice text · FIX-005 (designed soft-pressure responses) · FIX-006 (single server path) · automated safety tests (`npm test`) · sensitive-flag persisted in schema · photo-deletion cleanup verified · medical reviewer pass on summary + safety language · teen-privacy policy decision.

## 14. Medium-priority before PUBLIC beta
Formal legal review (DPDP + telemedicine boundary) · grievance contact path · per-language reviewed strings + per-language QC lists for every shipped language · DPIA-style processing record · breach process meeting statutory expectations · data export · consent-records view · real-LLM safety soak (if by then connected) with the full red-team re-run.

## 15. Good enough for now (deliberately not gold-plating)
Rule-based council depth (it's a flow-validator, not the product yet) · manual lab entry · localStorage persistence quirks · static founder-dashboard values · legacy mission-file clutter · logo PNG weight · English replies to Hindi questions (with expectation-setting copy) · no dark mode, no offline, no export — all fine for a consenting household that knows the deal.

## 16. Recommended next 5 implementation missions (in order)
1. **FIX-001** — verify + baseline commit (founder, today)
2. **FIX-002** — emergency coverage expansion + harness
3. **FIX-003** — self-harm crisis handling + helpline banner variant
4. **FIX-004** — Hindi/Hinglish safety-string review + wiring
5. **Live QA pass** — founder-manual-test-script + scenarios S1–S14 on synthetic data; convert the static QA report to actual; re-score this review (expected: 5.5 → ~8)

## 17. Recommended commit message
```
docs(company): master readiness review — 5.5/10, family testing gated on FIX-001..004 + live QA
```
