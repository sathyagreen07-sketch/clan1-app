import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  ChatMessage,
  Circle,
  FamilyPrompt,
  FeedPost,
  MediaItem,
  Person,
  TimelineEvent,
} from '../types/clan';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http')
);

export const DEFAULT_APP_MODE: 'demo' | 'production' =
  import.meta.env.VITE_APP_MODE === 'production' && isSupabaseConfigured
    ? 'production'
    : 'demo';

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

export async function signInWithEmail(email: string, password: string) {
  if (!supabase) return { error: 'Supabase not configured' };
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return { error: error?.message ?? null };
}

export async function signUpWithEmail(email: string, password: string) {
  if (!supabase) return { error: 'Supabase not configured' };
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: error.message, needsConfirmation: false };
  return { error: null, needsConfirmation: !data.session };
}

export async function signInWithGoogle() {
  if (!supabase) return { error: 'Supabase not configured' };
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });
  return { error: error?.message ?? null };
}

export async function signOutSupabase() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export interface ClanSnapshot {
  people: Person[];
  events: TimelineEvent[];
  circles: Circle[];
  messages: ChatMessage[];
  posts: FeedPost[];
  prompts: FamilyPrompt[];
}

export async function fetchProductionClanData(): Promise<Partial<ClanSnapshot> | null> {
  if (!supabase) return null;

  const [peopleRes, eventsRes, circlesRes, messagesRes, postsRes, promptsRes] =
    await Promise.all([
      supabase.from('people').select('*').order('generation', { ascending: true }),
      supabase.from('timeline_events').select('*').order('year', { ascending: false }),
      supabase.from('circles').select('*'),
      supabase.from('messages').select('*').order('created_at', { ascending: true }),
      supabase.from('feed_posts').select('*').order('created_at', { ascending: false }),
      supabase.from('family_prompts').select('*'),
    ]);

  if (peopleRes.error) {
    console.warn('Supabase load fallback:', peopleRes.error.message);
    return null;
  }

  return {
    people: (peopleRes.data as Person[]) ?? [],
    events: (eventsRes.data as TimelineEvent[]) ?? [],
    circles: (circlesRes.data as Circle[]) ?? [],
    messages: (messagesRes.data as ChatMessage[]) ?? [],
    posts: (postsRes.data as FeedPost[]) ?? [],
    prompts: (promptsRes.data as FamilyPrompt[]) ?? [],
  };
}

export async function seedProductionIfEmpty(snapshot: ClanSnapshot) {
  if (!supabase) return;
  const { count } = await supabase
    .from('people')
    .select('*', { count: 'exact', head: true });
  if ((count ?? 0) > 0) return;

  await supabase.from('people').upsert(snapshot.people);
  await supabase.from('circles').upsert(snapshot.circles);
  await supabase.from('timeline_events').upsert(snapshot.events);
  await supabase.from('messages').upsert(snapshot.messages);
  await supabase.from('feed_posts').upsert(snapshot.posts);
  await supabase.from('family_prompts').upsert(snapshot.prompts);
}

export async function uploadMediaToSupabase(
  file: File,
  type: 'image' | 'video'
): Promise<MediaItem | null> {
  if (!supabase) return null;
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const { error } = await supabase.storage
    .from('clan-media')
    .upload(safeName, file, { upsert: true });
  if (error) return null;

  const { data } = supabase.storage.from('clan-media').getPublicUrl(safeName);
  return {
    id: `sb-m-${Date.now()}`,
    type,
    url: data.publicUrl,
    name: file.name,
  };
}

export async function syncPersonToSupabase(person: Person) {
  if (!supabase) return;
  await supabase.from('people').upsert(person, { onConflict: 'id' });
}

export async function syncEventToSupabase(event: TimelineEvent) {
  if (!supabase) return;
  await supabase.from('timeline_events').upsert(event, { onConflict: 'id' });
}

export async function syncCircleToSupabase(circle: Circle) {
  if (!supabase) return;
  await supabase.from('circles').upsert(circle, { onConflict: 'id' });
}

export async function syncMessageToSupabase(message: ChatMessage) {
  if (!supabase) return;
  await supabase.from('messages').insert(message);
}

export async function syncPostToSupabase(post: FeedPost) {
  if (!supabase) return;
  await supabase.from('feed_posts').upsert(post, { onConflict: 'id' });
}

export async function syncPromptToSupabase(prompt: FamilyPrompt) {
  if (!supabase) return;
  await supabase.from('family_prompts').upsert(prompt, { onConflict: 'id' });
}
