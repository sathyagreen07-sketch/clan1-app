-- ============================================================================
-- Clan1 Living Family Network — Complete Database Schema & RLS Policies
-- Run this entire file once in Supabase Dashboard -> SQL Editor:
-- https://supabase.com/dashboard/project/chrgwmucuvftopzymbdf/sql/new
-- ============================================================================

-- 1. PEOPLE (Family Tree & Verified Users)
CREATE TABLE IF NOT EXISTS public.people (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text,
  username text,
  phone text,
  "avatarUrl" text,
  "isVerified" boolean NOT NULL DEFAULT false,
  "isPlaceholder" boolean NOT NULL DEFAULT false,
  "ownerUserId" text,
  "linkedUserId" text,
  gender text NOT NULL DEFAULT 'M' CHECK (gender IN ('M', 'F', 'Other')),
  "birthYear" integer NOT NULL DEFAULT 1995,
  "birthDate" text,
  "deathYear" integer,
  generation integer NOT NULL DEFAULT 2,
  "birthOrder" integer,
  "roleLabel" text NOT NULL DEFAULT 'Family Member',
  "relationToCurrentUser" text NOT NULL DEFAULT 'Family',
  city text NOT NULL DEFAULT 'India',
  country text NOT NULL DEFAULT 'India',
  initials text NOT NULL DEFAULT 'C1',
  "avatarBg" text NOT NULL DEFAULT '#1B4D2B',
  bio text NOT NULL DEFAULT '',
  occupation text,
  "parentIds" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "spouseIds" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "isNonCordialMuted" boolean NOT NULL DEFAULT false,
  "privacyLevel" text NOT NULL DEFAULT 'extended',
  "networkTags" jsonb NOT NULL DEFAULT '["Family"]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.people
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS username text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS "avatarUrl" text,
  ADD COLUMN IF NOT EXISTS "isVerified" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "isPlaceholder" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "ownerUserId" text,
  ADD COLUMN IF NOT EXISTS "linkedUserId" text,
  ADD COLUMN IF NOT EXISTS "birthDate" text,
  ADD COLUMN IF NOT EXISTS occupation text,
  ADD COLUMN IF NOT EXISTS "networkTags" jsonb NOT NULL DEFAULT '["Family"]'::jsonb;

CREATE UNIQUE INDEX IF NOT EXISTS idx_people_username_unique
  ON public.people (lower(username))
  WHERE username IS NOT NULL AND username <> '';

-- 2. TIMELINE EVENTS
CREATE TABLE IF NOT EXISTS public.timeline_events (
  id text PRIMARY KEY,
  title text NOT NULL,
  date text NOT NULL,
  year integer NOT NULL,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  place text NOT NULL DEFAULT '',
  "peopleIds" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "circleId" text,
  "mediaLabels" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "mediaItems" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "hasAudioStory" boolean DEFAULT false,
  "audioTranscript" text,
  "fromEventCircleId" text,
  enrichments jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. CIRCLES (Family Groups, Event Circles & 1-on-1 DMs)
CREATE TABLE IF NOT EXISTS public.circles (
  id text PRIMARY KEY,
  name text NOT NULL,
  type text NOT NULL,
  "memberIds" jsonb NOT NULL DEFAULT '[]'::jsonb,
  description text NOT NULL DEFAULT '',
  "isDirectMessage" boolean DEFAULT false,
  "isEventCircle" boolean DEFAULT false,
  "eventDate" text,
  "eventPlace" text,
  "isFrozenToTimeline" boolean DEFAULT false,
  rsvps jsonb NOT NULL DEFAULT '{}'::jsonb,
  tasks jsonb NOT NULL DEFAULT '[]'::jsonb,
  poll jsonb,
  "privacyRule" text NOT NULL DEFAULT 'Family Only',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. MESSAGES (Group Chats & Direct Messages)
CREATE TABLE IF NOT EXISTS public.messages (
  id text PRIMARY KEY,
  "circleId" text NOT NULL REFERENCES public.circles(id) ON DELETE CASCADE,
  "senderId" text NOT NULL,
  text text NOT NULL,
  timestamp text NOT NULL,
  "isSystem" boolean DEFAULT false,
  "replyToId" text,
  reactions jsonb DEFAULT '{}'::jsonb,
  "mediaItems" jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_circle_created
  ON public.messages ("circleId", created_at ASC);

-- 5. FEED POSTS (Moments, Reels & Status Updates)
CREATE TABLE IF NOT EXISTS public.feed_posts (
  id text PRIMARY KEY,
  "authorId" text NOT NULL,
  "circleId" text NOT NULL,
  text text NOT NULL,
  "createdAt" text NOT NULL,
  place text,
  "taggedPeopleIds" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "eventYear" integer,
  likes jsonb NOT NULL DEFAULT '[]'::jsonb,
  comments jsonb NOT NULL DEFAULT '[]'::jsonb,
  "mediaItems" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "isVoiceStory" boolean DEFAULT false,
  "voiceDuration" text,
  "isSavedToTimeline" boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. FAMILY PROMPTS
CREATE TABLE IF NOT EXISTS public.family_prompts (
  id text PRIMARY KEY,
  type text NOT NULL,
  title text NOT NULL,
  question text NOT NULL,
  "targetPersonId" text,
  answered boolean NOT NULL DEFAULT false,
  "answerText" text
);

-- 7. CLAN CONNECTIONS (Username Friend / Family Requests)
CREATE TABLE IF NOT EXISTS public.clan_connections (
  id text PRIMARY KEY,
  "fromUserId" text NOT NULL,
  "toUserId" text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  "createdAt" text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_clan_connections_users
  ON public.clan_connections ("fromUserId", "toUserId");

-- 8. USER PROFILES (Extended Profile & Social Links)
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
  ui_preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS auth_uid uuid DEFAULT auth.uid(),
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS cover_theme text NOT NULL DEFAULT 'botanical',
  ADD COLUMN IF NOT EXISTS hobbies text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS education text DEFAULT '',
  ADD COLUMN IF NOT EXISTS workplace text DEFAULT '',
  ADD COLUMN IF NOT EXISTS favorite_memory text DEFAULT '',
  ADD COLUMN IF NOT EXISTS website text DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS languages text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS ui_preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_user_profiles_email
  ON public.user_profiles (lower(email));

-- 9. FAMILY INVITATIONS
CREATE TABLE IF NOT EXISTS public.family_invitations (
  id text PRIMARY KEY,
  token text NOT NULL,
  "inviteeName" text NOT NULL,
  email text NOT NULL,
  relation text NOT NULL DEFAULT 'Family',
  gender text NOT NULL DEFAULT 'M',
  "birthYear" integer NOT NULL DEFAULT 1995,
  generation integer NOT NULL DEFAULT 2,
  city text NOT NULL DEFAULT 'India',
  country text NOT NULL DEFAULT 'India',
  "parentId" text,
  status text NOT NULL DEFAULT 'Pending',
  "invitedById" text NOT NULL,
  "invitedByName" text NOT NULL,
  "createdAt" text NOT NULL,
  "expiresAt" text NOT NULL,
  "acceptedAt" text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. GRANTS
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE
  public.people,
  public.timeline_events,
  public.circles,
  public.messages,
  public.feed_posts,
  public.family_prompts,
  public.clan_connections,
  public.user_profiles,
  public.family_invitations
TO authenticated;

CREATE TABLE IF NOT EXISTS public.app_releases (
  version_code integer PRIMARY KEY,
  version_name text NOT NULL,
  apk_url text NOT NULL,
  release_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON TABLE
  public.app_releases
TO anon, authenticated;

INSERT INTO public.app_releases (version_code, version_name, apk_url, release_notes)
VALUES (
  6,
  '2.0',
  'https://github.com/sathyagreen07-sketch/clan1-app/releases/download/v1.0.0/clan1-v1.0.apk',
  'Clan1 v2.0: Apple-inspired UI makeover, full-menu sidebar, DM unread badge, WhatsApp-style delete, timed one-time photos, force-update gate, and landscape support.'
)
ON CONFLICT (version_code) DO UPDATE SET
  version_name = EXCLUDED.version_name,
  apk_url = EXCLUDED.apk_url,
  release_notes = EXCLUDED.release_notes;

GRANT SELECT ON TABLE
  public.people,
  public.user_profiles
TO anon;

-- 10. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clan_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_releases ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated people access" ON public.people;
CREATE POLICY "Authenticated people access" ON public.people
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated events access" ON public.timeline_events;
CREATE POLICY "Authenticated events access" ON public.timeline_events
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated circles access" ON public.circles;
CREATE POLICY "Authenticated circles access" ON public.circles
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated messages access" ON public.messages;
CREATE POLICY "Authenticated messages access" ON public.messages
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated feed_posts access" ON public.feed_posts;
CREATE POLICY "Authenticated feed_posts access" ON public.feed_posts
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated family_prompts access" ON public.family_prompts;
CREATE POLICY "Authenticated family_prompts access" ON public.family_prompts
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated clan_connections access" ON public.clan_connections;
CREATE POLICY "Authenticated clan_connections access" ON public.clan_connections
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated read user_profiles" ON public.user_profiles;
CREATE POLICY "Authenticated read user_profiles" ON public.user_profiles
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users insert own user_profiles" ON public.user_profiles;
CREATE POLICY "Users insert own user_profiles" ON public.user_profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = auth_uid OR auth_uid IS NULL);

DROP POLICY IF EXISTS "Users update own user_profiles" ON public.user_profiles;
CREATE POLICY "Users update own user_profiles" ON public.user_profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = auth_uid OR auth_uid IS NULL)
  WITH CHECK (auth.uid() = auth_uid OR auth_uid IS NULL);

DROP POLICY IF EXISTS "Users delete own user_profiles" ON public.user_profiles;
CREATE POLICY "Users delete own user_profiles" ON public.user_profiles
  FOR DELETE TO authenticated USING (auth.uid() = auth_uid);

DROP POLICY IF EXISTS "Authenticated family_invitations access" ON public.family_invitations;
CREATE POLICY "Authenticated family_invitations access" ON public.family_invitations
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read app_releases" ON public.app_releases;
CREATE POLICY "Public read app_releases" ON public.app_releases
  FOR SELECT TO anon, authenticated USING (true);

-- 11. STORAGE BUCKET 'clan-media' (Photos, Videos, Voice Notes & Avatars)
INSERT INTO storage.buckets (id, name, public)
VALUES ('clan-media', 'clan-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read clan-media" ON storage.objects;
CREATE POLICY "Public read clan-media" ON storage.objects
  FOR SELECT TO public USING (bucket_id = 'clan-media');

DROP POLICY IF EXISTS "Authenticated upload clan-media" ON storage.objects;
CREATE POLICY "Authenticated upload clan-media" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'clan-media');

DROP POLICY IF EXISTS "Authenticated update clan-media" ON storage.objects;
CREATE POLICY "Authenticated update clan-media" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'clan-media');

-- 12. REALTIME PUBLICATION FOR SPONTANEOUS DMs & LIVE UPDATES
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.circles;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.feed_posts;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.people;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.clan_connections;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.app_releases;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
