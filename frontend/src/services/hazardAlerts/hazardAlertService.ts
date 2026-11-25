import { calculateDistanceMeters } from '../duplicateDetection/duplicateService';
import { reportService } from '../reportService';
import { notificationPermission } from '../notifications/notificationPermission';
import { ReportItem } from '../../types';

export interface AlertPreferences {
  enableNearbyAlerts: boolean;
  radiusKm: number; // e.g. 1, 3, 5, 10
  notifyOnVerifiedOnly: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // '22:00'
  quietHoursEnd: string; // '07:00'
  categoriesEnabled: { [category: string]: boolean };
}

const DEFAULT_PREFS: AlertPreferences = {
  enableNearbyAlerts: true,
  radiusKm: 3,
  notifyOnVerifiedOnly: true,
  quietHoursEnabled: true,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  categoriesEnabled: {
    Potholes: true,
    Waterlogging: true,
    'Broken streetlights': true,
    'Damaged traffic signals': true,
    'Road obstructions': true,
  },
};

const PREFS_STORAGE_KEY = 'roadguard_alert_prefs';

export const hazardAlertService = {
  getPreferences(): AlertPreferences {
    try {
      const raw = localStorage.getItem(PREFS_STORAGE_KEY);
      return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  },

  savePreferences(prefs: AlertPreferences): void {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  },

  isQuietHours(prefs: AlertPreferences): boolean {
    if (!prefs.quietHoursEnabled) return false;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const [startH, startM] = prefs.quietHoursStart.split(':').map(Number);
    const [endH, endM] = prefs.quietHoursEnd.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    if (startMinutes > endMinutes) {
      // Overnight (e.g. 22:00 to 07:00)
      return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
    }
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  },

  findNearbyHazards(coords: { lat: number; lng: number }): {
    hazards: { report: ReportItem; distanceMeters: number }[];
    alertSentCount: number;
  } {
    const prefs = this.getPreferences();
    if (!prefs.enableNearbyAlerts) return { hazards: [], alertSentCount: 0 };

    const maxMeters = prefs.radiusKm * 1000;
    const all = reportService.getAllReports();

    const nearby: { report: ReportItem; distanceMeters: number }[] = [];

    all.forEach((r) => {
      if (r.type === 'hazard' && r.coordinates) {
        if (prefs.notifyOnVerifiedOnly && r.status !== 'Verified') return;
        if (prefs.categoriesEnabled[r.category] === false) return;

        const dist = calculateDistanceMeters(coords.lat, coords.lng, r.coordinates.lat, r.coordinates.lng);
        if (dist <= maxMeters) {
          nearby.push({ report: r, distanceMeters: dist });
        }
      }
    });

    nearby.sort((a, b) => a.distanceMeters - b.distanceMeters);

    // If eligible and not quiet hours, trigger system notification for top hazard
    let alertSentCount = 0;
    if (nearby.length > 0 && !this.isQuietHours(prefs)) {
      const top = nearby[0];
      const distKm = (top.distanceMeters / 1000).toFixed(1);
      const sent = notificationPermission.sendSystemNotification({
        title: `Caution: Nearby Road Hazard (${distKm} km)`,
        body: `${top.report.category} reported at ${top.report.location}. Drive safely.`,
        tag: `hazard-nearby-${top.report.id}`,
        data: { reportId: top.report.id },
      });
      if (sent) alertSentCount = 1;
    }

    return { hazards: nearby, alertSentCount };
  },
};
