Status: Draft
Last updated: 2026-07-07

# Decision Log

**Why this document:** decisions live in many places (ADRs for architecture, proposals for features, founder notes for small calls). This log is the *index* — one chronological list of every decision that matters, with a pointer to where the full reasoning lives. When future-you asks "when and why did we decide X?", start here.

**How to use:** add a row when any decision is made. Big decisions link to their ADR/proposal; small ones get their why right here. Never delete rows — reversed decisions get a new row referencing the old one.

| Date | Decision | Why (short) | Full record |
|---|---|---|---|
| 2026-07-05 | Stack: Next.js + Supabase + Vercel, nothing else | Solo founder must run it alone | `/docs/architecture/system-overview.md` |
| 2026-07-05 | Supabase region: Mumbai ap-south-1 | Health data stays in India | ADR-003 |
| 2026-07-06 | Six founding ADRs adopted (timeline-first, AI-supports-doctors, family-first India-only, structured-data-first, capped agents, summary-as-core-output) | The product's identity, written down | `/docs/adr/ADR-001…006` |
| 2026-07-06 | Documentation system before more code | Solo founder's memory is not infrastructure | `/docs/README.md` |
| 2026-07-07 | Founder operating system + proposal workflow (idea → proposal → ADR → implementation) | Traceable decision history | `/docs/founder/` |
| 2026-07-07 | P-001, P-002, P-003 drafted, status Discussion | Evaluate before building | `/docs/founder/proposals/` |
| 2026-07-07 | Coder mission library: one mission = one session = one deploy | Cheap, reversible AI coding | `/docs/coder/README.md` |
| 2026-07-07 | 12-week sprint plan: value first (timeline/vault), mock AI before real, deploy/beta last | Risk-ordered spending | `/docs/coder/sprint-plan.md` |
| 2026-07-07 | Multilingual: en/hi/hinglish first; safety strings founder-reviewed, never machine-only | Parents' generation; mistranslated urgency is dangerous | Sprint 5 missions |
| 2026-07-07 | No paid language APIs before a written plan + consent scope | Health text leaving our boundary is a privacy decision | M-024 |
| 2026-07-07 | AI workforce roles defined; only the founder commits/deploys | Decisions belong to humans | `/docs/coder/ai-workforce-manual.md` |
| 2026-07-10 | Adopt task map Record · Understand · Prepare · Ask and persistent returning-user guidance | A friend forgot the one-time tour after days away | `/docs/company/india-centric-product-direction.md` |
| 2026-07-10 | Accept P-006 Indian Wisdom for a guarded founder/friends prototype | Make Indian traditions visible without turning them into diagnosis or treatment | `/docs/founder/proposals/P-006-indian-wisdom-guide.md` |
| 2026-07-10 | Bhagavad Gita may support optional mental-wellbeing reflection, never therapy/crisis guidance | Respect spiritual value while protecting distressed users | P-006 + master direction |

## Decisions currently open

| Question | Waiting on | Where |
|---|---|---|
| Accept/reject P-001 (specialist recommendation)? | Founder review | `/docs/founder/proposals/P-001…` |
| Accept/reject P-002 (expanded council) + specialist cap + minors handling? | Founder review | P-002 |
| Accept direction of P-003 (companion)? | Founder review | P-003 |
| Delete superseded legacy mission files? | Founder, next commit | `docs/coder/missions/` |
