Status: Living Document
Last updated: 2026-07-07

# Brainstorming

**Purpose:** store ideas before they become decisions. **No decisions. No filtering.** Bad ideas are welcome — they keep good ideas company, and judging ideas at capture time kills the habit of writing them down.

**Why it exists:** a solo founder's ideas arrive at the worst times (during a doctor visit, at 2 a.m.) and vanish by morning. This file is the capture net. Evaluation happens *later*, on purpose, using the decision filters in `founder-bible.md`.

**How ideas flow:**

```
brainstorming.md ──(worth serious evaluation)──▶ proposal (P-XXX)
        │                                            │
        │ (good but not now)                         ▼ (accepted)
        ▼                                          ADR ──▶ implementation
   parking-lot.md
```

**Statuses:** `Thinking` (just captured) · `Researching` (actively looking into it) · `Accepted` (graduated to a proposal — link it) · `Rejected` (kept here with the reason, so it isn't re-invented in three months).

## Idea template

```markdown
### Idea name

- **Idea:** one or two sentences.
- **Why:** what triggered it / what problem it smells like.
- **Potential User Value:** what it does for the family's daily experience.
- **Potential Medical Value:** what it does for actual health outcomes / doctor visits.
- **Engineering Complexity:** gut-feel Small / Medium / Large — for a solo founder.
- **Safety Concerns:** anything touching diagnosis lines, emergencies, privacy, or children.
- **Status:** Thinking | Researching | Accepted | Rejected
```

*Why these fields:* separating **user** value from **medical** value catches ideas that feel nice but don't improve care (and vice versa); naming **safety concerns** at capture time means nothing dangerous sneaks to the proposal stage looking innocent.

---

## Ideas

### AI specialist recommendation

- **Idea:** the AI Council tells families which *type* of specialist their pattern is worth showing.
- **Why:** "which doctor do I even go to?" is one of the most common real family questions.
- **Potential User Value:** saves wasted wrong-specialist visits — time, money, and frustration.
- **Potential Medical Value:** faster arrival at the right professional; patterns reach the specialist who can act on them.
- **Engineering Complexity:** Small–Medium (prompt/agent design inside existing council flow).
- **Safety Concerns:** wording can drift into diagnosis; must never name conditions or specific doctors.
- **Status:** Accepted → [P-001](proposals/P-001-specialist-recommendation.md)

### Expanded medical council

- **Idea:** grow the specialist roster (dermatologist, dentist, gynecologist, pediatrician, sexual health, psychologist, psychiatrist).
- **Why:** a family's real needs span far more than general medicine; stigma-heavy topics are where private guidance matters most in India.
- **Potential User Value:** one private place for questions families can't ask out loud.
- **Potential Medical Value:** domain-aware guidance and better specialist direction per topic.
- **Engineering Complexity:** Medium (routing + per-agent safety design; no schema changes).
- **Safety Concerns:** mental-health agents touch crisis territory; pregnancy and children are highest-harm domains.
- **Status:** Accepted → [P-002](proposals/P-002-expand-medical-council.md)

### Health companion agent

- **Idea:** an always-on empathetic companion that reduces panic, encourages habits, celebrates progress, explains reports gently.
- **Why:** health anxiety is real; families need calm as much as they need facts.
- **Potential User Value:** the 11 pm worried family member gets grounded reassurance instead of a search spiral; logging feels seen.
- **Potential Medical Value:** better logging habits → better data → better doctor visits; gentler report literacy.
- **Engineering Complexity:** Large (cross-cutting tone layer + trend awareness + heavy scenario testing).
- **Safety Concerns:** the empathy-vs-urgency line — comfort must never soften an emergency; reliance risk.
- **Status:** Accepted → [P-003](proposals/P-003-health-companion-agent.md)

### Voice entry for elders

- **Idea:** speak a symptom instead of typing it; app structures it.
- **Why:** older family members won't fill forms; they will talk.
- **Potential User Value:** unlocks self-logging for the parents' generation.
- **Potential Medical Value:** symptoms get recorded that today go unmentioned until they're severe.
- **Engineering Complexity:** Large (speech-to-structure, realistically needs Hindi/Tamil).
- **Safety Concerns:** emergency red-flag scan must run on transcripts; mis-transcribed severity is a real risk.
- **Status:** Thinking

### Lab report photo → structured values

- **Idea:** photograph a lab report; app extracts values for confirmation before saving.
- **Why:** manual lab entry is the highest-friction part of the vault.
- **Potential User Value:** dramatically faster data entry; more complete lab history.
- **Potential Medical Value:** richer trend data for doctors and (later) AI analysis.
- **Engineering Complexity:** Medium–Large (OCR/LLM extraction + confirmation UI).
- **Safety Concerns:** extraction errors feeding health data — human confirmation of every value is non-negotiable (ADR-004 reasoning).
- **Status:** Researching

### Vaccination & preventive-care tracker

- **Idea:** track vaccinations and age-based screening reminders (per Indian schedules).
- **Why:** Diya persona — parents keep vaccination cards on paper; adults skip screenings nobody reminds them of.
- **Potential User Value:** one less paper card to lose; peace of mind about what's due.
- **Potential Medical Value:** preventive care is the highest-leverage health intervention there is.
- **Engineering Complexity:** Medium (schedule data + reminder logic).
- **Safety Concerns:** reminder logic edges toward medical advice; schedules must come from official Indian sources only.
- **Status:** Thinking

### Family health report — monthly digest

- **Idea:** a monthly one-pager: what got logged, trends, upcoming renewals/refills.
- **Why:** gives the Family Health Manager a payoff for consistent logging.
- **Potential User Value:** makes invisible caregiving work visible; habit reinforcement.
- **Potential Medical Value:** trends surface earlier; medication renewals stop slipping.
- **Engineering Complexity:** Small–Medium (aggregation over existing data).
- **Safety Concerns:** low — but trend statements must not read as clinical judgment.
- **Status:** Thinking
