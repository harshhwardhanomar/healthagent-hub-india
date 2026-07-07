Status: Draft
Last updated: 2026-07-07

# Definition of Done

**Why:** "it compiles and looks right" is not done. This list is what "done" means for every mission, so the founder and the AI session agree before work starts. A mission that meets its own acceptance criteria but fails this list is NOT done.

A mission is done when ALL of the following are true:

## Functionality

- [ ] The mission's own acceptance criteria all pass, demonstrated locally (`npm run dev`).
- [ ] The feature works on a phone-sized screen (375px).
- [ ] Empty states, error states, and loading states exist where the change introduces them.

## Safety (blockers, always)

- [ ] Emergency gate behavior unchanged (or changed exactly as an explicit safety mission specified): a red-flag phrase still produces the 112/108/104 banner and stops AI flow.
- [ ] Consent gate behavior unchanged: `ai_council` consent off still blocks AI features.
- [ ] No AI/council-adjacent output path lost its disclaimer.
- [ ] Nothing in the change diagnoses, prescribes, or gives dosage advice — including placeholder/example text.

## Privacy (blockers, always)

- [ ] No new query path can read another account's data (RLS still the enforcement layer; spot-check with a second test account if the change touches queries).
- [ ] No health data added to logs, error messages, or console output.
- [ ] No new external network calls carrying health data; no new dependencies beyond the mission's list.
- [ ] `service_role` key untouched and unused in app code.

## Quality

- [ ] TypeScript compiles with no new errors; no unexplained `any`.
- [ ] Diff reviewed against mission scope — nothing outside it changed.
- [ ] Relevant sections of `qa-checklist.md` run and passed.

## Documentation

- [ ] If behavior described anywhere in `/docs` changed, that doc is updated (with `Last updated:` refreshed).
- [ ] If the schema changed (explicit missions only): `supabase/schema.sql` + `/docs/architecture/data-model.md` both updated, RLS included.
- [ ] Mission file updated at the bottom with: date completed + one-line outcome note.

**The exit question:** *would you hand your family's real health data to this change tonight, before a doctor visit tomorrow?* If hesitation — it's not done.
