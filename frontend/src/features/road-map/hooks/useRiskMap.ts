/**
 * useRiskMap Hook
 * Orchestrates current user location, viewport panning, filtered road issues,
 * and localized area risk aggregation.
 */

import { useMemo } from 'react';
import { useCurrentLocation } from './useCurrentLocation';
import { useMapViewport } from './useMapViewport';
import { useRoadIssues } from './useRoadIssues';
import { aggregateAreaRisk } from '../algorithms/riskAggregation';
import { DEFAULT_MAP_CENTER } from '../utils/mapConstants';

export function useRiskMap() {
  const location = useCurrentLocation(DEFAULT_MAP_CENTER);
  const viewport = useMapViewport(DEFAULT_MAP_CENTER);
  const roadIssues = useRoadIssues(location.coords, viewport.bounds);

  // Calculate live area risk assessment around active center
  const areaRisk = useMemo(() => {
    return aggregateAreaRisk(viewport.center, roadIssues.issues, 1500);
  }, [viewport.center, roadIssues.issues]);

  return {
    location,
    viewport,
    roadIssues,
    areaRisk,
  };
}
