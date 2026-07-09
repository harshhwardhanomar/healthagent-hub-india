export type FamilyMember = {
  id: string;
  user_id: string;
  full_name: string;
  relationship: string;
  date_of_birth: string | null;
  gender: string | null;
  avatar_color: string | null;
};

export type HabitFrequency = "never" | "occasionally" | "daily";

export type DailyGoals = {
  kcal?: number | null;
  protein_g?: number | null;
  water_glasses?: number | null;
  exercise_minutes?: number | null;
  sleep_hours?: number | null;
};

export type Habits = {
  diet?: "veg" | "nonveg" | "egg" | "";
  smoking?: HabitFrequency | "";
  alcohol?: HabitFrequency | "";
  tobacco?: HabitFrequency | ""; // gutka/khaini/pan masala
  weed?: HabitFrequency | ""; // or other substances
  other?: string;
  // Personal daily targets, set in Profile (founder request 2026-07-10).
  // Lives inside the same habits jsonb column — no schema change needed.
  goals?: DailyGoals;
};

export type PatientProfile = {
  id?: string;
  family_member_id: string;
  blood_group: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  known_conditions: string[] | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  preferred_language: string | null;
  city: string | null;
  state: string | null;
  habits?: Habits | null;
};

export type Symptom = {
  id: string;
  family_member_id: string;
  description: string;
  body_area: string | null;
  severity: number | null;
  started_at: string | null;
  duration_text: string | null;
  triggers: string | null;
  notes: string | null;
  is_emergency_flagged: boolean;
  created_at: string;
};

export type Medication = {
  id: string;
  family_member_id: string;
  name: string;
  dose: string | null;
  frequency: string | null;
  purpose: string | null;
  prescribed_by: string | null;
  started_on: string | null;
  is_active: boolean;
  notes: string | null;
};

export type Allergy = {
  id: string;
  family_member_id: string;
  allergen: string;
  category: string | null;
  reaction: string | null;
  severity: string | null;
  noted_on: string | null;
};

export type LabReport = {
  id: string;
  family_member_id: string;
  report_name: string;
  lab_name: string | null;
  report_date: string | null;
  notes: string | null;
  lab_observations?: LabObservation[];
};

export type LabObservation = {
  id?: string;
  lab_report_id?: string;
  test_name: string;
  value: number | null;
  unit: string | null;
  reference_range: string | null;
  is_out_of_range: boolean | null;
};

export type Vital = {
  id: string;
  family_member_id: string;
  measured_at: string;
  systolic_bp: number | null;
  diastolic_bp: number | null;
  pulse: number | null;
  temperature_c: number | null;
  spo2: number | null;
  blood_sugar_mgdl: number | null;
  sugar_context: string | null;
  weight_kg: number | null;
};

export type SymptomPhoto = {
  id: string;
  family_member_id: string;
  symptom_id: string | null;
  file_path: string;
  caption: string | null;
  taken_on: string | null;
};

export type LifestyleLog = {
  id: string;
  family_member_id: string;
  log_date: string;
  sleep_hours: number | null;
  water_glasses: number | null;
  exercise_minutes: number | null;
  diet_notes: string | null;
  stress_level: number | null;
  created_at: string;
};

export type CouncilSession = {
  id: string;
  family_member_id: string;
  user_question: string;
  status: string;
  created_at: string;
  agent_outputs?: AgentOutput[];
};

export type AgentOutput = {
  id?: string;
  council_session_id?: string;
  agent_name: string;
  agent_label: string;
  content: string;
};

export type DoctorSummary = {
  id: string;
  family_member_id: string;
  title: string;
  content_md: string;
  generated_at: string;
};

export type Consent = {
  consent_type: string;
  granted: boolean;
};

export const DISCLAIMER =
  "This app provides health information and doctor-preparation support. It does not diagnose, prescribe, or replace a registered medical practitioner.";
