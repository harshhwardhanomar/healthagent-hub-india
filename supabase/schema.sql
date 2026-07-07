-- ============================================================
-- HealthAgent Hub India — Database Schema (Supabase / Postgres)
-- Run this in Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. users (app profile, mirrors auth.users)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

-- 2. family_members
create table public.family_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  full_name text not null,
  relationship text not null, -- self, spouse, child, mother, father, other
  date_of_birth date,
  gender text, -- male, female, other, prefer_not_to_say
  avatar_color text default '#4aa8aa',
  created_at timestamptz not null default now()
);

-- 3. patient_profiles
create table public.patient_profiles (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null unique references public.family_members(id) on delete cascade,
  blood_group text,
  height_cm numeric,
  weight_kg numeric,
  known_conditions text[], -- e.g. {diabetes, hypertension}
  emergency_contact_name text,
  emergency_contact_phone text,
  preferred_language text default 'English',
  city text,
  state text,
  habits jsonb, -- diet (veg/nonveg/egg) + smoking/alcohol/tobacco/weed frequency, asked once here so the lifestyle log only asks about habits the person actually has
  updated_at timestamptz not null default now()
);

-- 4. symptoms
create table public.symptoms (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references public.family_members(id) on delete cascade,
  description text not null,
  body_area text,
  severity int check (severity between 1 and 10),
  started_at date,
  duration_text text, -- "3 days", "since morning"
  triggers text,
  notes text,
  is_emergency_flagged boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. medications
create table public.medications (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references public.family_members(id) on delete cascade,
  name text not null,
  dose text, -- "500 mg"
  frequency text, -- "twice a day after food"
  purpose text,
  prescribed_by text,
  started_on date,
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

-- 6. allergies
create table public.allergies (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references public.family_members(id) on delete cascade,
  allergen text not null,
  category text, -- medicine, food, environment, other
  reaction text,
  severity text, -- mild, moderate, severe
  noted_on date,
  created_at timestamptz not null default now()
);

-- 7. lab_reports
create table public.lab_reports (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references public.family_members(id) on delete cascade,
  report_name text not null, -- "CBC", "Lipid Profile"
  lab_name text,
  report_date date,
  file_path text, -- optional Supabase storage path
  notes text,
  created_at timestamptz not null default now()
);

-- 8. lab_observations
create table public.lab_observations (
  id uuid primary key default gen_random_uuid(),
  lab_report_id uuid not null references public.lab_reports(id) on delete cascade,
  test_name text not null, -- "Hemoglobin"
  value numeric,
  unit text, -- "g/dL"
  reference_range text, -- "13-17"
  is_out_of_range boolean default false,
  created_at timestamptz not null default now()
);

-- 9. vitals
create table public.vitals (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references public.family_members(id) on delete cascade,
  measured_at timestamptz not null default now(),
  systolic_bp int,
  diastolic_bp int,
  pulse int,
  temperature_c numeric,
  spo2 int,
  blood_sugar_mgdl numeric,
  sugar_context text, -- fasting, post_meal, random
  weight_kg numeric,
  created_at timestamptz not null default now()
);

-- 10. lifestyle_logs
create table public.lifestyle_logs (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references public.family_members(id) on delete cascade,
  log_date date not null default current_date,
  sleep_hours numeric,
  water_glasses int,
  exercise_minutes int,
  diet_notes text,
  stress_level int check (stress_level between 1 and 5),
  created_at timestamptz not null default now()
);

-- 11. symptom_photos
create table public.symptom_photos (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references public.family_members(id) on delete cascade,
  symptom_id uuid references public.symptoms(id) on delete set null,
  file_path text not null, -- Supabase storage path
  caption text,
  taken_on date default current_date,
  created_at timestamptz not null default now()
);

-- 12. council_sessions
create table public.council_sessions (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references public.family_members(id) on delete cascade,
  user_question text not null,
  status text not null default 'completed', -- completed, stopped_emergency
  created_at timestamptz not null default now()
);

-- 13. agent_outputs
create table public.agent_outputs (
  id uuid primary key default gen_random_uuid(),
  council_session_id uuid not null references public.council_sessions(id) on delete cascade,
  agent_name text not null, -- general_care, nutrition, lifestyle, doctor_prep
  agent_label text not null,
  content text not null,
  created_at timestamptz not null default now()
);

-- 14. doctor_summaries
create table public.doctor_summaries (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references public.family_members(id) on delete cascade,
  title text not null,
  content_md text not null,
  generated_at timestamptz not null default now()
);

-- 15. consents
create table public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  consent_type text not null, -- data_storage, ai_council, photo_storage, share_with_doctor
  granted boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, consent_type)
);

-- 16. audit_logs
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  action text not null, -- e.g. "symptom.create"
  entity text,
  entity_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security: every user only sees their own family data
-- ============================================================
alter table public.users enable row level security;
alter table public.family_members enable row level security;
alter table public.patient_profiles enable row level security;
alter table public.symptoms enable row level security;
alter table public.medications enable row level security;
alter table public.allergies enable row level security;
alter table public.lab_reports enable row level security;
alter table public.lab_observations enable row level security;
alter table public.vitals enable row level security;
alter table public.lifestyle_logs enable row level security;
alter table public.symptom_photos enable row level security;
alter table public.council_sessions enable row level security;
alter table public.agent_outputs enable row level security;
alter table public.doctor_summaries enable row level security;
alter table public.consents enable row level security;
alter table public.audit_logs enable row level security;

create policy "own user row" on public.users
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own family members" on public.family_members
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Helper: check that a family_member belongs to the logged-in user
create or replace function public.owns_member(member uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.family_members fm
    where fm.id = member and fm.user_id = auth.uid()
  );
$$;

create policy "own profiles" on public.patient_profiles
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own symptoms" on public.symptoms
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own medications" on public.medications
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own allergies" on public.allergies
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own lab reports" on public.lab_reports
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own lab observations" on public.lab_observations
  for all using (exists (
    select 1 from public.lab_reports lr
    where lr.id = lab_report_id and public.owns_member(lr.family_member_id)
  ))
  with check (exists (
    select 1 from public.lab_reports lr
    where lr.id = lab_report_id and public.owns_member(lr.family_member_id)
  ));

create policy "own vitals" on public.vitals
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own lifestyle" on public.lifestyle_logs
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own photos" on public.symptom_photos
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own council sessions" on public.council_sessions
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own agent outputs" on public.agent_outputs
  for all using (exists (
    select 1 from public.council_sessions cs
    where cs.id = council_session_id and public.owns_member(cs.family_member_id)
  ))
  with check (exists (
    select 1 from public.council_sessions cs
    where cs.id = council_session_id and public.owns_member(cs.family_member_id)
  ));

create policy "own summaries" on public.doctor_summaries
  for all using (public.owns_member(family_member_id))
  with check (public.owns_member(family_member_id));

create policy "own consents" on public.consents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own audit logs" on public.audit_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- Auto-create public.users row on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Storage bucket for symptom photos (private)
-- ============================================================
insert into storage.buckets (id, name, public) values ('symptom-photos', 'symptom-photos', false);

create policy "own photo files select" on storage.objects for select
  using (bucket_id = 'symptom-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photo files insert" on storage.objects for insert
  with check (bucket_id = 'symptom-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photo files delete" on storage.objects for delete
  using (bucket_id = 'symptom-photos' and (storage.foldername(name))[1] = auth.uid()::text);
