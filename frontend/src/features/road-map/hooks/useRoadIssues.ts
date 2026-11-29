/**
 * useRoadIssues Hook
 * Loads, filters, and manages interactive road issues and user confirmations.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { RoadIssue, GeoCoordinate, RoadIssueFilterState, ViewportBounds } from '../types/roadMap.types';
import { roadRiskService } from '../services/roadRiskService';
import { isCoordinateWithinBounds } from '../utils/coordinateValidation';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

export function useRoadIssues(
  userLocation: GeoCoordinate | null,
  bounds: ViewportBounds | null,
  initialFilters?: Partial<RoadIssueFilterState>
) {
  const [filters, setFilters] = useState<RoadIssueFilterState>({
    category: 'All',
    severity: 'All',
    status: 'All',
    maxDistanceKm: null,
    searchQuery: '',
    ...initialFilters,
  });

  const [selectedIssue, setSelectedIssue] = useState<RoadIssue | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Load all filtered issues
  const allIssues = useMemo(() => {
    return roadRiskService.getIssues(userLocation, filters);
  }, [userLocation, filters, refreshTrigger]);

  // Slice issues within visible viewport bounds if bounds exist
  const visibleIssues = useMemo(() => {
    if (!bounds) return allIssues.slice(0, 100);
    return allIssues.filter((i) => isCoordinateWithinBounds(i.coordinates, bounds)).slice(0, 150);
  }, [allIssues, bounds]);

  const confirmIssue = useCallback((issueId: string) => {
    playHapticFeedback();
    const success = roadRiskService.confirmIssueStillExists(issueId);
    if (success) {
      setRefreshTrigger((prev) => prev + 1);
      setSelectedIssue((prev) => (prev && prev.id === issueId ? { ...prev, confirmationCount: (prev.confirmationCount || 1) + 1 } : prev));
    }
    return success;
  }, []);

  const refreshIssues = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  return {
    issues: visibleIssues,
    totalCount: allIssues.length,
    visibleCount: visibleIssues.length,
    selectedIssue,
    setSelectedIssue,
    filters,
    setFilters,
    confirmIssue,
    refreshIssues,
  };
}
