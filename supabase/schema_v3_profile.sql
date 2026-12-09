-- Clan1 Schema v3: Extended User Profiles with Row Level Security (RLS)
-- Run this in Supabase Dashboard -> SQL Editor:
-- https://supabase.com/dashboard/project/chrgwmucuvftopzymbdf/sql/new

CREATE TABLE IF NOT EXISTS public.user_profiles (
  person_id text PRIMARY KEY,
  auth_uid uuid DEFAULT auth.uid(),
  email text,
  cover_theme text NOT NULL DEFAULT 'botanical',
  hobbies text[] NOT NULL DEFAULT '{}'::text[],
  education text DEFAULT '',
  workplace text DEFAULT '',
  favorite_memory text DEFAULT '',
  website text DEFAULT '',
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  languages text[] NOT NULL DEFAULT '{}'::text[],
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS social_links jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_user_profiles_email
  ON public.user_profiles (lower(email));

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE public.user_profiles TO authenticated;
GRANT SELECT ON TABLE public.user_profiles TO anon;

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Anyone signed in can read family profile cards
DROP POLICY IF EXISTS "Authenticated read user_profiles" ON public.user_profiles;
CREATE POLICY "Authenticated read user_profiles" ON public.user_profiles
  FOR SELECT TO authenticated
  USING (true);

-- Users can insert their own profile row
DROP POLICY IF EXISTS "Users insert own user_profiles" ON public.user_profiles;
CREATE POLICY "Users insert own user_profiles" ON public.user_profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = auth_uid OR auth_uid IS NULL);

-- Users can update only their own profile row
DROP POLICY IF EXISTS "Users update own user_profiles" ON public.user_profiles;
CREATE POLICY "Users update own user_profiles" ON public.user_profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = auth_uid OR auth_uid IS NULL)
  WITH CHECK (auth.uid() = auth_uid OR auth_uid IS NULL);

-- Users can delete only their own profile row
DROP POLICY IF EXISTS "Users delete own user_profiles" ON public.user_profiles;
CREATE POLICY "Users delete own user_profiles" ON public.user_profiles
  FOR DELETE TO authenticated
  USING (auth.uid() = auth_uid);
