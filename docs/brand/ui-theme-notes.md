Status: Draft — proposal, awaiting founder approval
Last updated: 2026-07-07

# UI Theme Notes (future application of the brand)

**Nothing here is implemented.** This file maps the proposed brand onto the existing UI so the eventual theming mission is a mechanical change, not a redesign.

## Mapping (when approved)

| Today | Becomes | Where |
|---|---|---|
| `sand-50` page background | Warm ivory `#FFF8ED` | `tailwind.config.ts` palette swap |
| `calm-600/700` primary buttons | Calm navy `#2F5D7C` (hover: darkened) | `.btn-primary` |
| `sand-200` borders | Lotus beige `#E8D8BD` | `.card`, inputs |
| `slate-800` text | Soft charcoal `#263238` | body |
| Success/positive moments | Gentle green `#8BCFA3` fills | companion cards, trend "improving" chip |
| Highlights/celebration | Soft saffron `#F6B56B` accents | encouragement cards, streak-free warmth |
| 🌿 emoji logo | Approved SVG from `public/brand/` | AppShell header + favicon |

## Untouchables (theme change must NOT alter)

Emergency banner contrast and prominence · print stylesheet (stays black-on-white) · disclaimer visibility · any spacing/layout (this is a palette + logo swap, not a redesign) · allergy-box prominence in the summary.

## Suggested rollout (single mission, after approval)

1. Add the six colors to `tailwind.config.ts` under a `brand` palette. 2. Swap the component classes listed above. 3. Replace logo in AppShell + add favicon from the chosen SVG. 4. Screenshot before/after on the 5 key screens; founder eyeballs on a phone. 5. QA sections 3–5 (`docs/coder/qa-checklist.md`) — especially emergency banner visibility. One deploy, instantly revertible.

## Open questions for the founder

Dark mode: out of scope for POC (ivory-first identity) — agree? · Should the printed summary carry the logo mark (tiny, grayscale) or stay entirely unbranded? (Lean: tiny grayscale mark in the footer — recognition without noise.)
