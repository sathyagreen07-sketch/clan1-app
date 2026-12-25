import { Capacitor, registerPlugin } from '@capacitor/core';

const NotifyPlugin = registerPlugin('NotifyPlugin');

/**
 * Requests notification permission on Android 13+ (or Web Notification API).
 */
export async function requestNotificationPermission() {
  if (Capacitor.getPlatform() === 'android') {
    try {
      await NotifyPlugin.requestPermission();
    } catch {
      // Ignore if permission API unavailable
    }
    return;
  }
  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    await Notification.requestPermission().catch(() => {});
  }
}

/**
 * Fires a native Android system notification (or Web Notification when in background).
 */
export async function triggerMessageNotification({ title, body, circleId }) {
  if (Capacitor.getPlatform() === 'android') {
    try {
      await NotifyPlugin.showNotification({
        title: title || 'Clan1 Message',
        body: body || 'New family message',
        circleId: circleId || '',
      });
    } catch {
      // Ignore if native notification fails
    }
    return;
  }
  if (
    typeof Notification !== 'undefined' &&
    Notification.permission === 'granted' &&
    document.visibilityState !== 'visible'
  ) {
    try {
      new Notification(title || 'Clan1 Message', { body: body || 'New family message' });
    } catch {
      // Ignore on unsupported browsers
    }
  }
}
