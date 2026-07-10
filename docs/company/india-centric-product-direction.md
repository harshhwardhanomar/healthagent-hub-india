Status: Founder Master Direction
Last updated: 2026-07-10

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

Two entry points:

- permanent `/wisdom` hub under Understand;
- Companion opt-in after a non-emergency reply: “Would you like an Indian wisdom perspective that may support your wellbeing?”

The bot maps conversation to a wellbeing theme, never a remedy for a symptom. Supported themes: daily rhythm, emotional balance, attention, rest and food awareness.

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
- static original summaries only, clearly marked “expert review pending”;
- spiritual/secular/practical preference;
- Companion opt-in with Not now and Don't ask again;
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
