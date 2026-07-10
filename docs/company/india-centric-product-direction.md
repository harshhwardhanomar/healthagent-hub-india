Status: Founder Master Direction
Last updated: 2026-07-11

# India-Centric Product Direction

This is the single implementation brief for the founder's latest product decisions. HealthAgent Hub India remains separate from iHOS and bs_bench.

## Product promise

Help Indian families **Record · Understand · Prepare · Ask**. Organize health history, improve doctor preparation, recommend doctor type and urgency only, and offer optional evidence-transparent Indian Wisdom. Never diagnose, prescribe, change medicine, replace a practitioner, or delay emergency care.

## Returning-user experience

Every login should answer within five seconds:

1. Whose health am I viewing?
2. What meaningfully changed?
3. What is the one best next action?

Use a Today card, resume-last-task, contextual empty states, stable task-based navigation and persistent **Show me what to do** help. A one-time tour is optional; it is not the user's memory.

## Balanced guidance order

1. Emergency/safety and appropriate doctor step.
2. Understand medicine or health information.
3. Optional Indian Wisdom or lifestyle reflection.
4. Questions for a doctor, pharmacist or qualified practitioner.

## Indian Wisdom

Primary experience: Indian Wisdom appears as a compact inline card under a relevant Companion/AI Council answer when the situation is non-emergency and consent is active. It appears once per concern/topic, never after every reply. Questions with no meaningful Wisdom match receive no generic filler.

The `/wisdom` hub is chat-first: **Ask Wisdom** is the default experience and continues follow-up questions with the Ayurveda & Wellness guide. The original cards remain under a secondary **Explore texts** view for browsing, reflection and source review.

The bot maps the user's concern to an educational Indian Wisdom perspective and clearly separates:

1. modern medical checks and doctor-type guidance;
2. classical/tradition lens;
3. support ideas to discuss;
4. questions for a qualified Ayurvedic practitioner, doctor or mental-health professional;
5. source-family citations and review status.

For example, if a user asks about reversing grey hair, the modern answer must avoid cure/reversal claims. Below it, Indian Wisdom may explain the Ayurvedic lens around palitya/khalitya, routine, stress, digestion and constitution, then suggest what to track and what to ask a dermatologist or qualified Ayurvedic practitioner. It must not generate herbs, oils, rasayana, detox, doses, recipes or treatment plans.

Interactive handoff: after the inline section, the user can choose **Ask Wisdom Guide** in the same Companion thread or **Continue in Wisdom** on the dedicated chat-first page. That guide may answer follow-up questions using Indian Wisdom source families, but remains educational and practitioner-directed.

## Conversation and disclosure design

- Default model answers are 45-90 words and stay under 120 words outside emergency/crisis guidance.
- Use at most three short suggestions and one useful follow-up question.
- Give the direct answer first; do not repeat a stock closing question or disclaimer.
- Keep the general boundary in one quiet conversation footer. Show expanded safety text only when the concern needs it.
- Indian Wisdom cards show one traditional perspective, one safe action and collapsed **Sources & safety**.
- Consumer pages use **Beta · source review in progress** instead of internal “Founder testing content” panels.

## Contextual visual themes

The app shell stays familiar while page groups receive a restrained color wash: Home warm ivory/navy; Companion sky blue; Indian Wisdom saffron/ivory/leaf; AI Council indigo/violet; Timeline/Labs cool blue/lavender; records mint/teal; Doctor Summary neutral white/navy; Account fog/slate. Motion is subtle (roughly 220-280ms) and disabled when reduced motion is preferred. Emergency red remains exclusive to genuine urgency.

### Source families

- Charaka Samhita — verified edition, location and Ayurvedic-scholar review.
- Patanjali Yoga Sutras — exact sutra and commentary; do not confuse with a modern brand.
- Bhagavad Gita — verified verse and named translation/commentary; philosophical reflection only.
- Swami Rama/Himalayan tradition — exact author, work, edition, organization and permission.
- Reviewed meditation guides — evidence, limitations, distress precautions and review date.

Every card separates **classical/tradition context** from **modern evidence**. Modern translations, books and recordings require copyright review or permission.

## Bhagavad Gita and mental wellbeing

Candidate reflection themes include responsible action without fixation on results (2.47), balance without invalidating emotion (2.48), and gently returning wandering attention (6.26). These are not therapy.

Never use a verse to tell someone to suppress emotion, accept abuse, blame themselves, stop treatment or avoid professional help. Self-harm, severe distress, psychosis-like symptoms and emergencies suppress all Wisdom prompts and activate human-support routing.

## Meditation

Progression: 1 → 3 → 5 → 10 minutes. Teach supported posture, natural breathing or another attention anchor, normal mind-wandering and gentle return. Ask: **more settled · same · more distressed**. Stop when distress increases. Do not promise calm, cure, brain change or treatment replacement.

## Complementary approaches

Herbs, supplements, naturopathy and detox-related practices may appear only as education or questions for a qualified practitioner. No generated product, dose, recipe, duration, regimen or start/stop instruction. A disclaimer alone is insufficient; show evidence, interactions and contraindications.

## Medicine literacy

Explain purpose, general mechanism, relevant body systems, common effects, serious warnings, interactions, usual monitoring, source and review date. Never use fear-based organ-damage language or advise a medicine change. Primary sources: CDSCO, IPC/PvPI, MoHFW guidance and approved labels; IMA/IMA-PvPI is supplementary.

## Release plan

### Current founder/friends test

- task-based navigation and persistent guide;
- Today/continue experience;
- `/wisdom` hub behind authenticated access;
- concise inline Indian Wisdom once per relevant concern;
- Ayurveda & Wellness follow-up guide from the same chat flow;
- chat-first `/wisdom` experience with the card library under Explore texts;
- spiritual/secular/practical preference;
- quiet, expandable source/safety disclosure and persistent opt-out;
- contextual page themes and reduced-motion-safe transitions;
- emergency/mental-health boundaries remain upstream.

### Before public health guidance

- source and copyright review;
- pharmacist/doctor, Ayurvedic, philosophical/yoga and mental-health reviewers;
- source registry with expiry and withdrawal;
- comprehension and emergency-suppression tests;
- no free-form model-generated Wisdom claims.

## Success measures

- after five days away, users begin a useful task within 30 seconds;
- users distinguish classical teaching from modern evidence;
- users understand Wisdom does not treat the symptom;
- no user believes medicine should be stopped;
- no emergency receives a Wisdom prompt;
- Don't ask again is respected.

## Starter references

- Charaka e-Samhita: https://niimh.nic.in/ebooks/ecaraka/index.php
- Bhagavad Gita and Yoga Sutra: https://www.gitasupersite.iitk.ac.in/
- CDSCO: https://cdsco.gov.in/
- ICMR-NIN: https://www.nin.res.in/
- NCCIH meditation safety: https://www.nccih.nih.gov/health/meditation-and-mindfulness-effectiveness-and-safety
- WHO stress guide: https://www.who.int/publications/i/item/9789240003927
