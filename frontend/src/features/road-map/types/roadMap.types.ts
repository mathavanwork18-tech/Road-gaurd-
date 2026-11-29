/**
 * RoadGuard India — Road Map Types
 * Defines data structures for the live road problem map, current location,
 * viewport queries, risk scoring, clusters, and interactive markers.
 */

export type RoadIssueCategory =
  | 'Potholes'
  | 'Road construction'
  | 'Dangerous road conditions'
  | 'Waterlogging'
  | 'Damaged roads'
  | 'Traffic hazards'
  | 'Fallen trees or obstacles'
  | 'Streetlight problems'
  | 'Road obstructions'
  | 'Open manholes'
  | 'Missing traffic signs'
  | 'Damaged traffic signals'
  | 'Wrong-side driving'
  | 'Signal jumping'
  | 'Other road hazards';

export type RoadIssueSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export type RoadIssueStatus =
  | 'Pending'
  | 'Under Review'
  | 'Verified'
  | 'In Progress'
  | 'Rejected'
  | 'Resolved';

export type ReportedRiskLevel =
  | 'low'
  | 'moderate'
  | 'high'
  | 'critical'
  | 'insufficient_data';

export type RealtimeSyncStatus = 'connected' | 'syncing' | 'offline';

export type MapTimeRange = 'all' | '24h' | '7d' | '30d';

export interface GeoCoordinate {
  lat: number;
  lng: number;
}

export interface ViewportBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface UserLocationState {
  coords: GeoCoordinate | null;
  accuracy: number | null; // meters
  heading: number | null;
  speed: number | null;
  timestamp: number | null;
  isLocating: boolean;
  permissionStatus: 'prompt' | 'granted' | 'denied' | 'unavailable';
  errorMessage: string | null;
}

export interface RoadIssue {
  id: string;
  reportId?: string;
  category: RoadIssueCategory;
  severity: RoadIssueSeverity;
  title: string;
  description: string;
  locationName: string;
  coordinates: GeoCoordinate;
  accuracyMeters?: number;
  status: RoadIssueStatus;
  isPublicApproved: boolean;
  evidenceUrl?: string;
  evidenceType?: 'image' | 'video';
  reportedAt: string; // ISO date string or formatted timestamp
  updatedAt: string;
  resolvedAt?: string;
  confirmationCount: number;
  assignedOfficer?: string;
  officerRemarks?: string;
  distanceMeters?: number; // Calculated relative to user
  riskScore?: number; // Calculated dynamically
}

export interface RoadIssueFilterState {
  category: string; // 'All' or specific category
  severity: string; // 'All' or specific severity
  status: string; // 'All', 'Reported', 'Verified', 'Resolved', etc.
  timeRange: MapTimeRange; // 'all', '24h', '7d', '30d'
  maxDistanceKm: number | null; // e.g. 5km, 10km, or null for all
  searchQuery: string;
}

export interface AreaRiskAssessment {
  level: ReportedRiskLevel;
  score: number; // 0.0 - 100.0
  activeIssueCount: number;
  criticalCount: number;
  description: string;
  centerCoordinate: GeoCoordinate;
  radiusMeters: number;
}

export interface RoadIssueCluster {
  id: string;
  center: GeoCoordinate;
  issues: RoadIssue[];
  count: number;
  maxSeverity: RoadIssueSeverity;
  bounds?: ViewportBounds;
}

export interface DuplicateCandidate {
  existingIssue: RoadIssue;
  distanceMeters: number;
  timeDiffHours: number;
  matchConfidence: number; // 0.0 - 1.0
}
