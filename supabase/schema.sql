-- Clan1 Living Family Network — Production Postgres Schema (Supabase Free Tier)
-- Sized & indexed for 10–50 active family members with Row-Level Security (RLS).

create table if not exists public.people (
  id text primary key,
  name text not null,
  gender text not null check (gender in ('M', 'F', 'Other')),
  "birthYear" integer not null,
  "birthDate" text,
  "deathYear" integer,
  generation integer not null default 2,
  "birthOrder" integer,
  "roleLabel" text not null,
  "relationToCurrentUser" text not null,
  city text not null default 'India',
  country text not null default 'India',
  initials text not null,
  "avatarBg" text not null default '#1B4D2B',
  bio text not null default '',
  occupation text,
  "parentIds" jsonb not null default '[]'::jsonb,
  "spouseIds" jsonb not null default '[]'::jsonb,
  "isNonCordialMuted" boolean not null default false,
  "privacyLevel" text not null default 'extended',
  "networkTags" jsonb not null default '["Family"]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.timeline_events (
  id text primary key,
  title text not null,
  date text not null,
  year integer not null,
  category text not null,
  description text not null default '',
  place text not null default '',
  "peopleIds" jsonb not null default '[]'::jsonb,
  "circleId" text,
  "mediaLabels" jsonb not null default '[]'::jsonb,
  "mediaItems" jsonb not null default '[]'::jsonb,
  "hasAudioStory" boolean default false,
  "audioTranscript" text,
  "fromEventCircleId" text,
  enrichments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.circles (
  id text primary key,
  name text not null,
  type text not null,
  "memberIds" jsonb not null default '[]'::jsonb,
  description text not null default '',
  "isEventCircle" boolean default false,
  "eventDate" text,
  "eventPlace" text,
  "isFrozenToTimeline" boolean default false,
  rsvps jsonb not null default '{}'::jsonb,
  tasks jsonb not null default '[]'::jsonb,
  poll jsonb,
  "privacyRule" text not null default 'Family Only',
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id text primary key,
  "circleId" text not null references public.circles(id) on delete cascade,
  "senderId" text not null,
  text text not null,
  timestamp text not null,
  "isSystem" boolean default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_circle_created
  on public.messages ("circleId", created_at asc);

create table if not exists public.feed_posts (
  id text primary key,
  "authorId" text not null,
  "circleId" text not null,
  text text not null,
  "createdAt" text not null,
  place text,
  "taggedPeopleIds" jsonb not null default '[]'::jsonb,
  "eventYear" integer,
  likes jsonb not null default '[]'::jsonb,
  comments jsonb not null default '[]'::jsonb,
  "mediaItems" jsonb not null default '[]'::jsonb,
  "isVoiceStory" boolean default false,
  "voiceDuration" text,
  "isSavedToTimeline" boolean default false,
  created_at timestamptz not null default now()
);

create table if not exists public.family_prompts (
  id text primary key,
  type text not null,
  title text not null,
  question text not null,
  "targetPersonId" text,
  answered boolean not null default false,
  "answerText" text
);

-- Enable Row-Level Security (RLS) on all tables
alter table public.people enable row level security;
alter table public.timeline_events enable row level security;
alter table public.circles enable row level security;
alter table public.messages enable row level security;
alter table public.feed_posts enable row level security;
alter table public.family_prompts enable row level security;

-- Authenticated family member policies (for 10–50 invited users)
create policy "Authenticated family read people" on public.people
  for select to authenticated using (true);
create policy "Authenticated family write people" on public.people
  for all to authenticated using (true) with check (true);

create policy "Authenticated family access events" on public.timeline_events
  for all to authenticated using (true) with check (true);

create policy "Authenticated family access circles" on public.circles
  for all to authenticated using (true) with check (true);

create policy "Authenticated family access messages" on public.messages
  for all to authenticated using (true) with check (true);

create policy "Authenticated family access posts" on public.feed_posts
  for all to authenticated using (true) with check (true);

create policy "Authenticated family access prompts" on public.family_prompts
  for all to authenticated using (true) with check (true);
