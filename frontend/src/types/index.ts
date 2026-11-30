export type UserRole = 'public' | 'police' | 'admin';

export type ViolationCategory =
  | 'Wrong-side driving'
  | 'Signal jumping'
  | 'Rash or dangerous driving'
  | 'Helmet violation'
  | 'Seat belt violation'
  | 'Wrong parking'
  | 'Mobile phone usage while driving'
  | 'Overloading'
  | 'Blocking public roads'
  | 'Other traffic violations';

export type HazardCategory =
  | 'Potholes'
  | 'Damaged roads'
  | 'Broken streetlights'
  | 'Waterlogging'
  | 'Open manholes'
  | 'Fallen trees'
  | 'Road obstructions'
  | 'Missing traffic signs'
  | 'Damaged traffic signals'
  | 'Other road hazards';

export type ReportStatus =
  | 'Pending'
  | 'Under Review'
  | 'Verified'
  | 'Rejected'
  | 'Resolved';

export interface ReportItem {
  id: string;
  type: 'violation' | 'hazard';
  category: ViolationCategory | HazardCategory;
  description: string;
  location: string;
  coordinates?: { lat: number; lng: number };
  date: string;
  status: ReportStatus;
  evidenceUrl?: string;
  evidenceType?: 'image' | 'video';
  severity?: 'Low' | 'Medium' | 'High' | 'Critical';
  officerRemarks?: string;
  assignedOfficer?: string;
  timeline: {
    status: ReportStatus;
    timestamp: string;
    note: string;
  }[];
  isPublicApproved?: boolean;
  version?: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'status_update' | 'new_report' | 'hazard_alert' | 'official_action';
  reportId?: string;
}

export type SupportedLanguage = 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'bn';
