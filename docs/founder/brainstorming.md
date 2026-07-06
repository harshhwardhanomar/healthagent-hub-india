Status: Living Document
Last updated: 2026-07-07

# Brainstorming

**Purpose:** store raw ideas. **No decisions. No filtering.** Bad ideas are welcome — they keep good ideas company, and judging ideas at capture time kills the habit of writing them down.

**Why it exists:** a solo founder's ideas arrive at the worst times (during a doctor visit, at 2 a.m.) and vanish by morning. This file is the capture net. Evaluation happens *later*, on purpose, using the decision framework in `founder-bible.md`.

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
- **Potential Value:** what it could do for families or the product.
- **Potential Problems:** cost, safety, complexity, mission drift.
- **Status:** Thinking | Researching | Accepted | Rejected
```

---

## Ideas

### AI specialist recommendation

- **Idea:** the AI Council tells families which *type* of specialist their pattern is worth showing.
- **Why:** "which doctor do I even go to?" is one of the most common real family questions.
- **Potential Value:** saves wrong-specialist visits (time, money); high value, low risk if it never names conditions.
- **Potential Problems:** must not slide into diagnosis; wording is everything.
- **Status:** Accepted → [P-001](proposals/P-001-specialist-recommendation.md)

### Expanded medical council

- **Idea:** grow the specialist roster (dermatologist, dentist, gynecologist, pediatrician, sexual health, psychologist, psychiatrist).
- **Why:** a family's real needs span far more than general medicine; some topics (sexual health, mental health) are exactly where private, judgment-free guidance matters most in India.
- **Potential Value:** broader usefulness per family member; stigma-sensitive topics served safely.
- **Potential Problems:** each agent needs safety design; mental-health agents touch crisis territory; cost if routing is sloppy.
- **Status:** Accepted → [P-002](proposals/P-002-expand-medical-council.md)

### Health companion agent

- **Idea:** an always-on empathetic companion that reduces panic, encourages habits, celebrates progress, explains reports gently.
- **Why:** health anxiety is real; families need calm as much as they need facts.
- **Potential Value:** emotional layer could drive retention and make the app feel human.
- **Potential Problems:** empathy must never soften urgency — the hardest safety line in the product; risk of unhealthy reliance.
- **Status:** Accepted → [P-003](proposals/P-003-health-companion-agent.md)

### Voice entry for elders

- **Idea:** speak a symptom instead of typing it; app structures it.
- **Why:** older family members won't fill forms; they will talk.
- **Potential Value:** unlocks self-logging for the parents' generation.
- **Potential Problems:** speech-to-structure accuracy; Hindi/Tamil support needed to be real; emergency scan must run on the transcript.
- **Status:** Thinking

### Lab report photo → structured values

- **Idea:** photograph a lab report; app extracts values for confirmation before saving.
- **Why:** manual lab entry is the highest-friction part of the vault.
- **Potential Value:** dramatically faster data entry; more complete lab history.
- **Potential Problems:** extraction errors feeding health data — human confirmation is non-negotiable (ADR-004 reasoning).
- **Status:** Researching

### Vaccination & preventive-care tracker

- **Idea:** track vaccinations and age-based screening reminders (per Indian schedules).
- **Why:** Diya persona — parents keep vaccination cards on paper; adults skip screenings nobody reminds them of.
- **Potential Value:** preventive care is the highest-leverage health intervention; naturally timeline-shaped.
- **Potential Problems:** reminder logic edges toward medical advice; schedules must come from official Indian sources.
- **Status:** Thinking

### Family health report — monthly digest

- **Idea:** a monthly one-pager: what got logged, trends, upcoming renewals/refills.
- **Why:** gives the Family Health Manager a payoff for consistent logging.
- **Potential Value:** habit reinforcement; makes invisible progress visible.
- **Potential Problems:** could feel like noise if data is sparse.
- **Status:** Thinking
