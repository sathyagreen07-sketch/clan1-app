const { applyCors, loadManifest, sendJson } = require('./_store.js');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    applyCors(res);
    return typeof res.status === 'function' ? res.status(204).end() : res.end();
  }

  const manifest = await loadManifest(req);
  return sendJson(res, 200, {
    ok: true,
    service: manifest.service,
    baseUrl: manifest.baseUrl,
    updatedAt: manifest.updatedAt,
    endpoints: {
      health: '/api/health',
      update: '/api/update?platform=android&versionCode=20&version=2.14',
      releases: '/api/releases',
      download: '/api/download?platform=windows',
    },
    supportedPlatforms: Object.keys(manifest.platforms),
  });
};
