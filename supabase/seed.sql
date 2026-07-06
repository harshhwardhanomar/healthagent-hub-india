-- ============================================================
-- HealthAgent Hub India — Dummy Data
-- IMPORTANT: First sign up in the app (e.g. demo@family.in),
-- then replace YOUR_USER_ID below with your auth user id
-- (Supabase Dashboard -> Authentication -> Users -> copy UUID),
-- then run this in the SQL Editor.
-- ============================================================

do $$
declare
  uid uuid := 'YOUR_USER_ID'; -- <<< REPLACE THIS
  m_self uuid; m_mother uuid; m_child uuid;
  lr1 uuid; lr2 uuid; cs1 uuid;
begin

-- Family members
insert into public.family_members (user_id, full_name, relationship, date_of_birth, gender, avatar_color)
values (uid, 'Aravind Kumar', 'self', '1988-04-12', 'male', '#328d8f') returning id into m_self;
insert into public.family_members (user_id, full_name, relationship, date_of_birth, gender, avatar_color)
values (uid, 'Lakshmi Kumar', 'mother', '1958-11-02', 'female', '#8f5a32') returning id into m_mother;
insert into public.family_members (user_id, full_name, relationship, date_of_birth, gender, avatar_color)
values (uid, 'Diya Kumar', 'child', '2018-07-21', 'female', '#5a328f') returning id into m_child;

-- Profiles
insert into public.patient_profiles (family_member_id, blood_group, height_cm, weight_kg, known_conditions, emergency_contact_name, emergency_contact_phone, preferred_language, city, state)
values
 (m_self, 'B+', 174, 78, '{}'::text[], 'Priya Kumar', '+91 98400 11223', 'English', 'Chennai', 'Tamil Nadu'),
 (m_mother, 'O+', 152, 64, '{"Type 2 Diabetes","Hypertension"}', 'Aravind Kumar', '+91 98400 33445', 'Tamil', 'Chennai', 'Tamil Nadu'),
 (m_child, 'B+', 112, 19, '{}', 'Aravind Kumar', '+91 98400 33445', 'English', 'Chennai', 'Tamil Nadu');

-- Symptoms
insert into public.symptoms (family_member_id, description, body_area, severity, started_at, duration_text, triggers, notes) values
 (m_mother, 'Mild giddiness after waking up', 'Head', 4, current_date - 3, '3 days', 'Getting up quickly from bed', 'Better after sitting for a few minutes'),
 (m_mother, 'Tingling in both feet at night', 'Feet', 3, current_date - 20, '3 weeks', null, 'Worse after long walks'),
 (m_self, 'Occasional acidity after dinner', 'Stomach', 3, current_date - 10, '10 days', 'Late, spicy dinners', null),
 (m_child, 'Itchy red rash on forearm', 'Left forearm', 2, current_date - 2, '2 days', 'Played in the park', 'No fever');

-- Medications
insert into public.medications (family_member_id, name, dose, frequency, purpose, prescribed_by, started_on, is_active) values
 (m_mother, 'Metformin', '500 mg', 'Twice a day after food', 'Blood sugar control', 'Dr. Raman (Apollo)', '2021-03-15', true),
 (m_mother, 'Telmisartan', '40 mg', 'Once a day, morning', 'Blood pressure', 'Dr. Raman (Apollo)', '2022-06-10', true),
 (m_self, 'Pantoprazole', '40 mg', 'Once a day before breakfast (as needed)', 'Acidity', 'Dr. Shalini (Clinic)', current_date - 9, true),
 (m_child, 'Cetirizine syrup', '2.5 ml', 'Once at night (only when rash itches)', 'Allergy relief', 'Dr. Meena (Paediatrician)', current_date - 2, true);

-- Allergies
insert into public.allergies (family_member_id, allergen, category, reaction, severity, noted_on) values
 (m_child, 'Peanuts', 'food', 'Rash and itching around mouth', 'moderate', '2023-01-05'),
 (m_mother, 'Sulfa drugs', 'medicine', 'Skin rash', 'moderate', '2015-08-19'),
 (m_self, 'Dust', 'environment', 'Sneezing, watery eyes', 'mild', '2019-02-11');

-- Lab reports + observations
insert into public.lab_reports (family_member_id, report_name, lab_name, report_date, notes)
values (m_mother, 'HbA1c + Fasting Sugar', 'Metropolis Labs, Chennai', current_date - 15, 'Quarterly diabetes check')
returning id into lr1;
insert into public.lab_observations (lab_report_id, test_name, value, unit, reference_range, is_out_of_range) values
 (lr1, 'HbA1c', 7.2, '%', '4.0-5.6', true),
 (lr1, 'Fasting Blood Sugar', 132, 'mg/dL', '70-100', true);

insert into public.lab_reports (family_member_id, report_name, lab_name, report_date, notes)
values (m_self, 'Lipid Profile', 'Dr Lal PathLabs', current_date - 40, 'Annual health check')
returning id into lr2;
insert into public.lab_observations (lab_report_id, test_name, value, unit, reference_range, is_out_of_range) values
 (lr2, 'Total Cholesterol', 196, 'mg/dL', '< 200', false),
 (lr2, 'LDL', 128, 'mg/dL', '< 100', true),
 (lr2, 'HDL', 44, 'mg/dL', '> 40', false),
 (lr2, 'Triglycerides', 150, 'mg/dL', '< 150', false);

-- Vitals
insert into public.vitals (family_member_id, measured_at, systolic_bp, diastolic_bp, pulse, spo2, blood_sugar_mgdl, sugar_context, weight_kg) values
 (m_mother, now() - interval '1 day', 138, 86, 78, 98, 148, 'post_meal', 64),
 (m_mother, now() - interval '8 days', 142, 88, 80, 97, 130, 'fasting', 64.5),
 (m_self, now() - interval '2 days', 122, 80, 72, 99, null, null, 78);

-- Lifestyle logs
insert into public.lifestyle_logs (family_member_id, log_date, sleep_hours, water_glasses, exercise_minutes, diet_notes, stress_level) values
 (m_self, current_date - 1, 6.5, 8, 20, 'Home food, one coffee', 3),
 (m_mother, current_date - 1, 7, 6, 30, 'Morning walk, low-sugar diet', 2);

-- Council session (mock history)
insert into public.council_sessions (family_member_id, user_question, status)
values (m_mother, 'Amma feels giddy in the mornings. What should we watch and ask the doctor?', 'completed')
returning id into cs1;
insert into public.agent_outputs (council_session_id, agent_name, agent_label, content) values
 (cs1, 'general_care', 'General Care', 'Morning giddiness can have many everyday causes such as change in blood pressure on standing, low sugar in the morning, or dehydration. Since Lakshmi takes BP and sugar medicines, it is worth noting the timing of giddiness and checking BP and sugar at that time. This is information to discuss with her doctor, not a diagnosis.'),
 (cs1, 'nutrition', 'Nutrition', 'A small, balanced breakfast soon after waking and enough water through the day can help. Avoid skipping meals when on diabetes medicines. Keep a note of what she ate the night before on days she feels giddy.'),
 (cs1, 'lifestyle', 'Lifestyle', 'Encourage her to sit up slowly from bed, sit for a minute before standing. Gentle morning stretches and keeping a regular sleep time may help. Note whether giddiness happens on days she walks more or sleeps less.'),
 (cs1, 'doctor_prep', 'Doctor Prep', 'Questions for the doctor: 1) Could her BP or sugar medicine timing cause morning giddiness? 2) Should we check BP lying down and standing? 3) Is her fasting sugar dropping too low at night? Carry: last HbA1c report, current medicine list, and the giddiness diary.');

-- Consents
insert into public.consents (user_id, consent_type, granted) values
 (uid, 'data_storage', true),
 (uid, 'ai_council', true),
 (uid, 'photo_storage', true),
 (uid, 'share_with_doctor', false);

-- Audit log sample
insert into public.audit_logs (user_id, action, entity, details)
values (uid, 'seed.load', 'database', '{"note": "dummy data loaded"}');

end $$;
