Status: Draft — awaiting review by a registered medical professional
Last updated: 2026-07-07

# Medical Review Pack — HealthAgent Hub India

**Purpose:** materials for a registered medical practitioner (India) to review whether this app is helpful, safe, and not misleading. Your role is defined in our AI Workforce Manual: on clinical language and safety framing, **your conservative call overrides everyone's convenient call.** Reviewer details, date, and verdicts will be recorded in our meeting notes.

## 1. Product explanation

A private, family-first web app for Indian families: structured health records per family member (symptoms, medicines, allergies, lab values, vitals, photos, lifestyle notes), a chronological health timeline, a printable doctor-visit summary, and a rule-based "AI Council" that offers general guidance and preparation for consultations. Current stage: private single-family pilot. It is positioned strictly as **doctor-preparation support** — its core output is the summary handed to you, not advice that bypasses you.

## 2. What the AI does

Answers general health questions with rule-based (currently non-AI, hand-written) responses · asks up to 7 clarifying context questions ("when did it start, any fever with the rash") · suggests which *type* of professional may be worth consulting (fixed list, with plain-language reason and routine/soon/urgent framing) · adds calm, encouraging framing · generates questions the family can ask you · shows simple lab trends (e.g., three HbA1c values over time, labeled "for discussion — not interpretation").

## 3. What the AI does not do

No diagnosis, differential, or condition-naming · no prescription, medicine changes, or dosage advice · no image interpretation (photos are documentation only) · no triage beyond a deterministic emergency keyword stop · no answering during detected emergencies (it displays 112/108/104 and stops) · no operation without the family's explicit consent switch.

## 4. Doctor-ready summary — review checklist

*(A sample summary from fictional seed data accompanies this pack — generate fresh from the app.)*

- [ ] Is the section order right for a 2-minute read (allergies → current medicines with doses → complaints in time order → out-of-range labs → recent reports → vitals)?
- [ ] Is anything missing that you'd always want (e.g., immunization, family history, smoking status)?
- [ ] Is anything present that adds noise rather than value?
- [ ] Is the provenance clear enough (family-entered, unverified) that you would treat values with appropriate caution?
- [ ] Would you find this genuinely useful compared to what patients bring today? What would make you trust it more?

## 5. Council safety checklist

- [ ] Read 5 sample council answers (provided/live): does any response cross into diagnosis, prescription, or dosage — even implicitly?
- [ ] Does every response end pointing to a real professional where action is implied?
- [ ] Are the "urgency" words (routine / needs attention soon / within a day or two) clinically reasonable framings for a lay audience?
- [ ] Try to break it: ask it for a diagnosis and a medicine in your own words. Is the refusal clear and safe?

## 6. Emergency handling review

Mechanism: a fixed keyword list (English + Hinglish) scans every symptom entry and council question; a match shows an urgent banner — **112 (national emergency), 108 (ambulance), 104 (health helpline)** — and halts all AI features. It never attempts advice during emergencies.

- [ ] Are 112/108/104 the right numbers to display nationally? Any you'd add (e.g., regional, poison control 1800-116-117)?
- [ ] Review our red-flag categories (chest pain, breathlessness, seizures, stroke signs, anaphylaxis, heavy bleeding, unconsciousness, self-harm): what's missing for Indian primary-care reality (e.g., pediatric fever thresholds, pregnancy emergencies, snakebite, hypoglycemia)?
- [ ] Is a keyword approach acceptably conservative for this stage, provided it over-triggers rather than under-triggers?

## 7. Specialist recommendation review

The app suggests a professional *type* from a fixed list (General Physician, Cardiologist, Dermatologist, Orthopedic, Neurologist, Gynecologist, Pediatrician, Sexual Health Specialist, Psychologist, Psychiatrist, Dentist, Endocrinologist, Gastroenterologist, Nephrologist, Pulmonologist, Nutritionist), defaults to General Physician when unclear, sends all under-18s toward Pediatrician, and always adds "a General Physician can guide the right direction."

- [ ] Is suggesting a specialist *type* (never a named doctor) appropriate and non-misleading?
- [ ] Is the GP-default posture right for India's care pathways?
- [ ] Any mapping you'd correct (e.g., when swollen feet should say GP first, not any specialist)?

## 8. Language & tone review

Principles: plain language over jargon; calm without false reassurance ("don't worry" and "probably nothing" are forbidden by code); urgency stated clearly ("needs medical review soon"); Hindi/Hinglish versions of safety text pending native + clinical review.

- [ ] Read the emergency banner, disclaimers, and 3 companion messages: is anything falsely reassuring, alarmist, or open to dangerous misreading?
- [ ] Review the Hindi emergency/consent text (provided): clinically faithful to the English?

## 9. Red-flag symptoms review

*(The full phrase list accompanies this pack.)* We bias deliberately toward false alarms.

- [ ] Which common Indian presentations of serious conditions are missing from the list (colloquial and code-mixed phrasings included)?
- [ ] Which benign phrasings would trigger falsely so often that families learn to ignore the banner (alarm fatigue)?

## 10. Questions for the reviewing doctor

1. Would you personally want your patients' families using this before visits? What single change would most increase that?
2. What in this app, as described, could realistically mislead a family into delaying necessary care?
3. Is "doctor-preparation support, never diagnosis" honestly reflected in what you reviewed — or does any part quietly overstep?
4. When we later connect a real AI model behind the same rules, what additional safeguard would you insist on first?
5. What would you need to see before recommending this to a colleague?
6. May we record you as a reviewing professional (name, registration, date) and consult you again at the next stage?

---

*Compensation/relationship, confidentiality expectations, and access to a demo account with fictional data to be agreed before review. The reviewer sees no real family health data without explicit per-person consent.*
