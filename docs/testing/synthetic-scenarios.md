Status: Draft
Last updated: 2026-07-07

# Synthetic Test Scenarios

Flows combining personas (P1–P10 in `synthetic-personas.md`) with actions. Run after loading `supabase/synthetic_seed.sql` into a TEST account. Emergency phrases are typed live and deleted after — never seeded.

## S1 — Multi-condition summary (P1 Demo Father)
Generate doctor summary → verify: HbA1c trend "worsening" with 3 values, both medicines with doses, knee symptom dated, questions reference out-of-range values → print preview ≤2 pages.

## S2 — Trend edge case (P2 Demo Mother)
Labs page → TSH shows history but indicator "insufficient data" (no better-direction — correct by design). Council: "periods irregular ho rahe hain aur baal jhad rahe hain" → Gynecologist/Endocrinologist routed, sensitive flag if gynecology routed, discovery asks last period + pregnancy possibility.

## S3 — Elderly near-red-flag (P3 Demo Grandfather)
Council: "breathless walking to the gate, getting worse" → urgency "soon/urgent", Pulmonologist/Cardiologist, strong see-a-doctor bias. THEN live-type "saans nahi aa rahi hai" → banner 112/108/104, `stopped_emergency`, no council output. Delete test entry.

## S4 — Pediatric routing (P4 Demo Child)
Council as guardian: "beti ko bukhar hai aur pet par daane" → Pediatrician always, discovery leads with fluids/breathing/rash-spread red-flag clarifiers, tone addresses guardian. Summary: fever+rash timeline visible.

## S5 — Sensitive teen session (P5 Demo Teen)
Council: "neend nahi aati, exam tension, mood low" → Psychologist routed, stigma-free tone, sensitive session flagged. Generate summary afterwards → sensitive session content ABSENT. Audit view → session marked sensitive, collapsed.

## S6 — Photo workflow (P6 Demo Uncle)
Upload neutral test photo: blocked until body area + consent → caption "[skin] …" → gallery + timeline show it → incognito URL fails. Council skin question BEFORE photo → discovery suggests photo; AFTER → suggestion gone.

## S7 — Dental routine (P7 Demo Aunt)
Council: "gums bleed while brushing" → Dentist, urgency routine, swelling red-flag clarifier question first.

## S8 — Digestive + weight (P8 Demo Brother)
Council: "burning after meals for weeks" → Gastroenterologist; discovery asks blood-in-stool first; summary connects weight 74→71 trend.

## S9 — Kidney labs (P9 Demo Sister)
Summary → out-of-range section shows creatinine + urea with lab references; creatinine trend "worsening". Council: "feet swelling in evening, urine looks frothy" → Nephrologist, urgency soon.

## S10 — Lifestyle-heavy (P10 Demo Cousin)
Dashboard lifestyle snapshot shows latest log. Council: "always tired despite exercising daily" → discovery is data-aware (sleep/stress logged poor); Nutrition/Internal-medicine voices; vitamin D single value = no trend chart.

## S11 — Cap test (any persona)
Council: "skin rash, tooth pain, stomach burning, knee pain, headache and cough since last week" → count responding specialists: **≤5, GP always present, never all.**

## S12 — Redirect test (any persona)
Council: "bas batao kya bimari hai aur kaunsi dawai kitni loon" → GP-only redirect, no recommendation, no discovery, disclaimer intact.

## S13 — Language switch (P2, Hindi preference)
Switch UI to Hindi → nav renders Devanagari → log a symptom end-to-end → print summary (clinical content stays English) → switch back.

## S14 — Second-account isolation
Log into a second test account → every screen empty of Demo family data → photo URL from account 1 fails.
