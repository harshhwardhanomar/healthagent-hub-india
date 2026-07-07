Status: Draft
Last updated: 2026-07-07

# Risk Register

**Why this document:** risks managed in the head get managed by mood. Writing them down with likelihood, impact, and a named mitigation turns dread into a checklist. Reviewed monthly and at every phase gate. Severity = likelihood × impact, judged honestly.

**Scale:** L/M/H for likelihood and impact. **Owner** is always the founder (solo company) — the column exists for when it isn't.

## Safety risks (reviewed first, always)

| # | Risk | L | I | Mitigation | Early warning |
|---|---|---|---|---|---|
| S1 | Emergency red-flag missed (family types phrasing we don't catch) | M | **H** | Additive phrase expansion (Hinglish/Devanagari), test harness, bias to false alarms; zero-miss POC exit bar | Any near-miss in family use → same-day fix |
| S2 | Real LLM output crosses diagnosis/prescription line | M | **H** | Two layers: persona prompts + fail-closed Safety Guard (M-018); adversarial batteries; audit view review | Guard flag rate; any passed violation = stop-ship |
| S3 | Companion/empathy tone softens urgency | M | **H** | Forbidden vocabulary, guard patterns, companion silent during emergencies (tone guide) | Tone-guide violations in canned/model text |
| S4 | Family treats AI guidance as medical authority | M | M | Disclaimers every session, doctor-directed endings, no urgency language in recommendations | Family skipping a doctor visit "because the app said" |

## Privacy risks

| # | Risk | L | I | Mitigation | Early warning |
|---|---|---|---|---|---|
| P1 | RLS gap exposes family data cross-account | L | **H** | RLS on all 16 tables, second-user tests (M-027/M-029/M-030), policy-in-same-change rule | Any cross-account read in testing |
| P2 | Service-role key leaks to client/repo | L | **H** | Never used in app code; grep + bundle scans at every release gate | Key found anywhere outside password manager |
| P3 | Health data leaks via logs/URLs/errors | M | M | Standards rule 18–19, leak greps in security checklist and audits | `console.` with interpolated health fields in a diff |
| P4 | Photo exposure (public bucket, non-expiring link) | L | **H** | Private bucket only, signed URLs, incognito tests at every gate | Photo opens logged-out |
| P5 | Third-party service receives health text without consent basis (LLM, translation) | M | **H** | Single server-side door (M-016), minimum context, M-024's consent-scope-first rule | Any new external call in a diff |

## Product & execution risks

| # | Risk | L | I | Mitigation | Early warning |
|---|---|---|---|---|---|
| E1 | Family stops logging (habit dies) | **H** | **H** | 60-second entry, quick-picks, timeline payoff, digest later; "the family is the board" | Entries/member/week trending down 2 weeks |
| E2 | Solo-founder burnout / long stall | M | **H** | Small missions, order-not-calendar sprints, documentation as memory (restart cost near zero) | Daily log gaps > 2 weeks |
| E3 | Scope creep melts the POC | M | M | Parking lot + non-goals + one-mission rule; ideas → brainstorming, not code | Building anything not in the current sprint |
| E4 | LLM costs run past sustainable | M | M | Agent cap (ADR-005), token caps, cost logging with threshold alert (M-020) | Cost/session above plan for a week |
| E5 | AI coding sessions degrade the codebase | M | M | Mission fences, scope audits, checklists, reject-and-restart rule | Diffs touching unexpected files repeatedly |

## External risks

| # | Risk | L | I | Mitigation | Early warning |
|---|---|---|---|---|---|
| X1 | DPDP/health-data regulation tightens before public phase | M | M | India-only + Mumbai residency + consent-first design already aligned; formal compliance is a pre-public gate anyway | DPDP rules notifications (check quarterly) |
| X2 | Supabase/Vercel free-tier changes or outage | M | M | Standard stack = portable; CSV snapshots; rollback drills | Pricing emails; project-pause notices |
| X3 | LLM provider policy/price shifts | M | L–M | Single-door architecture makes provider swap one module | Provider announcements |

## Review ritual

Monthly skim + full pass at each sprint gate. Every incident (anything that went wrong for real) gets matched to a row — or becomes a new row. A risk that fired isn't a failure of the register; an unlisted one is.
