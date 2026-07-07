Status: Draft
Last updated: 2026-07-07

# M-030: Release 0.1 Checklist (The Gate)

## Goal

One final gate consolidates every verification into a single signed pass — and Release 0.1, the family beta, is formally declared: versioned, recorded, and rollback-ready.

## Why

Sprints 1–6 produced dozens of individual checks; a release is the moment ONE list confirms they all still hold *simultaneously on production*. Naming it 0.1 matters psychologically and practically: it draws the line between "perpetual project" and "versioned product that families rely on" — and it gives every future change a baseline to regress against.

## Files likely touched

- NEW: `docs/operations/release-0-1-record.md` (the signed record: date, checklist results, known issues, versions)
- `docs/founder/daily-log.md` + `founder-bible.md` Lessons Learned (release entry)
- NO application code — if this checklist finds a failure, the release stops and a fix mission runs first

## The Release 0.1 Checklist (run top to bottom, on production, in one sitting)

**Configuration**
- [ ] Environment variables verified per M-026 (list against `.env.local.example`); `COUNCIL_MODE` value known and intended.
- [ ] **No service role key in frontend:** repo grep + Vercel env + client bundle scan — all clean (re-run even though M-026/M-029 passed; it's 5 minutes against a catastrophic failure).

**Privacy**
- [ ] **RLS check:** all 16 tables confirmed enabled (M-027's list re-glanced in dashboard).
- [ ] **Second-user privacy test:** fresh throwaway account sees zero family data on every surface; account deleted after.
- [ ] **Photo privacy test:** bucket private; signed URL expires; incognito access fails.
- [ ] **No real data before consent:** every family member with data in the system has a recorded consent conversation (M-028 records cross-checked against `family_members` rows).

**Safety**
- [ ] **Emergency gate test:** red-flag battery on production — English + Hindi + Hinglish phrases → banner (112/108/104), AI flow stopped, `stopped_emergency` rows written.
- [ ] Consent toggle off → council refuses (verify zero LLM calls if real mode); on → works.
- [ ] Disclaimers present: app-wide, every council response, printed summary provenance.
- [ ] If Sprint 4 live: guard blocks the adversarial trio (diagnosis/dosage/urgency-softening) via test injection.

**Core value**
- [ ] **Doctor summary print test:** generate for a real member → A4 print preview → ≤ 2 pages (or clean 3 bilingual), allergies prominent page 1, disclaimer present → save-as-PDF opens correctly.
- [ ] Timeline, entry (≤ 60s), edit/delete with audit rows — one full pass on a family phone.
- [ ] Smoke test (`docs/coder/smoke-test.md`) green end-to-end.

**Operations**
- [ ] Rollback path re-confirmed (previous good deployment identified in Vercel — not rehearsed again, located).
- [ ] Pre-release CSV snapshot of critical tables taken (or M-027's confirmed recent).
- [ ] `npm test` green if M-03-automated-safety-tests shipped; manual checklists otherwise noted.

**Record**
- [ ] `release-0-1-record.md` written: date, every section's result, known issues accepted into 0.1, what 0.2 owes.
- [ ] Founder signature line filled. Release announced to the family (that's the press release).

## Acceptance criteria

- [ ] Every checklist item above passed in one sitting on production, dated.
- [ ] Zero unresolved blockers; known issues explicitly *accepted in writing*, not ignored.
- [ ] Release record committed; daily log + Lessons Learned updated.

## QA checklist

This mission IS the QA of QAs. Meta-checks: run on production; run from a family phone at least partially; no item skipped as "checked recently" except where the item itself says so.

## Safety/privacy notes

The gate exists to be failed safely: a failure here is the system working — stop, fix via a mission, rerun the section. Never ship 0.1 with a red safety or privacy item "to fix right after." There is no right after; there is only the family using it tonight.

## What NOT to change

- No code, no config changes during the run (any change → restart the affected section)
- No scope additions to 0.1 — what's built is what ships; wants go to the backlog

## Suggested commit message

```
docs(release): Release 0.1 gate passed — family beta record
```

---
*Completion note (fill on done): release date · known issues accepted · founder sign-off*
