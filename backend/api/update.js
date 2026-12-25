const { applyCors, compareSemver, loadManifest, normalizePlatform, sendJson } = require('./_store.js');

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
  const currentCode = parseInt(q.versionCode || q.build || '0', 10) || 0;
  const currentVersion = String(q.version || q.currentVersion || '0.0.0');

  const manifest = await loadManifest(req);
  const release = manifest.platforms[platform] || manifest.platforms.android;
  const remoteCode = Number(release?.versionCode || 0);
  const remoteName = String(release?.versionName || '0.0.0');

  const hasUpdate =
    remoteCode > currentCode ||
    (remoteCode === currentCode && compareSemver(remoteName, currentVersion) > 0);

  return sendJson(res, 200, {
    ok: true,
    platform,
    hasUpdate,
    mandatory: Boolean(release?.mandatory),
    currentVersion,
    currentVersionCode: currentCode,
    versionName: remoteName,
    versionCode: remoteCode,
    latestVersion: remoteName,
    latestVersionCode: remoteCode,
    downloadUrl: release?.downloadUrl || '',
    apkUrl: manifest.platforms.android?.downloadUrl || '',
    exeUrl: manifest.platforms.windows?.downloadUrl || '',
    releaseNotes: release?.releaseNotes || 'A newer Clan1 release is ready.',
    sha256: release?.sha256 || '',
    updatedAt: manifest.updatedAt,
    serverUrl: manifest.baseUrl,
  });
};
