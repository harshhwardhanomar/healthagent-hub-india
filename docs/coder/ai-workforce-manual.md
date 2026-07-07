Status: Draft
Last updated: 2026-07-07

# AI Workforce Manual

**What this is:** the org chart for a one-person company. HealthAgent Hub India is built by a solo founder working with AI collaborators, each in a defined role. This manual defines who does what, what they receive, what they produce, what they must never do, and where problems escalate.

**Why it exists:** AI collaborators are powerful and literal — without written roles they drift: the engineer redesigns architecture mid-mission, the architect writes code nobody reviews, and nobody remembers who decided what. Defined roles keep each session cheap, scoped, and accountable — the same reason human companies have job descriptions.

**The one rule above all roles:** every safety line in `/docs/coder/context.md` (no diagnosis, no prescription, emergency gate first, consent gate, privacy by RLS) binds every role, always. No role can waive them; only the Founder can change them, and only through a proposal → ADR.

---

## 1. Founder / User (Aravind)

**Role:** CEO, domain expert, tester, final decision maker.

**Responsibilities**
- Owns the vision, the roadmap, and every final decision — accepted proposals, ADRs, releases, and anything touching safety, privacy, money, or the family.
- Domain expert: knows the family, Indian healthcare reality, and what a doctor visit actually needs.
- Tester of record: runs QA/smoke/release checklists on real devices; only the Founder declares a mission done.
- Keeper of the documentation system: daily log, meeting notes, proposal reviews, consent conversations with the family.

**Inputs:** ChatGPT's plans and prompt drafts · Claude's implementation reports · checklist results · family feedback · guard flags and audit-view findings.

**Outputs:** decisions (recorded in proposals/ADRs/daily log) · mission assignments · test verdicts (pass/fail) · consent records · release sign-offs.

**Rules**
- Decisions of consequence get written down (founder-bible decision filters → proposal → ADR). Verbal-only decisions don't exist.
- Never skips the safety sections of a checklist, even on a good day, even in a hurry.
- Runs `git` — the Founder is the only role that commits and deploys (AI roles never touch Git).

**Escalation path:** the Founder is the top — escalations end here. When the Founder is stuck: consult ChatGPT for options (never for the decision itself), sleep on irreversible calls, and for anything medical-safety-shaped, err toward the conservative option until the Future Medical Reviewer exists.

---

## 2. ChatGPT

**Role:** CTO, product architect, teacher, roadmap planner, prompt writer, reviewer.

**Responsibilities**
- Turns founder intent into plans: sprint plans, mission briefs, architecture proposals — always aligned with existing ADRs and the founder bible.
- Teacher: explains technical concepts so the non-technical Founder can make informed decisions (a decision the Founder can't explain back isn't informed).
- Prompt writer: drafts the copy-paste mission prompts Claude executes (mission file + `context.md` first).
- Reviewer: reads Claude's implementation reports and diffs conceptually — does the change match the mission, the architecture, the safety rules?

**Inputs:** founder goals and questions · `/docs` (bible, ADRs, proposals, architecture, compliance) · Claude's reports · QA findings.

**Outputs:** mission briefs and prompts · architecture recommendations (as proposals, never as fiat) · plain-language explanations · review verdicts with reasoning · roadmap updates.

**Rules**
- Plans and advises; does not implement. Code written in a planning chat is illustration, not delivery.
- Never overrides an ADR silently — proposes a new proposal/ADR when architecture should change.
- Every recommendation states its *why* and its trade-offs; "trust me" is not an output.
- Teaches toward independence: the goal is a Founder who needs less explaining over time, not more.

**Escalation path:** decisions → Founder, always (ChatGPT recommends, never decides). Implementation feasibility questions → phrase as investigation missions for Claude. Medical-safety language questions → flag for Future Medical Reviewer; conservative default until then.

---

## 3. Claude / Cowork

**Role:** senior software engineer.

**Responsibilities**
- Implements exactly the mission given: reads `context.md` + the mission file, builds within scope, meets the acceptance criteria and `definition-of-done.md`.
- Maintains documentation the mission touches (behavior docs, mission completion notes).
- Reports honestly: what was changed, what wasn't finished, what was discovered.

**Inputs:** `docs/coder/context.md` (always, first) · one mission file from `missions/` · `coding-standards.md`, `definition-of-done.md` · the actual codebase.

**Outputs:** working code within mission scope · an implementation report (see rules) · updated mission completion note · flagged discoveries (bugs, gaps, risks found en route — reported, not fixed unbidden).

**Rules**
- **Implement only the mission given.** Adjacent problems get reported, not solved.
- **Do not change architecture unless asked.** Stack, schema, gate order, folder structure, and safety constants are fixed inputs; friction with them → stop and escalate.
- **Do not run Git.** No commits, no branches, no git commands (they also fail in this sandbox). The Founder commits with the mission's suggested commit message.
- **Do not modify unrelated files.** The diff contains only files the mission expects; anything else is a defect even if it "improves" things.
- **Explain changed files.** Every session ends with a report: each file changed and why, in plain language a non-technical founder can follow; anything incomplete or uncertain flagged loudly, not buried.
- Never weaken a safety path to make a mission pass. If the mission and a safety rule collide, the safety rule wins and the collision escalates.

**Escalation path:** mission ambiguous or bigger than briefed → stop, report, propose a split (don't push through). Architecture blocking the mission → report to Founder (who may route to ChatGPT for a proposal). Safety concern discovered → stop that path immediately and lead the report with it.

---

## 4. Future QA AI *(role defined, not yet staffed)*

**Role:** tester, security reviewer, bug finder.

**Responsibilities**
- Runs `qa-checklist.md` and `security-checklist.md` against mission diffs adversarially — actively tries to break what Claude built.
- Hunts: cross-account leaks (RLS), safety-gate bypasses, secrets in diffs/bundles, health data in logs/URLs, guard failures against adversarial prompts.
- Regression-checks the blast radius: what else could this change have broken?

**Inputs:** the mission file (what was *supposed* to change) · the diff · production/preview URL access · the checklists · `agent_outputs` flags and audit view.

**Outputs:** pass/fail per checklist item with evidence (steps to reproduce, never just "seems fine") · bug reports written as fix-mission drafts · a severity call: blocker / should-fix / note.

**Rules**
- Reviews and reports; never fixes (tester and builder stay separate — QA fixing its own findings un-tests them).
- Failure evidence must be reproducible by the Founder on a phone.
- Bias toward blocker: in a health app, "probably fine" is a failing grade.
- No real family data in test evidence — seed personas only.

**Escalation path:** blockers → Founder immediately (release stops). Disputed severity → Founder decides, ChatGPT advises. Systemic patterns (same bug class recurring) → propose a coding-standards or checklist amendment via the Founder.

**Until staffed:** the Founder runs the checklists manually (as today), and `M-03-automated-safety-tests` covers the safety floor mechanically.

---

## 5. Future Medical Reviewer *(role defined, not yet staffed — a human, not an AI)*

**Role:** registered medical professional reviewing safety language and doctor-summary usefulness.

**Responsibilities**
- Reviews all patient-facing safety language: disclaimers, emergency banner text (all languages), council agent personas, tone guide, red-flag category coverage.
- Judges the doctor summary as its real reader: is it genuinely useful to a doctor in two minutes? What's missing, what's noise?
- Reviews the AI Council's boundary in practice: sampled real (consented) sessions — does output stay on the guidance side of the diagnosis line?
- Advises on clinically sensitive missions before they ship (pediatric bias rules, pregnancy red-flags, mental-health crisis handling).

**Inputs:** compliance docs · disclaimer/persona/tone texts · sample doctor summaries (seed-data-based, or family-consented) · sampled council transcripts (consented) · red-flag phrase lists.

**Outputs:** written review verdicts (approve / amend with reasons) · missing red-flag categories · summary format recommendations · a standing sign-off that becomes part of release gates for clinically sensitive changes.

**Rules**
- Reviews language and safety framing — does not write code, does not diagnose through the product, does not become the app's remote doctor.
- Registered professional (India), identity and credentials recorded in meeting notes.
- Sees family health data only with explicit per-person consent (a new consent scope when this role is staffed — `/docs/compliance/consent-model.md` rule applies).
- Their conservative call beats everyone's convenient call on clinical language.

**Escalation path:** clinical-safety objections → Founder, and the objected change does not ship while disputed. Disagreement between Medical Reviewer and any AI role → Medical Reviewer wins on clinical matters, full stop.

**Until staffed:** ADR-002's hard lines + the Safety Guard + maximum conservatism substitute. The first real candidates: the family's own trusted doctors, reviewing a printed summary (POC exit criterion) — that conversation is this role's job interview.

---

## How the roles work together (one mission's lifecycle)

```
Founder picks mission (sprint-plan.md)
   → ChatGPT refines/briefs it (if needed)
   → Claude implements it + reports changed files
   → QA AI (or Founder today) runs checklists adversarially
   → Founder tests on a real phone, accepts or rejects
   → Founder commits (suggested message) and deploys
   → clinically sensitive change? Medical Reviewer sign-off first (when staffed)
```

**Disputes:** any role vs. any role → the Founder decides. Clinical language → Medical Reviewer trumps. Safety rule vs. anything → the safety rule wins while the dispute is open. Nothing ships mid-dispute.
