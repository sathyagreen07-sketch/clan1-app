-- Run this once in Supabase Dashboard -> SQL Editor to wipe all test emails & demo rows
-- and prepare the clean Production schema for Clan1.

ALTER TABLE public.people ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.people ADD COLUMN IF NOT EXISTS "isVerified" boolean NOT NULL DEFAULT false;

-- Grant anon & authenticated full access for Clan1 family workspace
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE public.people, public.timeline_events, public.circles, public.messages, public.feed_posts, public.family_prompts TO anon, authenticated;

-- Clear all existing data & registered emails across all public tables
-- (Note: Supabase blocks direct SQL deletes on storage.objects; empty the 'clan-media' bucket via Storage UI if needed)
TRUNCATE TABLE
  public.account_private_details,
  public.family_circle_external_members,
  public.family_circle_messages,
  public.family_circles,
  public.family_direct_messages,
  public.family_feed_posts,
  public.family_invitations,
  public.family_members,
  public.family_people,
  public.family_post_comments,
  public.family_post_likes,
  public.family_post_saves,
  public.family_space_memberships,
  public.family_timeline_events,
  public.family_workspace_prompts,
  public.family_workspaces,
  public.user_connections,
  public.user_profiles,
  public.messages,
  public.circles,
  public.timeline_events,
  public.feed_posts,
  public.family_prompts,
  public.people
RESTART IDENTITY CASCADE;

DELETE FROM auth.users;
