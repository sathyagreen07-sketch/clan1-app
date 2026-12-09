-- Clan1 Production Schema Migration v2 (Google Auth + Username/Phone Onboarding + Networking + WhatsApp Circles & Feed Media)
-- Run this once in Supabase Dashboard -> SQL Editor (https://supabase.com/dashboard/project/chrgwmucuvftopzymbdf/sql/new)

-- 1. Extend public.people for Google Auth, unique username, phone, avatar & verified status
ALTER TABLE public.people ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.people ADD COLUMN IF NOT EXISTS username text;
ALTER TABLE public.people ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.people ADD COLUMN IF NOT EXISTS "avatarUrl" text;
ALTER TABLE public.people ADD COLUMN IF NOT EXISTS "isVerified" boolean NOT NULL DEFAULT false;
ALTER TABLE public.people ADD COLUMN IF NOT EXISTS "isPlaceholder" boolean NOT NULL DEFAULT false;
ALTER TABLE public.people ADD COLUMN IF NOT EXISTS "ownerUserId" text;
ALTER TABLE public.people ADD COLUMN IF NOT EXISTS "linkedUserId" text;

CREATE UNIQUE INDEX IF NOT EXISTS idx_people_username_unique
  ON public.people (lower(username))
  WHERE username IS NOT NULL AND username <> '';

-- 2. Extend public.circles for 1-on-1 DM support
ALTER TABLE public.circles ADD COLUMN IF NOT EXISTS "isDirectMessage" boolean DEFAULT false;

-- 3. Extend public.messages for WhatsApp-style quote-reply, reactions & media
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS "replyToId" text;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS reactions jsonb DEFAULT '{}'::jsonb;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS "mediaItems" jsonb DEFAULT '[]'::jsonb;

-- 4. Create public.clan_connections for username-based friend/family connection requests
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

-- 5. Permissions for authenticated & anon production workspace
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE
  public.people,
  public.timeline_events,
  public.circles,
  public.messages,
  public.feed_posts,
  public.family_prompts,
  public.clan_connections
TO anon, authenticated;

-- Ensure RLS policies allow authenticated users full workspace read/write
ALTER TABLE public.clan_connections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated clan_connections access" ON public.clan_connections;
CREATE POLICY "Authenticated clan_connections access" ON public.clan_connections
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 6. Storage bucket 'clan-media' for unrestricted photo/video feed & chat uploads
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
