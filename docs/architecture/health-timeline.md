Status: Draft
Last updated: 2026-07-06

# Health Timeline

**What it is:** a single chronological view of everything in a family member's vault — symptoms, medicine starts/stops, lab reports, vitals, photos, doctor visits — newest context always in the flow of what came before.

**Why timeline-first (ADR-001):** doctors reason chronologically. "Fatigue started two weeks after the statin dose changed" is a *medical insight*; the same two facts on separate screens are just data. The timeline is where connections become visible — to the family, to the doctor reading the summary, and eventually to the AI Council.

## How it works

Every vault table stores a date. The timeline queries across tables for one member, merges rows, and sorts by date. No separate "timeline table" exists — **the timeline is a view, not a copy**.

**Why no timeline table:** a copy would need syncing and would eventually disagree with the source data. Deriving the view from the vault tables means it is always correct by construction. (Don't over-engineer.)

## Event types on the timeline

| Event | Source table | Shown as |
|---|---|---|
| Symptom logged | `symptoms` | Symptom + severity |
| Medicine started/stopped | `medications` | Change marker |
| Lab report | `lab_reports` + `lab_observations` | Report with key values |
| Vital reading | `vitals` | Reading |
| Photo added | `symptom_photos` | Thumbnail (signed URL) |
| Lifestyle note | `lifestyle_logs` | Note |
| AI Council session | `council_sessions` | Session marker |

## Design rules

1. **Everything dated, everything on the timeline.** An undated health fact is a bug in the entry flow.
2. **Per-member.** Mixing family members' events creates dangerous confusion.
3. **Readable at a glance.** Filters by type and date range beat clever visualizations. The reader is a stressed family member or a hurried doctor, not an analyst.

## Relationship to other features

- The **doctor summary** (ADR-006) is essentially a compressed, printable slice of the timeline.
- The future **AI Council** reads the timeline as its main context — chronological, structured input is exactly what makes AI analysis safer and cheaper (ADR-004).
