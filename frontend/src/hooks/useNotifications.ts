import { useState, useEffect, useCallback } from 'react';
import { notificationPermission } from '../services/notifications/notificationPermission';
import { notificationService } from '../services/notifications/notificationService';
import { NotificationPermissionState } from '../services/notifications/notificationTypes';
import { AppNotification } from '../types';

export const useNotifications = () => {
  const [permission, setPermission] = useState<NotificationPermissionState>(
    notificationPermission.getPermission()
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(
    notificationService.getNotifications()
  );
  const [unreadCount, setUnreadCount] = useState<number>(notificationService.getUnreadCount());

  const refresh = useCallback(() => {
    setNotifications(notificationService.getNotifications());
    setUnreadCount(notificationService.getUnreadCount());
    setPermission(notificationPermission.getPermission());
  }, []);

  useEffect(() => {
    const handleUpdate = () => refresh();
    window.addEventListener('roadguard_notifications_updated', handleUpdate);
    return () => window.removeEventListener('roadguard_notifications_updated', handleUpdate);
  }, [refresh]);

  const requestPermission = async () => {
    const state = await notificationPermission.requestPermission();
    setPermission(state);
    return state;
  };

  const markAllAsRead = () => {
    notificationService.markAllAsRead();
    refresh();
  };

  const markAsRead = (id: string) => {
    notificationService.markAsRead(id);
    refresh();
  };

  return {
    permission,
    notifications,
    unreadCount,
    requestPermission,
    markAllAsRead,
    markAsRead,
    refresh,
    isSupported: notificationPermission.isSupported(),
  };
};
