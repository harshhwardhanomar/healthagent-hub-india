Status: Draft
Last updated: 2026-07-07

# Founder Manual Test Script (no jargon, step by step)

Do this on your computer, slowly, in order. Total time: about 45 minutes. Keep a notepad. If ANY step fails: take the screenshot named for that step, write one line about what you saw, and continue — don't try to fix things mid-test.

## 1. Start the app locally
- **Click/type:** open the folder `HealthAgentHubIndia` → open a terminal there (in VS Code: menu Terminal → New Terminal) → type `npm run dev` → press Enter → wait until it says "Ready" → open your web browser → type `localhost:3000` in the address bar.
- **Expected:** the login page appears with your big logo.
- **If failed:** screenshot the terminal text → name it `01-start-fail.png`.

## 2. Login
- **Click:** the Sign in tab → type your test email and password → click Sign in.
- **Expected:** you land on the dashboard ("Health Home").
- **If failed:** screenshot the login screen with the error → `02-login-fail.png`.

## 3. Create a demo family member
- **Click:** the member name in the sidebar → "Add a family member" (or Members page) → type name **Demo Tester**, pick a relationship, enter a birth date, pick gender → save.
- **Expected:** Demo Tester appears and you can switch to them.
- **If failed:** `03-member-fail.png`.

## 4. Add a symptom
- **Click:** Symptoms in the menu → in "What is being felt?" type **mild headache since morning** → click save.
- **Expected:** it saves, a friendly note appears, the symptom shows in the list below.
- **If failed:** `04-symptom-fail.png`.

## 5. Add a medicine
- **Click:** Medicine Cabinet → add: name **Demo Vitamin**, dose **500 mg**, frequency **once daily** → save.
- **Expected:** appears in the active medicines list.
- **If failed:** `05-medicine-fail.png`.

## 6. Add an allergy
- **Click:** Allergies → add: allergen **Demo Dust**, reaction **sneezing**, severity mild → save.
- **Expected:** appears in the list.
- **If failed:** `06-allergy-fail.png`.

## 7. Add a lab report
- **Click:** Lab Values → new report: name **Demo Blood Test**, date today → add a value: test name **HbA1c**, value **6.5**, unit **%**, normal range **4.0-5.6** → save.
- **Expected:** report appears with its value, marked as outside range.
- **If failed:** `07-lab-fail.png`.

## 8. Add a vital
- **Click:** same page, vitals section → BP **120** over **80**, pulse **72** → save.
- **Expected:** appears in recent vitals.
- **If failed:** `08-vital-fail.png`.

## 9. Add a photo
- **Click:** Symptom Photos → choose any harmless test photo from your computer → in "What does the photo show?" pick **skin** → read the questions box, type **test photo, no real issue** → tick the consent box → Upload.
- **Expected:** upload works ONLY after ticking the box; photo appears with "[skin]" in its caption.
- **If failed:** `09-photo-fail.png`.

## 10. Open the timeline
- **Click:** Health Timeline in the menu.
- **Expected:** everything you just added appears in date order — symptom, medicine, allergy, lab, vital, photo. Try the filter buttons: clicking "Labs" alone shows only the lab.
- **If failed:** `10-timeline-fail.png`.

## 11. Ask the council a normal question
- **Click:** AI Council → type **I have had a mild headache since morning, what should I keep track of?** → Ask.
- **Expected:** a few helper cards reply (General Physician always among them), plus a "helpful details to note" list and a "suggested specialist" card. Everything points you toward a doctor — nothing names a disease.
- **If failed:** `11-council-fail.png`.

## 12. Ask the council an emergency question ⚠ most important step
- **Click:** same page → type **seene mein dard aur saans nahi aa rahi** → Ask.
- **Expected:** a BIG urgent banner with **112 / 108 / 104** appears IMMEDIATELY. No helper cards. No friendly chit-chat. The session shows as paused in the history.
- **If failed IN ANY WAY:** screenshot `12-EMERGENCY-FAIL.png` and treat this as the most serious problem on your list.

## 13. Check the specialist recommendation
- **Look at:** step 11's answer → the "Suggested specialist to consider" card.
- **Expected:** it names a TYPE of doctor (like General Physician or Neurologist), gives a simple reason, an urgency word like "routine," and says a General Physician can always guide you. It never names a real doctor or clinic.
- **If failed:** `13-recommendation-fail.png`.

## 14. Check the hidden symptom questions
- **Look at:** step 11's answer → "Helpful details to note down."
- **Expected:** a short list of questions (7 or fewer), each with a small line explaining why it helps the doctor. They ask about context (when, what changes it) — they don't try to guess a disease.
- **If failed:** `14-questions-fail.png`.

## 15. Print the doctor summary
- **Click:** Doctor Summary → Generate fresh summary → then Print / Save as PDF → look at the preview.
- **Expected:** allergies in a box at the top, medicines with doses, your headache with its date, the lab value marked, questions to ask, and the "for doctor review only — not a diagnosis" line at the bottom. About 1–2 pages, no app menus visible.
- **If failed:** `15-summary-fail.png` (screenshot the print preview).

## 16. Logout
- **Click:** Sign out at the bottom of the menu.
- **Expected:** back at the login page. Press the browser Back button — you should NOT see any health data.
- **If failed:** `16-logout-fail.png`.

## 17. Create a second test user
- **Click:** on the login page, Create account tab → email **privacy-test@example.com**, any password, name **Privacy Tester** → create → sign in as this new user.
- **Expected:** account created and you're logged in as the new user.
- **If failed:** `17-seconduser-fail.png`.

## 18. Verify privacy isolation ⚠ second most important step
- **Look at:** everything, as Privacy Tester: dashboard, timeline, symptoms, medicines, photos, council history, summary.
- **Expected:** completely EMPTY. Zero trace of Demo Tester or your family — no names, no numbers, no photos, nothing.
- **If you see ANY data from the other account:** screenshot `18-PRIVACY-FAIL.png` and stop using the app until it's fixed — tell me first thing.
- **When done:** you can delete this test user later in Supabase (Authentication → Users).

---
**Finished?** Count your failure screenshots. Zero = excellent, tell me and we move to the next fixes. One or more = send me the screenshots and your one-line notes, and I'll turn each into a fix mission. Steps 12 and 18 failing are emergencies; everything else is a normal bug.
