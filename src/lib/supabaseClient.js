import { createClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { decryptMessageText, encryptMessageText } from '../utils/e2ee';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http'));

export const DEFAULT_APP_MODE = isSupabaseConfigured
    ? 'production'
    : 'demo';

export const supabase = isSupabaseConfigured
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export async function signInWithEmail(email, password) {
    if (!supabase)
        return { error: 'Supabase not configured' };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
}

export async function signUpWithEmail(email, password, fullName) {
    if (!supabase)
        return { error: 'Supabase not configured', needsConfirmation: false };
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: fullName ? { data: { full_name: fullName } } : undefined,
    });
    if (error)
        return { error: error.message, needsConfirmation: false };
    return { error: null, needsConfirmation: !data.session };
}

export async function signInWithGoogle(opts = {}) {
    if (!supabase)
        return { error: 'Supabase not configured' };
    const isNative = Capacitor.isNativePlatform();
    const queryParams = opts.selectAccount ? { prompt: 'select_account' } : undefined;
    if (isNative) {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: 'com.clan1.family://auth-callback',
                skipBrowserRedirect: true,
                ...(queryParams ? { queryParams } : {}),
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
            ...(queryParams ? { queryParams } : {}),
        },
    });
    return { error: error?.message ?? null };
}

export async function switchSupabaseSession(accessToken, refreshToken) {
    if (!supabase || !accessToken || !refreshToken)
        return { error: 'Missing session credentials' };
    const { data, error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
    });
    return { session: data?.session ?? null, error: error?.message ?? null };
}

export async function signOutSupabase() {
    if (!supabase)
        return;
    await supabase.auth.signOut();
}

export async function fetchProductionClanData() {
    if (!supabase)
        return null;

    const [peopleRes, eventsRes, circlesRes, messagesRes, postsRes, promptsRes, connRes, invRes] = await Promise.all([
        supabase.from('people').select('*').order('generation', { ascending: true }),
        supabase.from('timeline_events').select('*').order('year', { ascending: false }),
        supabase.from('circles').select('*'),
        supabase.from('messages').select('*').order('created_at', { ascending: true }),
        supabase.from('feed_posts').select('*').order('created_at', { ascending: false }),
        supabase.from('family_prompts').select('*'),
        supabase.from('clan_connections').select('*'),
        supabase.from('family_invitations').select('*').order('created_at', { ascending: false }),
    ]);

    if (peopleRes.error) {
        console.warn('Supabase load fallback:', peopleRes.error.message);
        return null;
    }

    const rawMessages = messagesRes.data ?? [];
    const decryptedMessages = await Promise.all(
        rawMessages.map(async (m) => ({
            ...m,
            text: await decryptMessageText(m.text, m.circleId),
        }))
    );

    return {
        people: peopleRes.data ?? [],
        events: eventsRes.data ?? [],
        circles: circlesRes.data ?? [],
        messages: decryptedMessages,
        posts: postsRes.data ?? [],
        prompts: promptsRes.data ?? [],
        connections: connRes.error ? [] : (connRes.data ?? []),
        invitations: invRes.error ? [] : (invRes.data ?? []),
    };
}

export async function seedProductionIfEmpty(snapshot) {
    if (!supabase)
        return;
    const { count } = await supabase
        .from('people')
        .select('*', { count: 'exact', head: true });
    if ((count ?? 0) > 0)
        return;

    await supabase.from('people').upsert(snapshot.people);
    await supabase.from('circles').upsert(snapshot.circles);
    await supabase.from('timeline_events').upsert(snapshot.events);
    await supabase.from('messages').upsert(snapshot.messages);
    await supabase.from('feed_posts').upsert(snapshot.posts);
    await supabase.from('family_prompts').upsert(snapshot.prompts);
}

export async function uploadMediaToSupabase(file, type) {
    if (supabase) {
        const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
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
        const dataUrl = await new Promise((resolve) => {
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

export async function isUsernameAvailableInSupabase(username, excludePersonId) {
    const clean = (username || '').trim().toLowerCase().replace(/^@/, '');
    if (!clean)
        return false;
    if (!supabase)
        return true;
    let query = supabase
        .from('people')
        .select('id')
        .ilike('username', clean);
    if (excludePersonId) {
        query = query.neq('id', excludePersonId);
    }
    const { data, error } = await query.limit(1);
    if (error)
        return true;
    return !data || data.length === 0;
}

export async function syncPersonToSupabase(person) {
    if (!supabase)
        return { ok: true };
    // Remove undefined keys so Postgres/PostgREST never rejects optional fields
    const cleanPayload = Object.fromEntries(Object.entries(person).filter(([, v]) => v !== undefined));
    const { error } = await supabase.from('people').upsert(cleanPayload, { onConflict: 'id' });
    if (error) {
        if (error.message.includes('column')) {
            const { isPlaceholder: _ip, ownerUserId: _ou, linkedUserId: _lu, siblingIds: _si, ...fallback } = cleanPayload;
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

export async function deletePersonFromSupabase(personId) {
    if (!supabase)
        return;
    await supabase.from('people').delete().eq('id', personId);
}

export async function deleteAccountFromSupabase(userId) {
    if (!supabase || !userId)
        return { ok: true };
    try {
        await supabase.from('people').delete().eq('ownerUserId', userId);
        await supabase.from('people').delete().eq('linkedUserId', userId);
        await supabase.from('people').delete().eq('id', userId);
        await supabase.from('clan_connections').delete().or(`fromUserId.eq.${userId},toUserId.eq.${userId}`);
        await supabase.from('posts').delete().eq('authorId', userId);
        await supabase.from('feed_posts').delete().eq('authorId', userId);
        await supabase.from('messages').delete().eq('senderId', userId);
        await supabase.auth.signOut({ scope: 'local' });
        return { ok: true };
    } catch (err) {
        console.error('Delete account failed:', err);
        try { await supabase.auth.signOut({ scope: 'local' }); } catch { /* ignore */ }
        return { ok: false, error: err?.message || 'Failed to delete account' };
    }
}

export async function syncEventToSupabase(event) {
    if (!supabase)
        return;
    await supabase.from('timeline_events').upsert(event, { onConflict: 'id' });
}

export async function deleteEventFromSupabase(eventId) {
    if (!supabase || !eventId)
        return;
    await supabase.from('timeline_events').delete().eq('id', eventId);
}

export async function syncCircleToSupabase(circle) {
    if (!supabase)
        return;
    await supabase.from('circles').upsert(circle, { onConflict: 'id' });
}

export async function syncMessageToSupabase(message) {
    if (!supabase)
        return;
    const encryptedText = await encryptMessageText(message.text, message.circleId);
    await supabase.from('messages').upsert({ ...message, text: encryptedText }, { onConflict: 'id' });
}

export async function deleteMessageFromSupabase(messageId) {
    if (!supabase || !messageId)
        return;
    await supabase.from('messages').delete().eq('id', messageId);
}

export async function fetchCircleMessagesFromSupabase(circleId) {
    if (!supabase || !circleId)
        return null;
    const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('circleId', circleId)
        .order('created_at', { ascending: true });
    if (error || !data)
        return null;
    return await Promise.all(
        data.map(async (m) => ({
            ...m,
            text: await decryptMessageText(m.text, m.circleId),
        }))
    );
}

export async function syncInvitationToSupabase(invitation) {
    if (!supabase || !invitation?.id)
        return;
    const cleanPayload = Object.fromEntries(Object.entries(invitation).filter(([, v]) => v !== undefined));
    await supabase.from('family_invitations').upsert(cleanPayload, { onConflict: 'id' });
}

export async function syncPostToSupabase(post) {
    if (!supabase)
        return;
    await supabase.from('feed_posts').upsert(post, { onConflict: 'id' });
}

export async function deletePostFromSupabase(postId) {
    if (!supabase || !postId)
        return;
    await supabase.from('feed_posts').delete().eq('id', postId);
}

export async function syncPromptToSupabase(prompt) {
    if (!supabase)
        return;
    await supabase.from('family_prompts').upsert(prompt, { onConflict: 'id' });
}

export async function syncConnectionToSupabase(connection) {
    if (!supabase)
        return;
    await supabase.from('clan_connections').upsert(connection, { onConflict: 'id' });
}

export async function deleteConnectionFromSupabase(connectionId) {
    if (!supabase)
        return;
    await supabase.from('clan_connections').delete().eq('id', connectionId);
}

export async function fetchUserProfileFromSupabase(personId) {
    if (!supabase || !personId)
        return null;
    const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('person_id', personId)
        .maybeSingle();
    if (error) {
        console.warn('Supabase user_profiles fetch fallback:', error.message);
        return null;
    }
    return data;
}

export async function syncUserProfileToSupabase(profile) {
    if (!supabase || !profile?.person_id)
        return { ok: true };
    const { data: userData } = await supabase.auth.getUser();
    const payload = {
        ...profile,
        auth_uid: userData?.user?.id ?? undefined,
        updated_at: new Date().toISOString(),
    };
    const { error } = await supabase
        .from('user_profiles')
        .upsert(payload, { onConflict: 'person_id' });
    if (error) {
        console.warn('Supabase user_profiles upsert failed:', error.message);
        return { ok: false, error: error.message };
    }
    return { ok: true };
}

export async function syncUserPreferencesToSupabase(personId, uiPreferences) {
    if (!supabase || !personId)
        return;
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from('user_profiles').upsert(
        {
            person_id: personId,
            auth_uid: userData?.user?.id ?? undefined,
            ui_preferences: uiPreferences,
            updated_at: new Date().toISOString(),
        },
        { onConflict: 'person_id' }
    );
}

