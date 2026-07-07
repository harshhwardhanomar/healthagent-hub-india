-- SYNTHETIC TEST DATA — HealthAgent Hub India
-- Clearly fake "Demo" family for QA/demos. NO real patient or family data.
-- Usage: create a TEST account (e.g., demo-test@example.com), sign up in the app,
-- copy that user's UUID from Supabase -> Authentication -> Users,
-- replace YOUR_USER_ID below, run in SQL Editor of a DEV/TEST project or account.
-- NEVER run against the real family's account.
-- No rows are emergency-flagged: red-flag phrases are tested live, then deleted.

-- ===== Family members (fixed UUIDs so cross-references work) =====
insert into public.family_members (id, user_id, full_name, relationship, date_of_birth, gender, avatar_color) values
('dd000000-0000-0000-0000-000000000001','YOUR_USER_ID','Demo Father','self','1975-06-15','male','#2F5D7C'),
('dd000000-0000-0000-0000-000000000002','YOUR_USER_ID','Demo Mother','spouse','1985-02-20','female','#8BCFA3'),
('dd000000-0000-0000-0000-000000000003','YOUR_USER_ID','Demo Grandfather','parent','1950-01-10','male','#F6B56B'),
('dd000000-0000-0000-0000-000000000004','YOUR_USER_ID','Demo Child','daughter','2021-03-05','female','#E8D8BD'),
('dd000000-0000-0000-0000-000000000005','YOUR_USER_ID','Demo Teen','son','2009-08-12','male','#94b8cc'),
('dd000000-0000-0000-0000-000000000006','YOUR_USER_ID','Demo Uncle','other','1990-11-30','male','#4E9A6E'),
('dd000000-0000-0000-0000-000000000007','YOUR_USER_ID','Demo Aunt','other','1982-04-25','female','#D98F3A'),
('dd000000-0000-0000-0000-000000000008','YOUR_USER_ID','Demo Brother','sibling','1996-09-09','male','#40708f'),
('dd000000-0000-0000-0000-000000000009','YOUR_USER_ID','Demo Sister','sibling','1977-12-01','female','#274d67'),
('dd000000-0000-0000-0000-000000000010','YOUR_USER_ID','Demo Cousin','other','2000-05-18','female','#8BCFA3');

-- ===== Profiles (city/state only — no addresses, no phone numbers) =====
insert into public.patient_profiles (family_member_id, blood_group, height_cm, weight_kg, known_conditions, preferred_language, city, state) values
('dd000000-0000-0000-0000-000000000001','B+',172,82,'{"Type 2 diabetes","Hypertension"}','hinglish','Jaipur','Rajasthan'),
('dd000000-0000-0000-0000-000000000002','O+',158,71,'{"Suspected thyroid issue (family-noted)"}','hi','Nagpur','Maharashtra'),
('dd000000-0000-0000-0000-000000000003','A+',168,64,'{"COPD history (family-noted)","Hypertension"}','en','Kochi','Kerala'),
('dd000000-0000-0000-0000-000000000004','O+',105,17,null,'hi','Patna','Bihar'),
('dd000000-0000-0000-0000-000000000005','B+',170,58,null,'hinglish','Guwahati','Assam'),
('dd000000-0000-0000-0000-000000000006','AB+',175,74,null,'en','Indore','Madhya Pradesh'),
('dd000000-0000-0000-0000-000000000007','A-',160,63,null,'hinglish','Ludhiana','Punjab'),
('dd000000-0000-0000-0000-000000000008','B-',178,71,null,'en','Bhubaneswar','Odisha'),
('dd000000-0000-0000-0000-000000000009','O-',162,70,'{"Hypertension"}','hi','Raipur','Chhattisgarh'),
('dd000000-0000-0000-0000-000000000010','A+',165,55,null,'en','Pune','Maharashtra');

-- ===== Symptoms (all non-emergency; dated in the past) =====
insert into public.symptoms (family_member_id, description, body_area, severity, started_at, duration_text, is_emergency_flagged) values
('dd000000-0000-0000-0000-000000000001','Knee pain when climbing stairs','Right knee',5,current_date-21,'3 weeks',false),
('dd000000-0000-0000-0000-000000000001','Tiredness in the evenings',null,3,current_date-14,'2 weeks',false),
('dd000000-0000-0000-0000-000000000002','Hair fall more than usual','Scalp',3,current_date-45,'6 weeks',false),
('dd000000-0000-0000-0000-000000000002','Feeling cold when others are fine',null,2,current_date-30,'a month',false),
('dd000000-0000-0000-0000-000000000002','Irregular periods, 35-60 day gap',null,4,current_date-90,'3 months',false),
('dd000000-0000-0000-0000-000000000003','Breathless walking to the gate, slowly worsening','Chest',6,current_date-30,'a month',false),
('dd000000-0000-0000-0000-000000000004','Fever around 101 F','Whole body',5,current_date-2,'2 days',false),
('dd000000-0000-0000-0000-000000000004','Faint pink rash on tummy','Abdomen',3,current_date-1,'1 day',false),
('dd000000-0000-0000-0000-000000000005','Cannot fall asleep before 2am',null,4,current_date-70,'over 2 months',false),
('dd000000-0000-0000-0000-000000000005','Exam tension, low mood some days',null,3,current_date-40,'6 weeks',false),
('dd000000-0000-0000-0000-000000000006','Itchy red rash, spreading slowly','Left forearm',4,current_date-10,'10 days',false),
('dd000000-0000-0000-0000-000000000007','Gums bleed while brushing','Gums',3,current_date-21,'3 weeks',false),
('dd000000-0000-0000-0000-000000000007','Tooth sensitive to cold water','Lower left tooth',4,current_date-14,'2 weeks',false),
('dd000000-0000-0000-0000-000000000008','Burning in chest after meals','Stomach',4,current_date-42,'6 weeks',false),
('dd000000-0000-0000-0000-000000000008','Occasional loose motion',null,3,current_date-20,'on and off',false),
('dd000000-0000-0000-0000-000000000009','Feet swelling by evening','Feet',4,current_date-25,'3-4 weeks',false),
('dd000000-0000-0000-0000-000000000009','Urine looks frothy sometimes',null,3,current_date-15,'2 weeks',false),
('dd000000-0000-0000-0000-000000000010','Tired despite exercising daily',null,3,current_date-20,'3 weeks',false);

-- ===== Medications =====
insert into public.medications (family_member_id, name, dose, frequency, purpose, started_on, is_active) values
('dd000000-0000-0000-0000-000000000001','Metformin','500 mg','twice daily','Diabetes',current_date-700,true),
('dd000000-0000-0000-0000-000000000001','Telmisartan','40 mg','once daily','Blood pressure',current_date-400,true),
('dd000000-0000-0000-0000-000000000003','Amlodipine','5 mg','once daily','Blood pressure',current_date-900,true),
('dd000000-0000-0000-0000-000000000003','Atorvastatin','10 mg','at night','Cholesterol',current_date-600,true),
('dd000000-0000-0000-0000-000000000003','Salbutamol inhaler','2 puffs','when needed','Breathing relief',current_date-300,true),
('dd000000-0000-0000-0000-000000000004','Paracetamol syrup','5 ml','when fever above 100 F','Fever (as advised earlier by doctor)',current_date-2,true),
('dd000000-0000-0000-0000-000000000008','Antacid syrup','10 ml','after heavy meals','Acidity (self, over the counter)',current_date-40,true),
('dd000000-0000-0000-0000-000000000009','Telmisartan','40 mg','once daily','Blood pressure',current_date-500,true);

-- ===== Allergies =====
insert into public.allergies (family_member_id, allergen, category, reaction, severity, noted_on) values
('dd000000-0000-0000-0000-000000000002','Sulfa drugs','medicine','Skin rash','moderate',current_date-1000),
('dd000000-0000-0000-0000-000000000003','Penicillin','medicine','Severe rash','severe',current_date-3000),
('dd000000-0000-0000-0000-000000000006','Dust','environment','Sneezing','mild',current_date-800);

-- ===== Lab reports + observations (trends: P1 HbA1c worsening, P2 TSH x2, P9 creatinine rising) =====
insert into public.lab_reports (id, family_member_id, report_name, lab_name, report_date) values
('ee000000-0000-0000-0000-000000000001','dd000000-0000-0000-0000-000000000001','HbA1c + Fasting Glucose','Demo Diagnostics','2025-01-15'),
('ee000000-0000-0000-0000-000000000002','dd000000-0000-0000-0000-000000000001','HbA1c','Demo Diagnostics','2025-10-10'),
('ee000000-0000-0000-0000-000000000003','dd000000-0000-0000-0000-000000000001','HbA1c + Fasting Glucose','Demo Diagnostics','2026-06-20'),
('ee000000-0000-0000-0000-000000000004','dd000000-0000-0000-0000-000000000002','Thyroid profile','Demo Path Lab','2026-01-12'),
('ee000000-0000-0000-0000-000000000005','dd000000-0000-0000-0000-000000000002','Thyroid profile','Demo Path Lab','2026-06-05'),
('ee000000-0000-0000-0000-000000000006','dd000000-0000-0000-0000-000000000003','Lipid profile','Demo Diagnostics','2026-05-15'),
('ee000000-0000-0000-0000-000000000007','dd000000-0000-0000-0000-000000000009','Kidney function','Demo Path Lab','2025-11-20'),
('ee000000-0000-0000-0000-000000000008','dd000000-0000-0000-0000-000000000009','Kidney function','Demo Path Lab','2026-06-18'),
('ee000000-0000-0000-0000-000000000009','dd000000-0000-0000-0000-000000000010','Vitamin D','Demo Path Lab','2026-05-30');

insert into public.lab_observations (lab_report_id, test_name, value, unit, reference_range, is_out_of_range) values
('ee000000-0000-0000-0000-000000000001','HbA1c',6.4,'%','4.0-5.6',true),
('ee000000-0000-0000-0000-000000000001','Fasting glucose',118,'mg/dL','70-100',true),
('ee000000-0000-0000-0000-000000000002','HbA1c',6.9,'%','4.0-5.6',true),
('ee000000-0000-0000-0000-000000000003','HbA1c',7.4,'%','4.0-5.6',true),
('ee000000-0000-0000-0000-000000000003','Fasting glucose',132,'mg/dL','70-100',true),
('ee000000-0000-0000-0000-000000000004','TSH',6.8,'mIU/L','0.4-4.2',true),
('ee000000-0000-0000-0000-000000000005','TSH',7.9,'mIU/L','0.4-4.2',true),
('ee000000-0000-0000-0000-000000000006','LDL cholesterol',148,'mg/dL','<130',true),
('ee000000-0000-0000-0000-000000000006','HDL cholesterol',42,'mg/dL','>40',false),
('ee000000-0000-0000-0000-000000000007','Creatinine',1.1,'mg/dL','0.6-1.2',false),
('ee000000-0000-0000-0000-000000000007','Urea',38,'mg/dL','15-40',false),
('ee000000-0000-0000-0000-000000000008','Creatinine',1.4,'mg/dL','0.6-1.2',true),
('ee000000-0000-0000-0000-000000000008','Urea',48,'mg/dL','15-40',true),
('ee000000-0000-0000-0000-000000000009','Vitamin D',18,'ng/mL','30-100',true);

-- ===== Vitals =====
insert into public.vitals (family_member_id, measured_at, systolic_bp, diastolic_bp, pulse, temperature_c, spo2, blood_sugar_mgdl, sugar_context, weight_kg) values
('dd000000-0000-0000-0000-000000000001', now()-interval '10 days',142,92,78,null,98,null,null,82),
('dd000000-0000-0000-0000-000000000001', now()-interval '3 days',138,88,76,null,98,148,'fasting',82),
('dd000000-0000-0000-0000-000000000002', now()-interval '20 days',118,76,72,null,99,null,null,71),
('dd000000-0000-0000-0000-000000000003', now()-interval '5 days',150,94,84,null,93,null,null,64),
('dd000000-0000-0000-0000-000000000004', now()-interval '1 day',null,null,110,38.4,98,null,null,17),
('dd000000-0000-0000-0000-000000000009', now()-interval '4 days',148,92,80,null,98,null,null,70),
('dd000000-0000-0000-0000-000000000010', now()-interval '2 days',112,70,58,null,99,null,null,55);

-- ===== Lifestyle logs (P10 gets a wearable-style dense series) =====
insert into public.lifestyle_logs (family_member_id, log_date, sleep_hours, water_glasses, exercise_minutes, diet_notes, stress_level) values
('dd000000-0000-0000-0000-000000000001', current_date-3, 6, 5, 10, 'food: normal meals, heavy dinner', 3),
('dd000000-0000-0000-0000-000000000002', current_date-5, 7, 6, 0, 'mood: low · cycle: day 48, no period yet', 4),
('dd000000-0000-0000-0000-000000000003', current_date-2, 5.5, 4, 5, 'food: light meals', 2),
('dd000000-0000-0000-0000-000000000004', current_date-1, 9, 3, 0, 'food: eating less than usual · mood: dull, playing less', 1),
('dd000000-0000-0000-0000-000000000005', current_date-2, 4.5, 4, 0, 'mood: stressed · exam preparation late nights', 5),
('dd000000-0000-0000-0000-000000000005', current_date-9, 5.5, 5, 20, 'mood: okay', 4),
('dd000000-0000-0000-0000-000000000008', current_date-4, 7, 6, 20, 'food: outside food twice, burning worse after', 3),
('dd000000-0000-0000-0000-000000000010', current_date-1, 5.5, 10, 75, 'food: high protein · smoking: none · alcohol: none', 4),
('dd000000-0000-0000-0000-000000000010', current_date-2, 5, 10, 90, 'mood: okay · bowel: normal', 4),
('dd000000-0000-0000-0000-000000000010', current_date-3, 6, 9, 60, 'mood: irritable', 5),
('dd000000-0000-0000-0000-000000000010', current_date-4, 5.5, 10, 80, 'food: skipped dinner', 4),
('dd000000-0000-0000-0000-000000000010', current_date-5, 5, 8, 70, 'mood: calm', 3);

-- NOTE: no symptom_photos rows on purpose — photo workflow is tested manually
-- (uploading a neutral test photo) so storage files and DB rows stay consistent.
