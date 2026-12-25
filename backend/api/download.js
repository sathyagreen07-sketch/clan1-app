const { applyCors, loadManifest, normalizePlatform, sendJson } = require('./_store.js');

function getQuery(req) {
  if (req.query) return req.query;
  const u = new URL(req.url || '/', 'http://localhost');
  return Object.fromEntries(u.searchParams.entries());
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    applyCors(res);
    return typeof res.status === 'function' ? res.status(204).end() : res.end();
  }

  const q = getQuery(req);
  const platform = normalizePlatform(q.platform);
  const manifest = await loadManifest(req);
  const release = manifest.platforms[platform];

  if (!release?.downloadUrl) {
    return sendJson(res, 404, {
      ok: false,
      error: `No binary URL configured for platform '${platform}'`,
    });
  }

  if (q.format === 'json') {
    return sendJson(res, 200, {
      ok: true,
      platform,
      ...release,
    });
  }

  applyCors(res);
  res.writeHead(302, { Location: release.downloadUrl });
  res.end();
};
