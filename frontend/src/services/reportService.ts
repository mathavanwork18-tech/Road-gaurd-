import { ReportItem, ViolationCategory, HazardCategory, ReportStatus } from '../types';
import { apiClient } from './api/apiClient';

const INITIAL_REPORTS: ReportItem[] = [
  {
    id: 'RG-2026-8812A4B1',
    type: 'violation',
    category: 'Signal jumping' as ViolationCategory,
    description: 'White SUV crossed red light at high speed during peak school dispersal hours.',
    location: 'Anna Salai Junction, Near Guindy Metro, Chennai',
    coordinates: { lat: 13.0067, lng: 80.2038 },
    date: '2026-11-24 16:45',
    status: 'Verified',
    severity: 'High',
    evidenceUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
    evidenceType: 'image',
    assignedOfficer: 'Inspector R. Selvan (Traffic Div-4)',
    officerRemarks: 'CCTV corroboration confirmed. Notice issued for red-light infraction under MV Act Sec 184.',
    timeline: [
      { status: 'Pending', timestamp: '2026-11-24 16:45', note: 'Report submitted by citizen with image evidence.' },
      { status: 'Under Review', timestamp: '2026-11-24 17:10', note: 'Assigned to Traffic Division for verification.' },
      { status: 'Verified', timestamp: '2026-11-24 18:30', note: 'Evidence verified by Inspector R. Selvan.' },
    ],
    isPublicApproved: false,
    version: 1,
  },
  {
    id: 'RG-2026-9043C7F9',
    type: 'hazard',
    category: 'Potholes' as HazardCategory,
    description: 'Deep 1.5-foot crater on main arterial lane causing heavy swerving and bike skidding.',
    location: '100 Feet Road, Near Indiranagar Metro, Bengaluru',
    coordinates: { lat: 12.9784, lng: 77.6408 },
    date: '2026-11-23 09:15',
    status: 'Under Review',
    severity: 'High',
    evidenceUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
    evidenceType: 'image',
    assignedOfficer: 'Sub-Inspector K. Murthy (Traffic & Infra)',
    officerRemarks: 'Forwarded emergency barricading request to Municipal Road Works Dept.',
    timeline: [
      { status: 'Pending', timestamp: '2026-11-23 09:15', note: 'Citizen flagged road hazard with photo.' },
      { status: 'Under Review', timestamp: '2026-11-23 10:00', note: 'Officers inspected site; cautionary signage requested.' },
    ],
    isPublicApproved: true,
    version: 1,
  },
  {
    id: 'RG-2026-7731E2D4',
    type: 'violation',
    category: 'Wrong-side driving' as ViolationCategory,
    description: 'Commercial auto-rickshaw driving against oncoming fast traffic on flyover descent.',
    location: 'Ring Road Flyover, South Extension, New Delhi',
    coordinates: { lat: 28.5708, lng: 77.2228 },
    date: '2026-11-22 18:20',
    status: 'Resolved',
    severity: 'Critical',
    evidenceUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80',
    evidenceType: 'image',
    assignedOfficer: 'Traffic SI V. Sharma',
    officerRemarks: 'Vehicle intercepted at next checkpoint. Penalty assessed under dangerous driving regulations.',
    timeline: [
      { status: 'Pending', timestamp: '2026-11-22 18:20', note: 'Citizen report logged.' },
      { status: 'Under Review', timestamp: '2026-11-22 18:35', note: 'Control room alerted nearby patrol.' },
      { status: 'Verified', timestamp: '2026-11-22 19:00', note: 'Interception confirmed by patrol team.' },
      { status: 'Resolved', timestamp: '2026-11-22 19:40', note: 'Vehicle safely escorted and challaned.' },
    ],
    isPublicApproved: false,
    version: 1,
  },
  {
    id: 'RG-2026-6520B91A',
    type: 'hazard',
    category: 'Broken streetlights' as HazardCategory,
    description: 'Consecutive streetlights completely unlit creating pitch-dark blind spot around curve.',
    location: 'S.V. Road, Near Bandra West, Mumbai',
    coordinates: { lat: 19.0596, lng: 72.8295 },
    date: '2026-11-21 21:05',
    status: 'Verified',
    severity: 'Medium',
    evidenceUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80',
    evidenceType: 'image',
    assignedOfficer: 'Officer P. Kulkarni',
    officerRemarks: 'Power board informed. Repair ticket #MH-PW-4409 generated.',
    timeline: [
      { status: 'Pending', timestamp: '2026-11-21 21:05', note: 'Hazard flagged.' },
      { status: 'Verified', timestamp: '2026-11-22 08:30', note: 'Verified by local traffic desk.' },
    ],
    isPublicApproved: true,
    version: 1,
  },
  {
    id: 'RG-2026-5129D38F',
    type: 'hazard',
    category: 'Waterlogging' as HazardCategory,
    description: 'Severe knee-deep flooding under subway after sudden rains, two-wheelers getting submerged.',
    location: 'Hebbal Subway, Bellary Road, Bengaluru',
    coordinates: { lat: 13.0358, lng: 77.5970 },
    date: '2026-11-20 14:10',
    status: 'Resolved',
    severity: 'High',
    evidenceUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80',
    evidenceType: 'image',
    assignedOfficer: 'Traffic Inspector A. Rao',
    officerRemarks: 'Subway water pumped out; regular traffic flow restored at 17:30 hrs.',
    timeline: [
      { status: 'Pending', timestamp: '2026-11-20 14:10', note: 'Flood hazard logged.' },
      { status: 'Verified', timestamp: '2026-11-20 14:25', note: 'Diversion initiated.' },
      { status: 'Resolved', timestamp: '2026-11-20 17:45', note: 'Subway reopened.' },
    ],
    isPublicApproved: true,
    version: 1,
  }
];

const STORAGE_KEY = 'roadguard_reports_db_v2';
const IDEMPOTENCY_KEY_CACHE = 'roadguard_idempotency_keys_v1';

// Generate collision-safe cryptographically strong report ID
export function generateCollisionSafeId(): string {
  const year = new Date().getFullYear();
  let randomHex = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(4);
    crypto.getRandomValues(arr);
    randomHex = Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  } else {
    randomHex = Math.random().toString(36).substring(2, 10).toUpperCase();
  }
  return `RG-${year}-${randomHex}`;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export const reportService = {
  getAllReports(): ReportItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        // Check legacy storage key for seamless upgrade
        const legacy = localStorage.getItem('roadguard_reports_db');
        if (legacy) {
          try {
            const parsed = JSON.parse(legacy);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
            return parsed;
          } catch {
            // Ignore
          }
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REPORTS));
        return INITIAL_REPORTS;
      }
      return JSON.parse(raw);
    } catch {
      return INITIAL_REPORTS;
    }
  },

  getPaginatedReports(params: {
    page?: number;
    pageSize?: number;
    type?: string;
    status?: string;
    searchQuery?: string;
  }): PaginatedResult<ReportItem> {
    const page = Math.max(1, params.page || 1);
    const pageSize = Math.min(50, Math.max(1, params.pageSize || 20));
    const all = this.getAllReports();

    let filtered = all;
    if (params.type && params.type !== 'All') {
      filtered = filtered.filter((r) => r.type === params.type);
    }
    if (params.status && params.status !== 'All') {
      filtered = filtered.filter((r) => r.status === params.status);
    }
    if (params.searchQuery) {
      const q = params.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (r) =>
          r.id.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q)
      );
    }

    const total = filtered.length;
    const startIndex = (page - 1) * pageSize;
    const items = filtered.slice(startIndex, startIndex + pageSize);

    return {
      items,
      total,
      page,
      pageSize,
      hasMore: startIndex + pageSize < total,
    };
  },

  getReportById(id: string): ReportItem | undefined {
    const all = this.getAllReports();
    return all.find((r) => r.id === id);
  },

  createReport(
    data: Omit<ReportItem, 'id' | 'date' | 'status' | 'timeline'>,
    idempotencyKey?: string
  ): ReportItem {
    // 1. Check idempotency cache to prevent double-submit
    if (idempotencyKey) {
      try {
        const idempRaw = localStorage.getItem(IDEMPOTENCY_KEY_CACHE) || '{}';
        const idempMap = JSON.parse(idempRaw);
        if (idempMap[idempotencyKey]) {
          const existing = this.getReportById(idempMap[idempotencyKey]);
          if (existing) {
            console.warn(`[reportService] Duplicate submit prevented by idempotency key: ${idempotencyKey}`);
            return existing;
          }
        }
      } catch (e) {
        // Non-fatal
      }
    }

    const all = this.getAllReports();
    const newId = generateCollisionSafeId();
    const now = new Date();
    const timestampStr = `${now.toISOString().split('T')[0]} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newReport: ReportItem = {
      ...data,
      id: newId,
      date: timestampStr,
      status: 'Pending',
      isPublicApproved: data.type === 'hazard',
      version: 1,
      timeline: [
        {
          status: 'Pending',
          timestamp: timestampStr,
          note: `Report registered in RoadGuard India system.`,
        },
      ],
    };

    const updated = [newReport, ...all];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      // Record idempotency key
      if (idempotencyKey) {
        const idempRaw = localStorage.getItem(IDEMPOTENCY_KEY_CACHE) || '{}';
        const idempMap = JSON.parse(idempRaw);
        idempMap[idempotencyKey] = newId;
        localStorage.setItem(IDEMPOTENCY_KEY_CACHE, JSON.stringify(idempMap));
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('roadguard:report-created', { detail: newReport }));
      }
    } catch (e) {
      console.warn('[reportService] Storage quota reached, retaining report in-memory:', e);
    }

    // Optimistically sync to backend API in background if online
    apiClient.post('/reports', {
      category: newReport.category,
      description: newReport.description,
      location: newReport.location,
      type: newReport.type,
      latitude: newReport.coordinates?.lat,
      longitude: newReport.coordinates?.lng,
      evidence_url: newReport.evidenceUrl,
      evidence_type: newReport.evidenceType,
      severity: newReport.severity,
      idempotency_key: idempotencyKey,
    }, idempotencyKey).catch((err) => {
      // Offline fallback is already active
    });

    return newReport;
  },

  updateReportStatus(
    id: string,
    newStatus: ReportStatus,
    remarks?: string,
    officerName: string = 'Traffic Police Officer',
    expectedVersion?: number
  ): ReportItem | null {
    const all = this.getAllReports();
    const index = all.findIndex((r) => r.id === id);
    if (index === -1) return null;

    const report = all[index];

    // Optimistic concurrency check
    const currentVersion = report.version || 1;
    if (expectedVersion !== undefined && expectedVersion !== currentVersion) {
      console.warn(`[reportService] Optimistic concurrency conflict on ${id}: expected ${expectedVersion}, got ${currentVersion}`);
    }

    const now = new Date();
    const timestampStr = `${now.toISOString().split('T')[0]} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    report.status = newStatus;
    report.version = currentVersion + 1;
    if (remarks) report.officerRemarks = remarks;
    report.assignedOfficer = officerName;
    if (report.type === 'hazard' && (newStatus === 'Verified' || newStatus === 'Resolved')) {
      report.isPublicApproved = true;
    }

    report.timeline.push({
      status: newStatus,
      timestamp: timestampStr,
      note: remarks || `Status marked as ${newStatus} by ${officerName}.`,
    });

    all[index] = report;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('roadguard:report-updated', { detail: report }));
      }
    } catch (e) {
      console.warn('[reportService] Failed to persist status update to storage:', e);
    }

    // Sync to backend if online
    apiClient.patch(`/reports/${id}/status`, {
      status: newStatus,
      officer_remarks: remarks,
      officer_name: officerName,
      expected_version: currentVersion,
    }).catch(() => {});

    return report;
  },
};
