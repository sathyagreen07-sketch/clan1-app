import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MANIFEST_PATH = path.resolve(__dirname, '..', 'releases-manifest.json');

export function normalizePlatform(raw) {
  const p = String(raw || 'android').trim().toLowerCase();
  if (p === 'exe' || p === 'win' || p === 'win32' || p === 'windows' || p === 'desktop') return 'windows';
  if (p === 'apk' || p === 'android') return 'android';
  if (p === 'appimage' || p === 'deb' || p === 'linux') return 'linux';
  if (p === 'ipa' || p === 'iphone' || p === 'ipad' || p === 'ios') return 'ios';
  if (p === 'dmg' || p === 'mac' || p === 'darwin' || p === 'macos') return 'macos';
  return 'android';
}

export function compareSemver(a, b) {
  const pa = String(a || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

export function applyCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
}

export function sendJson(res, status, data) {
  applyCors(res);
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(status).json(data);
  }
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data, null, 2));
}

export async function loadManifest(req) {
  let base = {
    service: 'clan1-update-server',
    updatedAt: new Date().toISOString(),
    platforms: {},
  };

  try {
    const raw = fs.readFileSync(MANIFEST_PATH, 'utf8');
    base = JSON.parse(raw);
  } catch {
    // fallback empty
  }

  const platforms = structuredClone(base.platforms || {});

  // Apply Vercel / Node environment overrides so updates can be swapped without code edits
  const envOverrides = {
    android: {
      versionCode: process.env.ANDROID_VERSION_CODE,
      versionName: process.env.ANDROID_VERSION_NAME,
      downloadUrl: process.env.ANDROID_APK_URL,
      releaseNotes: process.env.ANDROID_RELEASE_NOTES,
      mandatory: process.env.ANDROID_MANDATORY,
      sha256: process.env.ANDROID_SHA256,
    },
    windows: {
      versionCode: process.env.WINDOWS_VERSION_CODE,
      versionName: process.env.WINDOWS_VERSION_NAME,
      downloadUrl: process.env.WINDOWS_EXE_URL,
      releaseNotes: process.env.WINDOWS_RELEASE_NOTES,
      mandatory: process.env.WINDOWS_MANDATORY,
      sha256: process.env.WINDOWS_SHA256,
    },
    linux: {
      versionCode: process.env.LINUX_VERSION_CODE,
      versionName: process.env.LINUX_VERSION_NAME,
      downloadUrl: process.env.LINUX_APP_URL,
      releaseNotes: process.env.LINUX_RELEASE_NOTES,
      mandatory: process.env.LINUX_MANDATORY,
      sha256: process.env.LINUX_SHA256,
    },
    ios: {
      versionCode: process.env.IOS_VERSION_CODE,
      versionName: process.env.IOS_VERSION_NAME,
      downloadUrl: process.env.IOS_IPA_URL,
      releaseNotes: process.env.IOS_RELEASE_NOTES,
      mandatory: process.env.IOS_MANDATORY,
      sha256: process.env.IOS_SHA256,
    },
    macos: {
      versionCode: process.env.MACOS_VERSION_CODE,
      versionName: process.env.MACOS_VERSION_NAME,
      downloadUrl: process.env.MACOS_APP_URL,
      releaseNotes: process.env.MACOS_RELEASE_NOTES,
      mandatory: process.env.MACOS_MANDATORY,
      sha256: process.env.MACOS_SHA256,
    },
  };

  for (const [key, ov] of Object.entries(envOverrides)) {
    const entry = platforms[key] || { versionCode: 21, versionName: '2.15', mandatory: false, downloadUrl: '', releaseNotes: '', sha256: '' };
    if (ov.versionCode) entry.versionCode = Number(ov.versionCode) || entry.versionCode;
    if (ov.versionName) entry.versionName = String(ov.versionName);
    if (ov.downloadUrl) entry.downloadUrl = String(ov.downloadUrl);
    if (ov.releaseNotes) entry.releaseNotes = String(ov.releaseNotes);
    if (ov.sha256) entry.sha256 = String(ov.sha256);
    if (ov.mandatory !== undefined) entry.mandatory = ov.mandatory === 'true';
    platforms[key] = entry;
  }

  // Optional Supabase live release row override for Android/other platforms
  const supaUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (supaUrl && supaKey && supaUrl.startsWith('http')) {
    try {
      const resp = await fetch(`${supaUrl.replace(/\/$/, '')}/rest/v1/app_releases?select=*&order=version_code.desc&limit=5`, {
        headers: {
          apikey: supaKey,
          Authorization: `Bearer ${supaKey}`,
          Accept: 'application/json',
        },
      });
      if (resp.ok) {
        const rows = await resp.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const latest = rows[0];
          const androidCode = Number(latest.version_code) || 0;
          if (androidCode >= (platforms.android?.versionCode || 0)) {
            platforms.android = {
              ...platforms.android,
              versionCode: androidCode,
              versionName: String(latest.version_name || platforms.android?.versionName || '2.15'),
              downloadUrl: latest.apk_url || platforms.android?.downloadUrl,
              releaseNotes: latest.release_notes || platforms.android?.releaseNotes,
            };
          }
        }
      }
    } catch {
      // Keep file/env manifest on network failure
    }
  }

  const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host || '';
  const proto = req?.headers?.['x-forwarded-proto'] || (host.includes('localhost') ? 'http' : 'https');
  const baseUrl = process.env.CLAN1_VERCEL_BASE_URL || (host ? `${proto}://${host}` : '');

  return {
    service: base.service || 'clan1-update-server',
    baseUrl,
    updatedAt: base.updatedAt || new Date().toISOString(),
    platforms,
  };
}
