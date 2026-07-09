# Demo Runbook

Last updated: 2026-07-09

## AI Council consent for the demo account

Before showing Health Companion or AI Council with fake demo data:

1. Log in to the demo account.
2. Open Settings.
3. Find "Allow the AI Council to read health entries."
4. Turn it ON.
5. Open Companion or Council and use synthetic demo data only.

If the switch is OFF or missing, Companion and Council must stay blocked with this message: "To use Health Companion / AI Council, please turn on AI Council consent in Settings."

## Floating Health Companion demo

1. Log in to the demo account.
2. Confirm the bottom-right "Health Companion" button is visible on Dashboard, Timeline, Photos, Council, and Summary.
3. With AI Council consent ON, click the button. It should open the existing Health Companion page for the active demo member.
4. Return to Settings and turn AI Council consent OFF.
5. Click the bottom-right "Health Companion" button again.
6. Expected: it should not open the companion flow. It should show the consent message and an Open Settings button.
7. Point out the footer: "Not for emergencies. For severe symptoms call 112/108."

Use fake demo data only. Do not enter real symptoms, reports, medicines, doctor names, clinic names, hospital names, phone numbers, or addresses.

## "I remembered something else" demo

Council:

1. Open Council and ask a fake demo question.
2. After the result appears, type one extra fake detail in "Anything else you remembered?"
3. Click "Update and rerun."
4. Expected: a new mock Council result appears using the original question plus the remembered detail. Older Council sessions stay visible and are not deleted.

Doctor summary:

1. Open Summary and click "Generate fresh summary."
2. Type one extra fake detail in "Anything else you remembered?"
3. Click "Update and rerun."
4. Expected: the displayed summary updates with an "Additional remembered information" section.

Limitation for friends testing: remembered details are session-level helper text. They help rerun Council/summary preparation, but they do not create or edit structured health records like symptoms, medicines, labs, or vitals. If the detail is important, add it later through the correct vault screen.

## Mobile camera photo upload test

1. Open the app on a phone.
2. Log in to the demo account and choose a demo member.
3. Open Photos.
4. Tap the photo file picker.
5. Confirm the phone offers camera capture and gallery/photo library options.
6. Choose or take a fake, non-sensitive image only.
7. Select what the photo shows, tick the private-storage consent checkbox, and upload.
8. Expected: the image uploads to the private photo record flow and appears in the photo grid.

Do not upload real symptoms, faces, IDs, reports with names, prescriptions, addresses, phone numbers, or any sensitive document during friends testing.

## Medicine prescription upload demo

1. Open Medicines on a phone.
2. Tap "Upload prescription."
3. Tap the prescription photo picker.
4. Confirm the phone offers camera capture and gallery/photo library options.
5. Choose or take a fake, non-sensitive prescription-style image only.
6. Confirm the image preview appears.
7. Read the warning: "Please check carefully. Prescription photo extraction can be wrong."
8. Manually type a fake medicine name, dosage, frequency, and notes from the image.
9. Click "Add as medicine."
10. Expected: the medicine is saved only after this manual confirmation.

Limitation for friends testing: prescription images are preview-only in V1. They are not uploaded, stored, or sent to any OCR/LLM/API. Automatic extraction is marked as coming soon.

## Companion specialist guide demo

1. Open Health Companion with AI Council consent ON.
2. Type: "I want to talk to dermat about hair fall and scalp itching."
3. Expected: the chat shows "Dermatologist-style guidance" and asks safe follow-up questions about location, duration, itching/burning, worsening, recent products, and photos.
4. Add fake notes in "Notes from these questions."
5. Click "Use these notes for doctor-type guidance."
6. Expected: the result says "Doctor type worth consulting: Dermatologist" and explains it is based on the described pattern, not a diagnosis.
7. Confirm it shows "What to tell the doctor" and does not name doctors, clinics, hospitals, medicines, pharmacies, prescriptions, or dosage.

Limitation for friends testing: specialist guide notes are kept in the current Companion session only. They help prepare the doctor-type recommendation, but they do not create permanent structured health records.

## Companion structured intake demo

Use fake data only.

1. Open Health Companion with AI Council consent ON.
2. Type: "I have fever and cough for 2 days, severity 4/10."
3. Expected: Companion detects a Symptoms-style draft, asks follow-up questions, and shows "I prepared this entry. Please confirm before saving."
4. Edit any draft field if needed.
5. Click "Save to record."
6. Expected: the fake symptom is saved only after confirmation.
7. Try category chips with fake examples:
   - "I am allergic to penicillin" -> Allergy draft
   - "I am taking metformin twice a day" -> Medicine draft
   - "I slept badly and smoked today" -> Lifestyle draft
   - "My BP is 150/95" -> Lab/Vitals draft
   - "I want to ask council about my mother's sugar report" -> Ask Council draft

Limitations for friends testing: simple home vitals can be saved, but lab report extraction is not included. Photo/prescription requests route users to the existing upload/manual confirmation flows instead of saving from Companion.
