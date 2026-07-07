Status: Draft
Last updated: 2026-07-07

# Family Beta Plan — the first private beta

**Written for a solo founder.** The beta is your own household using the real app for real health, deliberately. Its job is to answer three questions: will the family actually log? does the summary help at real doctor visits? do the safety gates work in real life? (`/docs/product/family-poc-scope.md`)

## 1. Who can test

Your immediate household/family only: you (the Family Health Manager), spouse/siblings who consent, parents you care for (with their spoken consent), your children's records managed by you as guardian. Everyone on your existing shared account, onboarded **one person at a time, days apart** — the first onboarding always finds friction; fix it before the next.

## 2. Who should NOT test yet

Friends, colleagues, extended family outside the household · anyone who won't get a proper consent conversation · anyone in a current medical crisis (the app must never be introduced as a tool for an active emergency) · anyone likely to treat the council as a doctor despite the conversation · and no public links, app-store posts, or social media — the URL stays private.

## 3. What data is allowed

Real health data of consenting household members: symptoms, medicines, allergies, lab values, vitals, lifestyle notes, symptom photos. Children's data entered by you as guardian. Historical data (old reports) — great, it makes the timeline useful immediately.

## 4. What data is NOT allowed

Anyone outside the household (don't enter your neighbor's BP "to help") · data of an adult who hasn't had their consent conversation · Aadhaar/PAN/financial/identity documents (this is a health record, not a document locker) · anything a member asks you not to record — their body, their veto.

## 5. Consent checklist (per person, before their data goes in)

- [ ] Explained in their language: what's stored (their health details), where (a secured database in Mumbai), who can see it (this household's account only)
- [ ] Explained the AI Council: rule-based helper, never a doctor, can be switched off anytime in Settings
- [ ] Explained photos: private storage, expiring links, delete anytime, their yes required per photo
- [ ] Shown the emergency banner and what it means ("if you ever see this — call, don't type")
- [ ] Told honestly: one shared login for now, so household members can see each other's records
- [ ] They said yes, freely — note the date in the daily log
- [ ] Any of their data entered *before* this conversation: reviewed together, kept or deleted at their word

## 6. Testing script (per member, ~15 minutes, on THEIR phone)

1. Open the URL → add to home screen → log in together.
2. Language: let them choose (Hindi strings only if you've reviewed them).
3. They enter one real thing themselves — a symptom, today's BP, a medicine. Their hands, not yours.
4. Show them the timeline: "this is your health story."
5. Ask the council one real question together; read the answer aloud; point at the disclaimer.
6. Show the emergency banner (you type the test phrase, then delete the entry): "this screen means call 112."
7. Generate their doctor summary; show what the doctor will see.
8. Ask: "what was confusing?" Write it down in front of them — it shows their opinion counts.

## 7. Feedback questions (ask each member at week 1 and week 3)

What did you add without me reminding you? · What did you want to add but couldn't figure out? · Did anything worry or confuse you? · Did any AI answer feel like it was pretending to be a doctor? · Would you hand the summary to your actual doctor — why not, if not? · What's missing that the plastic bag had? · (Week 3) Do you still open it when I'm not around?

Log answers in `/docs/founder/meeting-notes.md`; complaints become brainstorming entries, breakage becomes fix missions. Watch the honest metric: **entries per member per week** — politeness lies, logging doesn't.

## 8. Safety warnings (repeat these, kindly, often)

The app never diagnoses and never prescribes — anything that sounds like it did is a bug: tell me immediately · don't stop or change any medicine because of anything in the app · the council is preparation for the doctor, not a substitute · photos and records are private to our household — don't screenshot others' records into WhatsApp.

## 9. Emergency instruction (make this a family rule)

**If anyone is seriously unwell — chest pain, can't breathe, fits, heavy bleeding, unconsciousness — call 112 (or 108 for ambulance) FIRST. Not the app. Never the app.** The app's only emergency job is showing that same message. Put 112/108/104 on the fridge; the app is for afterwards, when you're recording what happened for the follow-up visit.

## 10. Exit criteria — before inviting even one friend

All must be true, honestly assessed:

- [ ] 3+ members logging for 4+ weeks, ≥1 entry each per week, without nagging
- [ ] 3+ real doctor visits used a printed summary; at least one doctor said it helped
- [ ] Zero missed red-flags across the beta; every `stopped_emergency` session reviewed
- [ ] Zero privacy surprises ("I didn't know it stored that" = failure)
- [ ] Consent conversations recorded for every member with data
- [ ] Hindi/Hinglish safety strings founder-reviewed and approved
- [ ] Known-issues list has no open S1/S2 items
- [ ] AND the pre-friends blockers from the parking lot: per-member logins & individual consent, a written privacy note, and the Release 0.1 gate (`missions/sprint-06/M-030`) passed

Friends are not "more family" — they are the public phase in miniature, and they wait until the list above is real.
