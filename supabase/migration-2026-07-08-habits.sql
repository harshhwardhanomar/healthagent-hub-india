-- Migration: personal habits & diet on patient profiles (founder request, 2026-07-08).
-- WHY: smoking/alcohol/tobacco questions should not be daily questions for everyone —
-- they are asked ONCE here; the Lifestyle Log then only asks about habits the person
-- actually has. Diet preference (veg/non-veg/egg) is identity-sensitive in India and
-- belongs on the profile, entered once, respectfully.
--
-- Run this in Supabase -> SQL Editor (safe to re-run; RLS policies on
-- patient_profiles already cover the new column — policies are row-level).

alter table public.patient_profiles
  add column if not exists habits jsonb;

-- Shape stored by the app (all keys optional):
-- {
--   "diet": "veg" | "nonveg" | "egg",
--   "smoking":  "never" | "occasionally" | "daily",
--   "alcohol":  "never" | "occasionally" | "daily",
--   "tobacco":  "never" | "occasionally" | "daily",   -- gutka/khaini/pan masala
--   "weed":     "never" | "occasionally" | "daily",   -- or other substances
--   "other":    "free text, e.g. 'hookah on weekends'"
-- }
