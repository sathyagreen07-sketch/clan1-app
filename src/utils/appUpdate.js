import { Capacitor, registerPlugin } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';

const ApkUpdater = registerPlugin('ApkUpdater');

export const APP_VERSION_CODE = 3;
export const APP_VERSION_NAME = '1.2';

const VERSION_MANIFEST_URL =
  'https://raw.githubusercontent.com/sathyagreen07-sketch/clan1-app/main/public/version.json';
const GITHUB_LATEST_RELEASE_URL =
  'https://api.github.com/repos/sathyagreen07-sketch/clan1-app/releases/latest';
const DEFAULT_APK_URL =
  'https://github.com/sathyagreen07-sketch/clan1-app/releases/download/v1.0.0/clan1-v1.0.apk';

/**
 * Resolves the installed app version and build number from Capacitor on native
 * devices, falling back to the bundled constants on web.
 */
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
      // Fall back to bundled constants if CapApp.getInfo() is unavailable
    }
  }
  return {
    versionName: APP_VERSION_NAME,
    versionCode: APP_VERSION_CODE,
  };
}

/**
 * Checks the remote version manifest (with GitHub Releases fallback) and
 * returns whether a newer APK build is available for installation.
 */
export async function checkForAppUpdate() {
  const local = await getInstalledAppVersion();

  try {
    const res = await fetch(`${VERSION_MANIFEST_URL}?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      const remoteCode = Number(data.versionCode) || 0;
      const remoteName = String(data.versionName || '');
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
        apkUrl: data.apkUrl || DEFAULT_APK_URL,
        releaseNotes:
          data.releaseNotes ||
          'A newer version of Clan1 is ready to install.',
      };
    }
  } catch {
    // Fall through to GitHub Releases API fallback
  }

  try {
    const relRes = await fetch(GITHUB_LATEST_RELEASE_URL, {
      cache: 'no-store',
    });
    if (relRes.ok) {
      const rel = await relRes.json();
      const apkAsset = Array.isArray(rel.assets)
        ? rel.assets.find((a) => a.name && a.name.endsWith('.apk'))
        : null;
      const tagVersion = String(rel.tag_name || '').replace(/^v/i, '');
      return {
        hasUpdate: false,
        localVersion: local.versionName,
        localBuild: local.versionCode,
        remoteVersion: tagVersion || local.versionName,
        remoteBuild: local.versionCode,
        apkUrl: apkAsset?.browser_download_url || DEFAULT_APK_URL,
        releaseNotes:
          rel.body || 'Latest Clan1 release is available on GitHub.',
      };
    }
  } catch {
    // Offline or network restricted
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

/**
 * Downloads the APK right inside Android and launches the system package
 * installer (preserving all app data without uninstalling). Falls back to
 * opening the APK URL in the browser if native install is unavailable.
 */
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
      await Browser.open({ url: apkUrl });
      return 'browser';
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
