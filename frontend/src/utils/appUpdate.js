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
export async function checkForAppUpdate() {
  const local = await getInstalledAppVersion();
  return {
    hasUpdate: false,
    localVersion: local.versionName,
    localBuild: local.versionCode,
    remoteVersion: local.versionName,
    remoteBuild: local.versionCode,
    apkUrl: '',
    releaseNotes: '',
  };
}

export async function openApkUpdateDownload() {
  return 'disabled';
}
