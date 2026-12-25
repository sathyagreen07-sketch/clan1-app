import { Capacitor, registerPlugin } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { supabase } from '../lib/supabaseClient';

const ApkUpdater = registerPlugin('ApkUpdater');

export const APP_VERSION_CODE = 22;
export const APP_VERSION_NAME = '2.16';
export const APP_BUILD_STAMP = '2026-12-25T23:25:00+05:30';

export const UPDATE_SERVER_STORAGE_KEY = 'clan1_update_server_url';
export const DEFAULT_UPDATE_SERVER_URL = 'https://go-backend-three.vercel.app';

export function getConfiguredUpdateServerUrl() {
  try {
    const saved = localStorage.getItem(UPDATE_SERVER_STORAGE_KEY)?.trim();
    if (saved && saved.startsWith('http')) return saved.replace(/\/$/, '');
  } catch {
    // ignore storage errors
  }
  const envUrl = import.meta.env.VITE_UPDATE_SERVER_URL?.trim();
  if (envUrl && envUrl.startsWith('http')) return envUrl.replace(/\/$/, '');
  // On web, prefer same-origin `/api/update` (routed to `backend` by Vercel Services)
  return Capacitor.isNativePlatform() ? DEFAULT_UPDATE_SERVER_URL : '';
}

export function setConfiguredUpdateServerUrl(url) {
  try {
    const clean = String(url || '').trim().replace(/\/$/, '');
    if (!clean) {
      localStorage.removeItem(UPDATE_SERVER_STORAGE_KEY);
    } else {
      localStorage.setItem(UPDATE_SERVER_STORAGE_KEY, clean);
    }
    return clean;
  } catch {
    return '';
  }
}

const MANIFEST_ENDPOINTS = [
  'https://raw.githubusercontent.com/sathyagreen07-sketch/clan1-app/main/frontend/public/version.json',
  'https://raw.githubusercontent.com/sathyagreen07-sketch/clan1-app/main/public/version.json',
  'https://cdn.jsdelivr.net/gh/sathyagreen07-sketch/clan1-app@main/frontend/public/version.json',
  ...(Capacitor.isNativePlatform() ? [] : ['/version.json']),
];
const GITHUB_RELEASES_API =
  'https://api.github.com/repos/sathyagreen07-sketch/clan1-app/releases/latest';
const DEFAULT_APK_URL =
  'https://github.com/sathyagreen07-sketch/clan1-app/releases/download/v2.16.0/Clan1-Android-v2.16.apk';

async function fetchJsonSmart(url) {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Fall back to native Android HttpURLConnection
  }
  if (Capacitor.getPlatform() === 'android') {
    const nativeRes = await ApkUpdater.fetchManifest({ url });
    if (nativeRes?.body) {
      return JSON.parse(nativeRes.body);
    }
  }
  throw new Error('Unreachable');
}

function buildResult(local, remoteCode, remoteName, apkUrl, releaseNotes) {
  const hasUpdate =
    remoteCode > local.versionCode ||
    (remoteCode === local.versionCode &&
      Boolean(remoteName) &&
      remoteName !== local.versionName);

  return {
    hasUpdate,
    localVersion: local.versionName,
    localBuild: local.versionCode,
    remoteVersion: remoteName || local.versionName,
    remoteBuild: remoteCode || local.versionCode,
    apkUrl: apkUrl || DEFAULT_APK_URL,
    releaseNotes:
      releaseNotes || 'A newer version of Clan1 is ready to install.',
  };
}

export async function getInstalledAppVersion() {
  if (Capacitor.isNativePlatform()) {
    try {
      const info = await CapApp.getInfo();
      const buildNum = parseInt(info.build, 10);
      return {
        versionName: info.version || APP_VERSION_NAME,
        versionCode: Number.isFinite(buildNum) ? buildNum : APP_VERSION_CODE,
      };
    } catch {
      // Fall back to bundled constants
    }
  }
  return {
    versionName: APP_VERSION_NAME,
    versionCode: APP_VERSION_CODE,
  };
}

/**
 * Checks updates in priority order:
 * 1. User's Vercel Update Server (`/api/update`) when configured
 * 2. Supabase `app_releases` table
 * 3. Public GitHub CDN manifest & GitHub Releases API
 */
export async function checkForAppUpdate(platformHint) {
  const local = await getInstalledAppVersion();
  let latestCandidate = null;
  const consider = (res) => {
    if (!latestCandidate || res.remoteBuild > latestCandidate.remoteBuild) {
      latestCandidate = res;
    }
    return res.hasUpdate ? res : null;
  };
  const platform =
    platformHint ||
    (Capacitor.getPlatform() === 'android'
      ? 'android'
      : Capacitor.getPlatform() === 'ios'
        ? 'ios'
        : 'windows');

  const serverUrl = getConfiguredUpdateServerUrl();
  const updateBase = serverUrl || (Capacitor.isNativePlatform() ? DEFAULT_UPDATE_SERVER_URL : '');
  try {
    const apiUrl = `${updateBase}/api/update?platform=${encodeURIComponent(platform)}&versionCode=${local.versionCode}&version=${encodeURIComponent(local.versionName)}&t=${Date.now()}`;
    const data = await fetchJsonSmart(apiUrl);
    if (data && (data.versionCode || data.latestVersionCode || data.versionName)) {
      const hit = consider(buildResult(
        local,
        Number(data.versionCode || data.latestVersionCode) || local.versionCode,
        String(data.versionName || data.latestVersion || local.versionName),
        data.downloadUrl || data.apkUrl || DEFAULT_APK_URL,
        data.releaseNotes
      ));
      if (hit) return hit;
    }
  } catch {
    // Fall through to Supabase / CDN mirrors
  }

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('app_releases')
        .select('*')
        .order('version_code', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        const hit = consider(buildResult(
          local,
          Number(data.version_code) || local.versionCode,
          String(data.version_name || local.versionName),
          data.apk_url || DEFAULT_APK_URL,
          data.release_notes
        ));
        if (hit) return hit;
      }
    } catch {
      // Fall through to CDN mirrors
    }
  }

  for (const baseUrl of MANIFEST_ENDPOINTS) {
    try {
      const data = await fetchJsonSmart(`${baseUrl}?t=${Date.now()}`);
      if (data && (data.versionCode || data.versionName)) {
        const hit = consider(buildResult(
          local,
          Number(data.versionCode) || 0,
          String(data.versionName || ''),
          data.apkUrl || DEFAULT_APK_URL,
          data.releaseNotes
        ));
        if (hit) return hit;
      }
    } catch {
      // Try next mirror
    }
  }

  try {
    const gh = await fetchJsonSmart(`${GITHUB_RELEASES_API}?t=${Date.now()}`);
    if (gh && gh.tag_name) {
      const tagClean = String(gh.tag_name).replace(/^v/i, '');
      const apkAsset = Array.isArray(gh.assets)
        ? gh.assets.find((a) => String(a?.name || '').toLowerCase().endsWith('.apk'))
        : null;
      if (apkAsset?.browser_download_url) {
        const parts = tagClean.split('.').map((n) => parseInt(n, 10) || 0);
        const inferredCode = (parts[0] || 0) * 10 + (parts[1] || 0);
        const hit = consider(buildResult(
          local,
          Math.max(inferredCode, local.versionCode),
          tagClean,
          apkAsset.browser_download_url,
          gh.body || `Clan1 ${gh.tag_name} is available.`
        ));
        if (hit) return hit;
      }
    }
  } catch {
    // GitHub API fallback failed
  }

  if (latestCandidate) {
    return latestCandidate;
  }

  return {
    hasUpdate: false,
    localVersion: local.versionName,
    localBuild: local.versionCode,
    remoteVersion: local.versionName,
    remoteBuild: local.versionCode,
    apkUrl: DEFAULT_APK_URL,
    releaseNotes: '',
    error: true,
  };
}

export async function openApkUpdateDownload(apkUrl = DEFAULT_APK_URL, onProgress) {
  if (Capacitor.getPlatform() === 'android') {
    let listenerHandle = null;
    try {
      if (typeof onProgress === 'function') {
        listenerHandle = await ApkUpdater.addListener('downloadProgress', (ev) => {
          if (typeof ev?.progress === 'number') {
            onProgress(ev.progress);
          }
        });
      }
      const res = await ApkUpdater.downloadAndInstall({ url: apkUrl });
      return res?.status || 'installing';
    } catch {
      return 'error';
    } finally {
      if (listenerHandle) {
        await listenerHandle.remove().catch(() => {});
      }
    }
  }
  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url: apkUrl });
    return 'browser';
  }
  window.open(apkUrl, '_blank', 'noopener,noreferrer');
  return 'browser';
}
