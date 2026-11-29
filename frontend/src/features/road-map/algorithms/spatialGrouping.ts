/**
 * Spatial Grouping Algorithm
 * Groups nearby road problems into spatial clusters using distance thresholds
 * to avoid visual clutter and compute meaningful localized area risk assessments.
 */

import { RoadIssue, GeoCoordinate } from '../types/roadMap.types';
import { calculateHaversineDistance } from '../utils/distanceCalculation';

export interface SpatialCluster {
  id: string;
  center: GeoCoordinate;
  issues: RoadIssue[];
  radiusMeters: number;
}

export function groupIssuesByProximity(
  issues: RoadIssue[],
  thresholdMeters: number = 300
): SpatialCluster[] {
  const clusters: SpatialCluster[] = [];
  const assigned = new Set<string>();

  for (const issue of issues) {
    if (assigned.has(issue.id)) continue;

    const clusterIssues: RoadIssue[] = [issue];
    assigned.add(issue.id);

    let sumLat = issue.coordinates.lat;
    let sumLng = issue.coordinates.lng;

    for (const other of issues) {
      if (assigned.has(other.id)) continue;

      const dist = calculateHaversineDistance(issue.coordinates, other.coordinates);
      if (dist <= thresholdMeters) {
        clusterIssues.push(other);
        assigned.add(other.id);
        sumLat += other.coordinates.lat;
        sumLng += other.coordinates.lng;
      }
    }

    const count = clusterIssues.length;
    clusters.push({
      id: `cluster-${issue.id}`,
      center: { lat: sumLat / count, lng: sumLng / count },
      issues: clusterIssues,
      radiusMeters: thresholdMeters,
    });
  }

  return clusters;
}
