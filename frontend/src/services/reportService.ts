import { ReportItem, ViolationCategory, HazardCategory, ReportStatus } from '../types';

const INITIAL_REPORTS: ReportItem[] = [
  {
    id: 'RG-2026-8812',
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
  },
  {
    id: 'RG-2026-9043',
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
  },
  {
    id: 'RG-2026-7731',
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
  },
  {
    id: 'RG-2026-6520',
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
  },
  {
    id: 'RG-2026-5129',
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
  }
];

const STORAGE_KEY = 'roadguard_reports_db';

export const reportService = {
  getAllReports(): ReportItem[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REPORTS));
      return INITIAL_REPORTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_REPORTS;
    }
  },

  getReportById(id: string): ReportItem | undefined {
    const all = this.getAllReports();
    return all.find((r) => r.id === id);
  },

  createReport(data: Omit<ReportItem, 'id' | 'date' | 'status' | 'timeline'>): ReportItem {
    const all = this.getAllReports();
    const newId = `RG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const timestampStr = `${now.toISOString().split('T')[0]} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newReport: ReportItem = {
      ...data,
      id: newId,
      date: timestampStr,
      status: 'Pending',
      isPublicApproved: data.type === 'hazard', // hazards can be shared safely once approved
      timeline: [
        {
          status: 'Pending',
          timestamp: timestampStr,
          note: `Report registered in RoadGuard India demo system.`,
        },
      ],
    };

    const updated = [newReport, ...all];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return newReport;
  },

  updateReportStatus(id: string, newStatus: ReportStatus, remarks?: string, officerName: string = 'Traffic Police Officer'): ReportItem | null {
    const all = this.getAllReports();
    const index = all.findIndex((r) => r.id === id);
    if (index === -1) return null;

    const report = all[index];
    const now = new Date();
    const timestampStr = `${now.toISOString().split('T')[0]} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    report.status = newStatus;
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return report;
  },
};
