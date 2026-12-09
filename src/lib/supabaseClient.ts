import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import type {
  ChatMessage,
  Circle,
  ConnectionRequest,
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

export const DEFAULT_APP_MODE: 'demo' | 'production' = isSupabaseConfigured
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

export async function signUpWithEmail(email: string, password: string, fullName?: string) {
  if (!supabase) return { error: 'Supabase not configured', needsConfirmation: false };
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: fullName ? { data: { full_name: fullName } } : undefined,
  });
  if (error) return { error: error.message, needsConfirmation: false };
  return { error: null, needsConfirmation: !data.session };
}

export async function signInWithGoogle() {
  if (!supabase) return { error: 'Supabase not configured' };
  const isNative = Capacitor.isNativePlatform();
  if (isNative) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'com.clan1.family://auth-callback',
        skipBrowserRedirect: true,
      },
    });
    if (data?.url) {
      await Browser.open({ url: data.url });
    }
    return { error: error?.message ?? null };
  }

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
  connections: ConnectionRequest[];
}

export async function fetchProductionClanData(): Promise<Partial<ClanSnapshot> | null> {
  if (!supabase) return null;

  const [peopleRes, eventsRes, circlesRes, messagesRes, postsRes, promptsRes, connRes] =
    await Promise.all([
      supabase.from('people').select('*').order('generation', { ascending: true }),
      supabase.from('timeline_events').select('*').order('year', { ascending: false }),
      supabase.from('circles').select('*'),
      supabase.from('messages').select('*').order('created_at', { ascending: true }),
      supabase.from('feed_posts').select('*').order('created_at', { ascending: false }),
      supabase.from('family_prompts').select('*'),
      supabase.from('clan_connections').select('*'),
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
    connections: connRes.error ? [] : ((connRes.data as ConnectionRequest[]) ?? []),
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
): Promise<MediaItem> {
  if (supabase) {
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${file.name.replace(
      /[^a-zA-Z0-9._-]/g,
      '_'
    )}`;
    const { error } = await supabase.storage
      .from('clan-media')
      .upload(safeName, file, { upsert: true, contentType: file.type || undefined });
    if (!error) {
      const { data } = supabase.storage.from('clan-media').getPublicUrl(safeName);
      return {
        id: `sb-m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        url: data.publicUrl,
        name: file.name,
      };
    }
    console.warn('Supabase storage upload fallback:', error.message);
  }

  // Fallback for images <= 4MB: inline Data URL so feed posts persist across sessions without restrictions
  if (type === 'image' && file.size <= 4 * 1024 * 1024) {
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
    if (dataUrl) {
      return {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        url: dataUrl,
        name: file.name,
      };
    }
  }

  return {
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    url: URL.createObjectURL(file),
    name: file.name,
  };
}

export async function syncPersonToSupabase(person: Person): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: true };
  // Remove undefined keys so Postgres/PostgREST never rejects optional fields
  const cleanPayload = Object.fromEntries(
    Object.entries(person).filter(([, v]) => v !== undefined)
  );
  const { error } = await supabase.from('people').upsert(cleanPayload, { onConflict: 'id' });
  if (error) {
    if (error.message.includes('column')) {
      const { isPlaceholder: _ip, ownerUserId: _ou, linkedUserId: _lu, ...fallback } = cleanPayload;
      const fallbackRes = await supabase.from('people').upsert(fallback, { onConflict: 'id' });
      if (fallbackRes.error) {
        console.error('Supabase person fallback upsert failed:', fallbackRes.error.message);
        return { ok: false, error: fallbackRes.error.message };
      }
      return { ok: true };
    }
    console.error('Supabase person upsert failed:', error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function deletePersonFromSupabase(personId: string) {
  if (!supabase) return;
  await supabase.from('people').delete().eq('id', personId);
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

export async function syncConnectionToSupabase(connection: ConnectionRequest) {
  if (!supabase) return;
  await supabase.from('clan_connections').upsert(connection, { onConflict: 'id' });
}

export async function deleteConnectionFromSupabase(connectionId: string) {
  if (!supabase) return;
  await supabase.from('clan_connections').delete().eq('id', connectionId);
}
