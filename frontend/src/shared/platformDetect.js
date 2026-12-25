import { Capacitor } from '@capacitor/core';

export const SUPPORTED_PLATFORMS = ['desktop', 'linux', 'android', 'ios'];

/**
 * Resolves which platform folder/experience should render:
 * - 'desktop': Windows / macOS widescreen desktop UI
 * - 'linux': Linux desktop UI
 * - 'android': Android Capacitor / mobile UI
 * - 'ios': iOS mobile web fallback (native Apple devices run SwiftUI in ios/ & apple/)
 */
export function detectPlatform() {
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('platform')?.toLowerCase();
      if (q && SUPPORTED_PLATFORMS.includes(q)) {
        return q;
      }
      const preview = localStorage.getItem('clan1_platform_preview');
      if (preview && SUPPORTED_PLATFORMS.includes(preview)) {
        return preview;
      }
    } catch {
      // ignore URL/storage access errors
    }

    if (window.clan1Desktop?.shell === 'linux') return 'linux';
    if (window.clan1Desktop?.shell === 'desktop') return 'desktop';
  }

  const envPlatform = import.meta.env.VITE_PLATFORM?.toLowerCase();
  if (envPlatform && SUPPORTED_PLATFORMS.includes(envPlatform)) {
    return envPlatform;
  }

  const capPlatform = Capacitor.getPlatform();
  if (capPlatform === 'android') return 'android';
  if (capPlatform === 'ios') return 'ios';

  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    if (/Android/i.test(ua)) return 'android';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
    if (/Linux/i.test(ua) && !/Android/i.test(ua)) return 'linux';
  }

  return 'desktop';
}

export function setPlatformPreview(platformOrNull) {
  try {
    if (!platformOrNull) {
      localStorage.removeItem('clan1_platform_preview');
    } else if (SUPPORTED_PLATFORMS.includes(platformOrNull)) {
      localStorage.setItem('clan1_platform_preview', platformOrNull);
    }
  } catch {
    // ignore storage errors
  }
}

export function getPlatformMeta(platform) {
  switch (platform) {
    case 'linux':
      return {
        id: 'linux',
        label: 'Linux Desktop',
        folder: 'linux/',
        uiFolder: 'src/platforms/linux/',
        isDesktop: true,
        badge: 'Linux Edition',
      };
    case 'android':
      return {
        id: 'android',
        label: 'Android',
        folder: 'android/',
        uiFolder: 'src/platforms/android/',
        isDesktop: false,
        badge: 'Android App',
      };
    case 'ios':
      return {
        id: 'ios',
        label: 'Apple Swift (iOS / macOS)',
        folder: 'ios/ & apple/',
        uiFolder: 'src/platforms/ios/ + SwiftUI',
        isDesktop: false,
        badge: 'Apple iOS',
      };
    default:
      return {
        id: 'desktop',
        label: 'Desktop (Windows / macOS)',
        folder: 'desktop/',
        uiFolder: 'src/platforms/desktop/',
        isDesktop: true,
        badge: 'Desktop Edition',
      };
  }
}
