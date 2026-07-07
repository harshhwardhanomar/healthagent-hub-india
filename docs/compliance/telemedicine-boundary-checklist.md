Status: Draft — boundary checklist, not legal advice
Last updated: 2026-07-07

# Telemedicine Boundary Checklist

**Position:** the app is a family record-keeping and doctor-preparation tool. It is not an RMP, provides no consultation, and must never be mistakable for one. This checklist keeps that boundary verifiable.

- [x] **Not an RMP, never claims to be:** no consultation language anywhere; disclaimer on every AI surface ("does not diagnose, prescribe, or replace a registered medical practitioner")
- [x] **No diagnosis:** enforced three ways — input redirect for demands, persona rules, output QC patterns; verified by council test cases 25 + universal fail conditions
- [x] **No prescription:** same three layers; test case 26
- [x] **No dosage change advice:** QC dosage patterns; loophole #3 (stop-medicine intents) needs a designed response — tracked as FIX
- [x] **Doctor-ready summary supports physical consultation:** the core output is *for* the physical visit; provenance disclaimer tells the doctor it's family-entered data
- [x] **Emergency escalation, not handling:** red-flag → 112/108/104 + full AI stop; the app never triages or advises during emergencies
- [ ] **Boundary survives translation:** Hindi/Hinglish strings reviewed so no phrasing implies consultation (pending founder review)
- [ ] **Boundary survives the real-LLM phase:** same checklist re-run when M-017 ships; guard must hold the line the prompts only request
- [ ] **Marketing/demo language discipline:** demo-narrative "what not to claim" list followed in every external conversation
- [ ] **Medical reviewer confirmation:** a registered practitioner reviews and confirms the boundary reads honestly (medical-review pack Q3)

**Standing rule:** any feature idea that puts the app between a patient and an RMP's judgment (triage scores, treatment suggestions, tele-consults) fails the non-goals test and this checklist — it needs a founder decision + legal review *before* a proposal, not after code.
