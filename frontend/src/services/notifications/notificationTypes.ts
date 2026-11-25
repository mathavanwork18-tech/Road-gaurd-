export type NotificationPermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: {
    url?: string;
    reportId?: string;
    [key: string]: any;
  };
}

export interface DeviceLocationResult {
  latitude: number;
  longitude: number;
  accuracy: number;
  address?: string;
  source: 'gps' | 'manual' | 'search';
  timestamp: number;
}
