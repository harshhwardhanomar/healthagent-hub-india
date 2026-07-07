Status: Draft
Last updated: 2026-07-07

# M-008: Photo Upload Workflow v2

## Goal

Symptom photo upload is fast on a phone (client-side resize), photos are browsable per member in a gallery, linked to their symptoms, and deletable with proper storage cleanup.

## Why

Photos are how skin/wound issues get tracked — and how a dermatologist (future council routing) gets context. v1 upload works; v2 makes it family-grade: phone camera images are huge (slow uploads, storage cost), orphaned photos accumulate without delete-cleanup, and unbrowsable photos might as well not exist.

## Files likely touched

- Photo upload component, symptom form/detail, new gallery view under `src/`
- `symptom_photos` metadata handling (existing table — no schema change)
- Storage operations via existing private-bucket patterns only

## Step-by-step implementation plan

1. Client-side resize/compress before upload (canvas-based, no new dependency if feasible): cap long edge ~1600px, JPEG quality ~0.8 — plenty for clinical reference, ~10x smaller upload.
2. Upload UX: progress state, retry on failure, clear success confirmation (silent failure = family thinks the photo is saved).
3. Gallery: per-member photo grid, newest first, date labels, tap → full view (signed URL) with link to its symptom.
4. Delete: confirmation → remove storage object AND `symptom_photos` row in that order-safe sequence; audit-log the deletion.
5. Multiple photos per symptom supported in the symptom flow (progression tracking: day 1, day 3, day 7).

## Acceptance criteria

- [ ] 8MB phone photo uploads as a sub-1MB object; visibly sharp at full view.
- [ ] Gallery shows all seeded/member photos, dated, newest first; tap-through to symptom works.
- [ ] Delete removes both the storage object (verify in Supabase dashboard) and the row; audit entry written.
- [ ] Upload failure (airplane-mode test) → clear error + retry, no phantom rows.
- [ ] All flows at 375px.

## QA checklist

- [ ] Signed URL expiry still enforced (incognito test).
- [ ] Second account sees no photos of the first (RLS + storage policy check).
- [ ] Timeline photo thumbnails (M-001) unaffected.
- [ ] Symptom deletion behavior with attached photos: defined and tested (photos deleted with it, audit-logged).
- [ ] `docs/coder/qa-checklist.md` sections 3–4 pass.

## Safety/privacy notes

Photos are among the most sensitive data in the app. Private bucket + per-user folders + signed URLs remain absolute. Resize happens client-side — the original never needs to leave the device. No EXIF-dependent logic; strip metadata if the resize path preserves it (location EXIF in a health photo is a leak).

## What NOT to change

- Bucket configuration, storage policies, schema
- No new upload libraries unless canvas approach genuinely fails (then name the single dependency in the completion note)
- Emergency/consent gates

## Suggested commit message

```
feat(photos): client-side resize, per-member gallery, safe delete with cleanup
```

---
*Completion note (fill on done): date · outcome*
