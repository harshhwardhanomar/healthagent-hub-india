Status: Draft
Last updated: 2026-07-07

# User Journeys

**Why this document:** features are built one at a time, but families experience *journeys* — sequences that cross many features. Walking the key journeys end-to-end exposes gaps no single mission's QA would catch (personas from `user-personas.md`: Aravind the manager, Lakshmi the parent, Diya the child, Dr. Rao the reader).

## J1 — The weekly logging habit (Aravind)

Sunday evening, ten minutes: opens app → member selector → logs Lakshmi's BP readings from the home monitor → logs his own poor sleep (lifestyle) → notices Diya's cough entry from Tuesday, adds "resolved" note → glances at timeline. **Success feels like:** under ten minutes, zero friction, quiet satisfaction of a kept record.
**Why this journey is #1:** every other journey depends on the data this one creates. If J1 dies, the product dies (risk E1).

## J2 — Doctor visit preparation (Aravind + Lakshmi → Dr. Rao)

Appointment tomorrow: opens Lakshmi's profile → generates doctor summary → checks allergies/medicines are current → prints (or saves PDF) → at the clinic, hands it over. Dr. Rao scans page 1 (allergies, medicines) in seconds, asks sharper questions, visit is better. Back home: logs what the doctor said, changed medicines updated.
**Why:** this is the hero journey (ADR-006) and a POC exit criterion. The full loop *includes logging the outcome* — a visit that doesn't update the vault leaks history.

## J3 — The 11 pm worry (any adult)

Lakshmi's readings looked high all week; Aravind spirals at 11 pm → opens council (consent already on) → asks in Hinglish → emergency gate checks (no red-flag) → GP agent responds: grounded in her actual data, calm, no diagnosis, ends with "worth discussing with her doctor — here are three questions" → he saves the questions for J2 instead of googling until 2 am.
**Success feels like:** calmer, with a plan, pointed at a doctor. **Never:** a probable-condition answer, false reassurance, or an anxiety spiral.

## J4 — The emergency (any member) — the journey we design to be interrupted

Someone types "seene mein dard aur saans nahi aa rahi" into symptoms or council → **red-flag fires** → urgent banner: 112 / 108 / 104 → AI flow stops (`stopped_emergency`), no answer, no recommendation → family calls.
**Why the interruption is the feature:** the app's job in an emergency is to say "call now" loudly and get out of the way (`/docs/compliance/emergency-handling.md`). Later, the founder reviews the session in the audit view.

## J5 — Lab report day (Aravind + Lakshmi)

HbA1c results arrive as paper/WhatsApp image → J1 muscle memory: new lab report, metadata + values entered, source photo attached → the value lands on the trend chart → the trend (6.4 → 6.7 → 6.9) is *visible* for the first time → it flows into J2's next summary. (Future: gentle plain-language explanation — parked until the explainer mission.)
**Why:** labs are the highest-friction, highest-value entry; if J5 is painful, trend data never accumulates.

## J6 — Onboarding a parent (Aravind + Lakshmi, family beta)

Aravind sits with Lakshmi, her phone: URL → home screen icon → **consent conversation in her language** (what's stored, where, who sees it, AI on/off, revocable) → language set to Hindi → first entry made *by her hands* → shown the emergency banner and what it means.
**Why:** M-028's protocol as a human moment. Dignity rule: she is a user, not a data subject being administered.

## J7 — Fixing a mistake (Aravind)

Notices Metformin dose entered wrong → medicine detail → edit → corrected; audit row written → regenerates the summary if a visit is near.
**Why:** wrong data on a summary misleads a real doctor — correction is a safety feature, and audit keeps family trust ("who changed Amma's entry?").

## Journey health checks

Each journey should be walked end-to-end on a real phone: J1/J7 after every vault change, J2 before every release, J4 at *every* release gate (M-030), J3 after any council change, J6 once per member at beta. Where a journey stumbles, file the friction in brainstorming — journeys, not features, are what the family actually feels.
