Status: Draft — proposal, awaiting founder approval
Last updated: 2026-07-07

# Color System

## Palette and roles

| Color | Hex | Role | Why |
|---|---|---|---|
| Soft saffron | `#F6B56B` | Warmth accent: highlights, positive moments, brand arcs | India's warmth without flag-literalism; never used for alerts |
| Warm ivory | `#FFF8ED` | Primary background | Calmer than clinical white; the "paper" of the brand |
| Gentle green | `#8BCFA3` | Growth/ayurveda accent: wellness cues, leaf elements, gentle success | Healing without pharmacy-green harshness |
| Calm blue/navy | `#2F5D7C` | Trust core: primary actions, headings, the figure in the logo | The doctor-trust color; anchors everything serious |
| Lotus beige | `#E8D8BD` | Soft borders, dividers, secondary surfaces | Warm neutral glue between ivory and color |
| Soft charcoal | `#263238` | Body text | Full black is harsh on ivory; charcoal keeps reading calm |

## Rules

1. **Urgency has its own channel.** Emergency UI keeps its current high-contrast alert styling — brand colors never dilute the 112/108/104 banner. Saffron is warmth, not warning; we deliberately avoid hospital red everywhere *except* true alerts, which remain unmistakably urgent.
2. **Navy leads, saffron seasons.** Roughly: ivory/beige surfaces 60%, navy structure 25%, green+saffron accents 15%. A screen that feels "orange" has overdone it.
3. **Print stays black-on-white.** The doctor summary ignores brand color entirely (A4, toner-friendly, clinical).
4. **Accessibility floors:** charcoal-on-ivory and navy-on-ivory pass WCAG AA for text. Saffron and gentle green are **not** text colors on ivory (insufficient contrast) — they are fills, borders, and accents only; text on navy is ivory.

## Relationship to the current theme

The app's existing `calm`/`sand` Tailwind palette is philosophically aligned (calm teal-blue + warm sand). This proposal warms it toward saffron/ivory and formalizes roles. Adoption plan (only after founder approval): map these six colors into `tailwind.config.ts` as a new palette in a dedicated theming mission — see `ui-theme-notes.md`. **No theme change has been made.**
