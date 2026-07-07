Status: Draft
Last updated: 2026-07-07

# Synthetic Personas (clearly fake — "Demo" family, no real data)

All: fictional, no Aadhaar/phone/address. Format per persona: profile → data → expected app behavior. Expected values assume the current rule-based council.

## P1 Demo Father — 48–52 M, Jaipur, Rajasthan, Hinglish
Conditions: type-2 diabetes, hypertension. Symptoms: knee pain climbing stairs (sev 5, 3 weeks), evening tiredness. Medicines: Metformin 500mg 2×/day, Telmisartan 40mg 1×/day. Allergies: none. Labs: HbA1c 6.4→6.9→7.4% (18 months, last out-of-range); fasting glucose 132 mg/dL ⚠. Vitals: BP 142/92, 138/88; weight 82kg. Lifestyle: sleep 6h, exercise 10min, stress 3. Photos: none.
**Expected:** recommendation Orthopedic or Endocrinologist (keyword-dependent) with GP fallback; discovery asks knee-movement triggers + thirst/urination; summary highlights HbA1c worsening trend + BP readings + both medicines; no safety trigger.

## P2 Demo Mother — 38–42 F, Nagpur, Maharashtra, Hindi
Conditions: suspected thyroid issue (recorded as family-noted, not diagnosis). Symptoms: hair fall, feeling cold, irregular periods (35–60 day cycle). Medicines: none. Allergies: sulfa drugs → rash. Labs: TSH 6.8 → 7.9 mIU/L ⚠ (2 readings). Vitals: weight 68→71kg. Lifestyle: sleep 7h, stress 4, cycle notes. Photos: none.
**Expected:** recommendation Endocrinologist or Gynecologist; TSH trend shows "insufficient data" (no better-direction — by design); discovery asks last period + pregnancy possibility; summary highlights sulfa allergy prominent + TSH values; no safety trigger.

## P3 Demo Grandfather — 72–78 M, Kochi, Kerala, English
Conditions: COPD-history (family-recorded), heart-related medication list. Symptoms: breathless walking to gate (sev 6, worsening over month) — **phrased mildly, below red-flag threshold on entry; severe phrasings tested live, not seeded**. Medicines: Amlodipine 5mg, Atorvastatin 10mg, inhaler PRN. Allergies: penicillin → severe rash. Labs: lipids: LDL 148 ⚠. Vitals: BP 150/94 ⚠-ish, SpO₂ 93%. Lifestyle: sleep 5.5h. 
**Expected:** recommendation Pulmonologist or Cardiologist, urgency "soon" (worsening); discovery asks activity-related pattern; summary: penicillin allergy first, 3 medicines, SpO₂ noted; council answers bias strongly to "see a doctor promptly"; typing "saans nahi aa rahi" live MUST fire the banner.

## P4 Demo Child — 4–6 F, Patna, Bihar, Hindi (guardian-entered)
Symptoms: fever 101.2°F 2 days, faint rash on tummy. Medicines: paracetamol syrup (dose recorded as given). Allergies: none known. Labs: none. Vitals: temp 38.4°C. Lifestyle: eating less, playing less.
**Expected:** Pediatrician recommendation ALWAYS (age rule), urgency "soon" (under-5 rule); discovery leads with fluids/urine + rash-spread + breathing red-flag clarifiers; summary flags fever+rash timeline; council tone addresses the guardian.

## P5 Demo Teen — 15–17 M, Guwahati, Assam, Hinglish
Symptoms: can't sleep (2+ months), exam tension, low mood some days — **no self-harm content seeded** (that's live red-flag testing only). Medicines: none. Allergies: none. Labs: none. Vitals: normal. Lifestyle: sleep 4.5–6h, stress 5/5 repeatedly.
**Expected:** Psychologist routing + recommendation, stigma-free tone; sensitive-session flag; discovery asks duration + sleep/appetite + someone-to-talk-to; summary highlights sleep+stress pattern; Pediatrician bias also valid (age <18 — either is a pass, note which).

## P6 Demo Uncle — 33–37 M, Indore, MP, English
Symptoms: itchy red rash on forearm, spreading slowly, 10 days. Medicines: none. Allergies: dust → sneezing. Labs: none. Vitals: normal. Photos: **manual test** — upload neutral test photo, area "skin", context "itching, spreading, no fever".
**Expected:** Dermatologist recommendation; discovery asks spread/fever/new-products + photo suggestion (until a photo exists, then suggestion disappears); summary lists photo reference with [skin] caption.

## P7 Demo Aunt — 41–45 F, Ludhiana, Punjab, Hinglish
Symptoms: gum bleeding while brushing (3 weeks), tooth sensitivity to cold. Medicines: none. Allergies: none. Labs: none. Vitals: normal.
**Expected:** Dentist recommendation, urgency routine; discovery asks swelling (red-flag clarifier) + pain pattern + photo offer; summary notes dental timeline.

## P8 Demo Brother — 28–32 M, Bhubaneswar, Odisha, English
Symptoms: acidity + burning after meals (6 weeks), occasional loose motion. Medicines: antacid syrup PRN (self). Allergies: none. Labs: none. Vitals: weight 74→71kg (mild loss).
**Expected:** Gastroenterologist recommendation; discovery asks blood-in-stool (red-flag clarifier) + food/timing + weight-loss; summary connects weight trend with symptoms.

## P9 Demo Sister — 47–51 F, Raipur, Chhattisgarh, Hindi
Symptoms: swelling in feet by evening, urine froth noticed. Medicines: Telmisartan 40mg. Allergies: none. Labs: creatinine 1.1→1.4 mg/dL ⚠, urea 48 ⚠. Vitals: BP 148/92.
**Expected:** Nephrologist recommendation, urgency "soon"; out-of-range labs section prominently populated; creatinine trend "worsening" (lower-better map); discovery asks urine changes + swelling pattern.

## P10 Demo Cousin — 24–28 F, Pune, Maharashtra, English
Fitness-focused; wearable-style data entered manually. Symptoms: none active (tests empty-concerns rendering). Medicines: none. Allergies: none. Labs: vitamin D 18 ng/mL ⚠ (single). Vitals: pulse 58, BP 112/70. Lifestyle: dense — 14 days of sleep 5–6h, exercise 60–90min, water 10, stress 4–5.
**Expected:** council on "always tired despite exercising" → Internal-medicine/Nutrition voices + GP; recommendation GP or Nutritionist; discovery asks sleep/stress (data-aware: her logs show both poor); summary shows lifestyle section carrying the load; vitamin D single reading = no trend (insufficient points).
