import { AppNotification } from '../../types';
import { notificationPermission } from './notificationPermission';
import { NotificationPayload } from './notificationTypes';

const NOTIF_STORAGE_KEY = 'roadguard_notifications';

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Report Verified by Police',
    message: 'Your report #RG-2026-8812 regarding signal jumping has been verified by Inspector R. Selvan.',
    timestamp: '10 mins ago',
    read: false,
    type: 'status_update',
    reportId: 'RG-2026-8812',
  },
  {
    id: 'notif-2',
    title: 'Severe Hazard Alert in Your Area',
    message: 'Waterlogging reported near Hebbal Subway, Bengaluru. Alternate routes recommended.',
    timestamp: '2 hours ago',
    read: false,
    type: 'hazard_alert',
  },
  {
    id: 'notif-3',
    title: 'Official Action Completed',
    message: 'Road obstruction on Ring Road Flyover has been successfully resolved and cleared.',
    timestamp: '1 day ago',
    read: true,
    type: 'official_action',
  },
];

export const notificationService = {
  getNotifications(): AppNotification[] {
    const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  },

  getUnreadCount(): number {
    return this.getNotifications().filter((n) => !n.read).length;
  },

  markAllAsRead(): void {
    const notifs = this.getNotifications().map((n) => ({ ...n, read: true }));
    localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(notifs));
    window.dispatchEvent(new Event('roadguard_notifications_updated'));
  },

  markAsRead(id: string): void {
    const notifs = this.getNotifications().map((n) => (n.id === id ? { ...n, read: true } : n));
    localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(notifs));
    window.dispatchEvent(new Event('roadguard_notifications_updated'));
  },

  addNotification(notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): AppNotification {
    const newNotif: AppNotification = {
      ...notification,
      id: `notif-${Date.now()}`,
      timestamp: 'Just now',
      read: false,
    };

    const notifs = [newNotif, ...this.getNotifications()];
    localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(notifs));
    window.dispatchEvent(new Event('roadguard_notifications_updated'));

    // Trigger real system notification if user granted browser permission
    notificationPermission.sendSystemNotification({
      title: newNotif.title,
      body: newNotif.message,
      data: {
        reportId: newNotif.reportId,
      },
    });

    return newNotif;
  },

  // Notify on real report state changes
  notifyReportSubmitted(reportId: string, category: string): void {
    this.addNotification({
      title: 'Report Submitted Successfully',
      message: `Your report #${reportId} for "${category}" has been filed and routed for verification.`,
      type: 'status_update',
      reportId,
    });
  },

  notifyReportStatusChange(reportId: string, status: string, remarks?: string): void {
    const title = `Report #${reportId} Status: ${status}`;
    const message = remarks
      ? `Updated to ${status}: ${remarks}`
      : `Your report #${reportId} status has been updated to "${status}".`;

    this.addNotification({
      title,
      message,
      type: 'status_update',
      reportId,
    });
  },

  notifyHazardBroadcast(category: string, location: string): void {
    this.addNotification({
      title: `Road Hazard Alert: ${category}`,
      message: `Attention commuters: Active hazard logged at ${location}. Drive cautiously.`,
      type: 'hazard_alert',
    });
  },
};
