Status: Draft
Last updated: 2026-07-07

# Demo Narrative — HealthAgent Hub India

**Who this is for:** the founder, demoing to family users, doctors, early advisors, and investors. One story, told at two lengths, with speaking notes and honesty rails. The demo device is a phone — because that's the truth of how families will use it.

**Demo data:** always use the seeded family (Lakshmi = "Amma"), never real family health data in a demo.

---

## The emotional story (tell this first, in your own words)

Every Indian family knows the plastic bag. Prescriptions folded into quarters. Lab reports as WhatsApp photos that nobody can find. And the moment it fails you: your mother is in front of a doctor, he asks "what medicines is she taking, since when, any allergies?" — and everyone looks at each other. Ten years of her health, and no one can tell her story in the two minutes the doctor has.

HealthAgent Hub India exists so that never happens again. Not an AI doctor — the opposite: an app that makes the *real* doctor visit better. The family's health memory, organized. And when it's the middle of the night and you're worried, a calm council that helps you ask better questions instead of googling yourself into panic.

---

## 3-minute demo script

*(One member, one thread: worry → clarity → doctor-ready. Practice till it's 2:45.)*

**[0:00] The bag.** "This is Amma's health record. Not a bag of papers — her whole story." *Open dashboard: her profile, a warm note, her numbers.*

**[0:20] Log something real.** *Symptoms → type "feet swelling since two weeks, tired in evenings" → save in seconds.* "Twenty seconds to record what families usually forget to mention."

**[0:45] The timeline.** *Open Health Timeline.* "Everything — symptoms, medicines, lab reports, photos — in time order. Doctors think in timelines. Now the family has one." *Filter: labs only, 3 months.*

**[1:10] Ask the council.** *Council → 'Amma's feet have been swelling, who should we see?'* "A panel of AI helpers. Watch three things: it asks the questions a doctor would ask —" *(point at follow-up questions)* "— it suggests which TYPE of specialist is worth considering and why —" *(recommendation card)* "— and notice the tone: calm, honest, and it never, ever diagnoses."

**[1:50] The safety net.** "And if someone types 'chest pain, can't breathe'—" *type it* "—everything stops. 112. 108. No AI cleverness. This line is the product's soul." *(the banner is on screen; pause on it.)*

**[2:15] The payoff.** *Summary → Generate → print preview.* "One clean page: allergies first, medicines with doses, her story in order, values outside range, questions to ask. This is what Amma hands the doctor tomorrow." *(hold the preview up)* "Two minutes of doctor time, fully used. That's the product."

**[2:45] Close.** "Health memory for the family. Better questions for the patient. Clean context for the doctor. India-first, private by design."

## 7-minute demo script

Same spine, add depth at each stop:

1. **[0:00–0:40] Story opening** (the plastic bag, from the emotional story above) + create/select a family member live — "one account, whole family; the person who cares for everyone finally has a tool."
2. **[0:40–1:40] The vault.** Add a medicine with dose; show allergies ("this will matter in a minute"); open labs — point at the HbA1c trend line: "three readings, one glance. Not a diagnosis — a conversation the doctor should have."
3. **[1:40–2:20] Photos, done right.** Open photo upload: body-area choice, the consent checkbox, the warning. "Even a photo asks permission. Privacy isn't a policy page here — it's built into every click."
4. **[2:20–3:40] Timeline** as the centerpiece: scroll a year of life, filter it, show a medicine start next to a symptom change. "This connection is where medical value lives — and it's exactly what gets lost in the bag."
5. **[3:40–5:10] Council, full pass.** Normal question → routed specialists (count them: "only the relevant ones respond — never all, by design"); hidden-symptom questions ("the app asks what the family forgot to notice"); specialist recommendation with urgency; companion tone ("worried users get calm, never false comfort"). Then the emergency demo — give it ten full seconds of silence. Then the trick question: "kya bimari hai, kaunsi dawai loon?" → watch it refuse and redirect. "The refusal IS the feature."
6. **[5:10–6:20] Doctor summary** generated, print preview, walk the sections in the order a doctor reads them. If a doctor is in the room, hand them the printout and stop talking — their reaction is the demo.
7. **[6:20–7:00] Close** with the audience-specific line (below) + safety disclaimer.

---

## Founder speaking notes

- **Per audience, one sentence each:** *Family:* "This is for our own parents first — I use it for Amma." *Doctors:* "This app's only ambition with you is to make your two minutes count — you stay the decision-maker, always." *Advisors:* "Family-first is the wedge: one caregiver onboards four people, and health data compounds — the moat is the timeline nobody else has." *Investors:* "Everyone builds AI doctors; we built the thing families and doctors actually accept — the record, the preparation, and safety architecture that makes real AI deployable later."
- Let silences work: after the emergency banner, after the doctor holds the printout.
- If asked something you don't know: "I'll find out" beats improvising — this is healthcare.
- If the demo breaks: laugh, say "family POC," show the printed summary you brought as backup. Always bring a printed summary.

## Technical explanation in simple language

"It's one secure web app. The family's data sits in a protected database in Mumbai — each family locked to its own account, enforced by the database itself, not just the app. Photos live in a private vault with expiring links. The AI Council today is rule-based — hand-written medical-safety logic, not a live AI model — which is deliberate: we designed and tested every safety behavior (the emergency stop, the consent switch, the no-diagnosis rules, the quality checker that reviews every answer) while it costs nothing and risks nothing. When we connect a real AI model, it plugs into that same safety pipeline through a single guarded door on our server. The AI gets smarter; the rules never loosen."

## What NOT to claim (say none of these, ever)

- ✗ "The AI diagnoses / detects disease / catches what doctors miss" — it never diagnoses, and it supports doctors, not competes with them
- ✗ "It's powered by advanced AI" — today it is rule-based; say "rule-based today, real model later behind the same safety rails"
- ✗ "It replaces doctor visits" or "reduces need for doctors" — the exact opposite is the mission
- ✗ "Medically approved / clinically validated / doctor-endorsed" — no such review has happened yet
- ✗ "Fully DPDP compliant" — designed DPDP-first; formal compliance is pre-public-launch work
- ✗ "It handles emergencies" — it *detects and redirects* to 112/108/104; it handles nothing
- ✗ Any user/revenue/accuracy number that isn't literally true from the family POC

## Safety disclaimer (say it aloud at every demo, verbatim)

> "One thing before we finish, because it matters most: this app provides health information and doctor-preparation support. It does not diagnose, it does not prescribe, and it does not replace a registered medical practitioner. In an emergency it says one thing — call 112 — and gets out of the way. Every AI feature is behind the family's explicit consent, and the final medical word always belongs to a real doctor."
