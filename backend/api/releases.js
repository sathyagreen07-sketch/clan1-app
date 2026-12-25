const { applyCors, loadManifest, normalizePlatform, sendJson } = require('./_store.js');

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    applyCors(res);
    return typeof res.status === 'function' ? res.status(204).end() : res.end();
  }

  if (req.method === 'POST') {
    const adminKey = process.env.UPDATE_ADMIN_KEY;
    const auth = req.headers?.authorization || '';
    if (!adminKey || auth !== `Bearer ${adminKey}`) {
      return sendJson(res, 401, { ok: false, error: 'Unauthorized: invalid UPDATE_ADMIN_KEY' });
    }

    const body = await readJsonBody(req);
    const platform = normalizePlatform(body.platform);
    const versionCode = Number(body.versionCode);
    const versionName = String(body.versionName || '').trim();
    const downloadUrl = String(body.downloadUrl || '').trim();
    const releaseNotes = String(body.releaseNotes || '').trim();

    if (!versionCode || !versionName || !downloadUrl) {
      return sendJson(res, 400, {
        ok: false,
        error: 'versionCode, versionName, and downloadUrl are required',
      });
    }

    const supaUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    let persistedToSupabase = false;

    if (supaUrl && supaKey && platform === 'android') {
      const resp = await fetch(`${supaUrl.replace(/\/$/, '')}/rest/v1/app_releases`, {
        method: 'POST',
        headers: {
          apikey: supaKey,
          Authorization: `Bearer ${supaKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          version_code: versionCode,
          version_name: versionName,
          apk_url: downloadUrl,
          release_notes: releaseNotes,
        }),
      });
      persistedToSupabase = resp.ok;
    }

    return sendJson(res, 200, {
      ok: true,
      persistedToSupabase,
      release: {
        platform,
        versionCode,
        versionName,
        downloadUrl,
        releaseNotes,
        updatedAt: new Date().toISOString(),
      },
    });
  }

  const manifest = await loadManifest(req);
  return sendJson(res, 200, {
    ok: true,
    ...manifest,
  });
};
