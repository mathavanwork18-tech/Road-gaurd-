/**
 * Road Risk Service
 * Coordinates fetching road issues from database/localStorage, attaching relative distances,
 * computing risk assessments, and registering user confirmations.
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
      .filter(r => r.coordinates && typeof r.coordinates.lat === 'number' && typeof r.coordinates.lng === 'number')
      .map(r => {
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
          confirmationCount: 1, // Base initial confirmation
          assignedOfficer: r.assignedOfficer,
          officerRemarks: r.officerRemarks,
          distanceMeters: dist,
        };

        issue.riskScore = calculateIndividualRiskScore(issue);
        return issue;
      });

    // Apply filters if provided
    let filtered = issues;

    if (filters?.category && filters.category !== 'All') {
      const q = filters.category.toLowerCase();
      filtered = filtered.filter(i => i.category.toLowerCase().includes(q));
    }

    if (filters?.severity && filters.severity !== 'All') {
      filtered = filtered.filter(i => i.severity === filters.severity);
    }

    if (filters?.status && filters.status !== 'All') {
      if (filters.status === 'Active') {
        filtered = filtered.filter(i => i.status !== 'Resolved' && i.status !== 'Rejected');
      } else if (filters.status === 'Resolved') {
        filtered = filtered.filter(i => i.status === 'Resolved');
      } else {
        filtered = filtered.filter(i => i.status === filters.status);
      }
    }

    if (filters?.maxDistanceKm && userLocation) {
      const maxMeters = filters.maxDistanceKm * 1000;
      filtered = filtered.filter(i => (i.distanceMeters ?? Infinity) <= maxMeters);
    }

    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        i =>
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
    // In local demo mode, update the confirmation in storage
    const all = reportService.getAllReports();
    const item = all.find(r => r.id === issueId);
    if (!item) return false;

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
      return true;
    } catch {
      return false;
    }
  },
};
