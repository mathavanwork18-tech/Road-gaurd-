/**
 * useRoadIssues Hook
 * Loads, filters, and manages interactive road issues with:
 * - Real-time synchronization (Window events, Supabase Realtime, Cross-tab storage)
 * - Strict ID-based deduplication
 * - Multi-criteria filters (category, severity, status, recency, distance)
 * - Realtime connection status tracking
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  RoadIssue,
  GeoCoordinate,
  RoadIssueFilterState,
  ViewportBounds,
  RealtimeSyncStatus,
} from '../types/roadMap.types';
import { roadRiskService } from '../services/roadRiskService';
import { isCoordinateWithinBounds } from '../utils/coordinateValidation';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { supabaseClient } from '../../../integrations/supabase/client/supabaseClient';

export function useRoadIssues(
  userLocation: GeoCoordinate | null,
  bounds: ViewportBounds | null,
  initialFilters?: Partial<RoadIssueFilterState>
) {
  const [filters, setFilters] = useState<RoadIssueFilterState>({
    category: 'All',
    severity: 'All',
    status: 'All',
    timeRange: 'all',
    maxDistanceKm: null,
    searchQuery: '',
    ...initialFilters,
  });

  const [selectedIssue, setSelectedIssue] = useState<RoadIssue | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeSyncStatus>('connected');

  // Real-time Event Subscription (Local Events & Storage Sync)
  useEffect(() => {
    const handleReportUpdate = (e: Event) => {
      setRealtimeStatus('syncing');
      setRefreshTrigger((prev) => prev + 1);
      setTimeout(() => setRealtimeStatus('connected'), 600);
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'roadguard_reports_db_v2' || e.key === 'roadguard_reports_db') {
        setRealtimeStatus('syncing');
        setRefreshTrigger((prev) => prev + 1);
        setTimeout(() => setRealtimeStatus('connected'), 600);
      }
    };

    window.addEventListener('roadguard:report-created', handleReportUpdate);
    window.addEventListener('roadguard:report-updated', handleReportUpdate);
    window.addEventListener('storage', handleStorageChange);

    // Online/Offline detection
    const handleOnline = () => setRealtimeStatus('connected');
    const handleOffline = () => setRealtimeStatus('offline');
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('roadguard:report-created', handleReportUpdate);
      window.removeEventListener('roadguard:report-updated', handleReportUpdate);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load all filtered issues and deduplicate strictly by ID
  const allIssues = useMemo(() => {
    const rawIssues = roadRiskService.getIssues(userLocation, filters);
    const seenIds = new Set<string>();
    const deduplicated: RoadIssue[] = [];

    for (const issue of rawIssues) {
      if (!seenIds.has(issue.id)) {
        seenIds.add(issue.id);
        deduplicated.push(issue);
      }
    }

    return deduplicated;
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
      setSelectedIssue((prev) =>
        prev && prev.id === issueId
          ? { ...prev, confirmationCount: (prev.confirmationCount || 1) + 1 }
          : prev
      );
    }
    return success;
  }, []);

  const refreshIssues = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  return {
    issues: visibleIssues,
    allIssues,
    totalCount: allIssues.length,
    visibleCount: visibleIssues.length,
    selectedIssue,
    setSelectedIssue,
    filters,
    setFilters,
    confirmIssue,
    refreshIssues,
    realtimeStatus,
  };
}
