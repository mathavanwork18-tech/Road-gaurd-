/**
 * Road Risk Service
 * Coordinates fetching road issues from database/localStorage, attaching relative distances,
 * applying multi-criteria filters (category, severity, status, time range), computing
 * risk assessments, and registering user confirmations.
 */

import { RoadIssue, GeoCoordinate, RoadIssueFilterState, AreaRiskAssessment } from '../types/roadMap.types';
import { reportService } from '../../../services/reportService';
import { calculateHaversineDistance } from '../utils/distanceCalculation';
import { calculateIndividualRiskScore } from '../algorithms/riskScore';
import { aggregateAreaRisk } from '../algorithms/riskAggregation';

export const roadRiskService = {
  getIssues(userLocation?: GeoCoordinate | null, filters?: Partial<RoadIssueFilterState>): RoadIssue[] {
    const rawReports = reportService.getAllReports();

    // Map existing ReportItem to standardized RoadIssue
    const issues: RoadIssue[] = rawReports
      .filter((r) => r.coordinates && typeof r.coordinates.lat === 'number' && typeof r.coordinates.lng === 'number')
      .map((r) => {
        const coords: GeoCoordinate = { lat: r.coordinates!.lat, lng: r.coordinates!.lng };
        const dist = userLocation ? calculateHaversineDistance(userLocation, coords) : undefined;

        const issue: RoadIssue = {
          id: r.id,
          reportId: r.id,
          category: r.category as any,
          severity: (r.severity as any) || 'Medium',
          title: `${r.category} - ${r.location}`,
          description: r.description,
          locationName: r.location,
          coordinates: coords,
          status: r.status as any,
          isPublicApproved: r.isPublicApproved || r.type === 'hazard',
          evidenceUrl: r.evidenceUrl,
          evidenceType: r.evidenceType,
          reportedAt: r.date,
          updatedAt: r.date,
          confirmationCount: (r as any).confirmationCount || (r.timeline ? r.timeline.length : 1),
          assignedOfficer: r.assignedOfficer,
          officerRemarks: r.officerRemarks,
          distanceMeters: dist,
        };

        issue.riskScore = calculateIndividualRiskScore(issue);
        return issue;
      });

    // Apply filters
    let filtered = issues;

    // 1. Category Filter
    if (filters?.category && filters.category !== 'All') {
      const q = filters.category.toLowerCase();
      filtered = filtered.filter((i) => i.category.toLowerCase().includes(q));
    }

    // 2. Severity Filter
    if (filters?.severity && filters.severity !== 'All') {
      filtered = filtered.filter((i) => i.severity === filters.severity);
    }

    // 3. Status Filter
    if (filters?.status && filters.status !== 'All') {
      if (filters.status === 'Active') {
        filtered = filtered.filter((i) => i.status !== 'Resolved' && i.status !== 'Rejected');
      } else {
        filtered = filtered.filter((i) => i.status.toLowerCase() === filters.status!.toLowerCase());
      }
    }

    // 4. Time Range Filter (24h, 7d, 30d)
    if (filters?.timeRange && filters.timeRange !== 'all') {
      const now = Date.now();
      let maxAgeMs = Infinity;
      if (filters.timeRange === '24h') maxAgeMs = 24 * 60 * 60 * 1000;
      else if (filters.timeRange === '7d') maxAgeMs = 7 * 24 * 60 * 60 * 1000;
      else if (filters.timeRange === '30d') maxAgeMs = 30 * 24 * 60 * 60 * 1000;

      filtered = filtered.filter((i) => {
        try {
          const reportTime = new Date(i.reportedAt).getTime();
          if (isNaN(reportTime)) return true;
          return now - reportTime <= maxAgeMs;
        } catch {
          return true;
        }
      });
    }

    // 5. Max Distance Filter
    if (filters?.maxDistanceKm && userLocation) {
      const maxMeters = filters.maxDistanceKm * 1000;
      filtered = filtered.filter((i) => (i.distanceMeters ?? Infinity) <= maxMeters);
    }

    // 6. Search Query
    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (i) =>
          i.id.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          i.locationName.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      );
    }

    return filtered;
  },

  calculateAreaRisk(center: GeoCoordinate, radiusMeters: number = 1000): AreaRiskAssessment {
    const issues = this.getIssues(center);
    return aggregateAreaRisk(center, issues, radiusMeters);
  },

  confirmIssueStillExists(issueId: string): boolean {
    const all = reportService.getAllReports();
    const item = all.find((r) => r.id === issueId);
    if (!item) return false;

    // Increment confirmation count
    (item as any).confirmationCount = ((item as any).confirmationCount || 1) + 1;

    // Add note to timeline
    const now = new Date();
    const timestampStr = `${now.toISOString().split('T')[0]} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    item.timeline.push({
      status: item.status,
      timestamp: timestampStr,
      note: 'Community member confirmed this road problem is still active.',
    });

    try {
      localStorage.setItem('roadguard_reports_db_v2', JSON.stringify(all));
      window.dispatchEvent(new CustomEvent('roadguard:report-updated', { detail: item }));
      return true;
    } catch {
      return false;
    }
  },
};
