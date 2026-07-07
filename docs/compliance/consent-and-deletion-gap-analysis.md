Status: Draft — gap analysis, not legal advice
Last updated: 2026-07-07

# Consent & Deletion Gap Analysis

What exists vs. what a DPDP-shaped posture ultimately needs. Phases: F = family beta · P = public.

## Consent

| Capability | Exists? | Gap & phase |
|---|---|---|
| Per-feature consent scope, enforced in-flow | ✅ `ai_council` (UI + server route) | Add scopes as features grow (report explainer, share-links) — standing rule |
| Revocation with immediate effect | ✅ toggle stops council instantly | ✅ |
| Consent change audit | ✅ audit_logs rows | ✅ |
| Per-upload photo agreement | ✅ checkbox gate | Not stored as a consent record — acceptable F; queryable record P |
| Per-member consent identity | ❌ one household login consents for all | Honest disclosure F (beta plan §5); per-member accounts P — **the structural gap everything else hangs on** |
| Consent records human-readable ("who agreed to what, when") | ❌ scattered (toggles + daily log notes) | Consolidated view P |
| Guardian consent for children | Implicit (guardian enters data) | Formalize P (see children notes) |

## Deletion

| Capability | Exists? | Gap & phase |
|---|---|---|
| Per-record deletion with confirmation + audit | ✅ vault records | ✅ |
| Photo deletion incl. storage object cleanup | ⚠ M-008 designed it; verify live | Verify F |
| Council session deletion | ❌ audit trail is deliberately read-only | Tension to resolve P: erasure right vs. safety audit trail — needs legal guidance (e.g., anonymize vs. delete) |
| Member-level erasure ("remove Amma entirely") | ⚠ DB cascades exist (`on delete cascade`) but no UI | UI + confirmation flow P; documented manual path F |
| Account-level erasure | ❌ | Required P; manual Supabase path documented F |
| Erasure verification ("prove it's gone") | ❌ | P |
| Backup/snapshot handling of deleted data | ❌ unaddressed (CSV snapshots may retain deleted rows) | Document snapshot retention rule F; formal policy P |

## The honest summary

Consent is strong at the *feature* level and weak at the *person* level — a direct consequence of the single-household-login POC choice, disclosed honestly to the family. Deletion is strong at the *record* level and absent at the *member/account* level. Both weaknesses are acceptable for a consenting household and structural blockers for anyone else — which is exactly why "friends" wait for the public-phase gates (family-beta-plan §10).
