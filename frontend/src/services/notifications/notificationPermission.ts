import { NotificationPermissionState, NotificationPayload } from './notificationTypes';

class NotificationPermissionManager {
  private static STORAGE_PREF_KEY = 'roadguard_notification_pref';

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  public getPermission(): NotificationPermissionState {
    if (!this.isSupported()) {
      return 'unsupported';
    }
    return Notification.permission as NotificationPermissionState;
  }

  public async requestPermission(): Promise<NotificationPermissionState> {
    if (!this.isSupported()) {
      return 'unsupported';
    }

    try {
      const result = await Notification.requestPermission();
      localStorage.setItem(NotificationPermissionManager.STORAGE_PREF_KEY, result);
      return result as NotificationPermissionState;
    } catch (err) {
      console.warn('Failed to request notification permission:', err);
      return Notification.permission as NotificationPermissionState;
    }
  }

  public sendSystemNotification(payload: NotificationPayload): boolean {
    if (!this.isSupported() || Notification.permission !== 'granted') {
      return false;
    }

    try {
      // Use RoadGuard official uploaded logo as notification icon
      const iconUrl = '/roadguard-logo.jpg';
      const notification = new Notification(payload.title, {
        body: payload.body,
        icon: payload.icon || iconUrl,
        badge: payload.badge || iconUrl,
        tag: payload.tag || 'roadguard-alert',
        data: payload.data,
      });

      notification.onclick = () => {
        window.focus();
        if (payload.data?.url) {
          window.location.href = payload.data.url;
        } else if (payload.data?.reportId) {
          window.location.href = `/reports`;
        }
        notification.close();
      };

      return true;
    } catch (err) {
      console.error('Error triggering Notification API:', err);
      return false;
    }
  }
}

export const notificationPermission = new NotificationPermissionManager();
