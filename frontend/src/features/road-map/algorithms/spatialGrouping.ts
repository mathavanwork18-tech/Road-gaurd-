/**
 * Spatial Grouping & Clustering Algorithm
 * Groups nearby road problems into spatial clusters using distance thresholds
 * to avoid visual clutter and compute meaningful localized area risk assessments.
 */

import { RoadIssue, GeoCoordinate, RoadIssueCluster, RoadIssueSeverity } from '../types/roadMap.types';
import { calculateHaversineDistance } from '../utils/distanceCalculation';

const SEVERITY_WEIGHTS: Record<RoadIssueSeverity, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
};

export function getHighestSeverity(severities: RoadIssueSeverity[]): RoadIssueSeverity {
  let highest: RoadIssueSeverity = 'Low';
  let maxWeight = 0;
  for (const s of severities) {
    const weight = SEVERITY_WEIGHTS[s] || 1;
    if (weight > maxWeight) {
      maxWeight = weight;
      highest = s;
    }
  }
  return highest;
}

export function groupIssuesIntoClusters(
  issues: RoadIssue[],
  thresholdMeters: number = 250
): RoadIssueCluster[] {
  const clusters: RoadIssueCluster[] = [];
  const assigned = new Set<string>();

  for (const issue of issues) {
    if (assigned.has(issue.id)) continue;

    const clusterIssues: RoadIssue[] = [issue];
    assigned.add(issue.id);

    let sumLat = issue.coordinates.lat;
    let sumLng = issue.coordinates.lng;
    let minLat = issue.coordinates.lat;
    let maxLat = issue.coordinates.lat;
    let minLng = issue.coordinates.lng;
    let maxLng = issue.coordinates.lng;

    for (const other of issues) {
      if (assigned.has(other.id)) continue;

      const dist = calculateHaversineDistance(issue.coordinates, other.coordinates);
      if (dist <= thresholdMeters) {
        clusterIssues.push(other);
        assigned.add(other.id);
        sumLat += other.coordinates.lat;
        sumLng += other.coordinates.lng;
        minLat = Math.min(minLat, other.coordinates.lat);
        maxLat = Math.max(maxLat, other.coordinates.lat);
        minLng = Math.min(minLng, other.coordinates.lng);
        maxLng = Math.max(maxLng, other.coordinates.lng);
      }
    }

    const count = clusterIssues.length;
    const maxSeverity = getHighestSeverity(clusterIssues.map((i) => i.severity));

    clusters.push({
      id: `cluster-${issue.id}-${count}`,
      center: { lat: sumLat / count, lng: sumLng / count },
      issues: clusterIssues,
      count,
      maxSeverity,
      bounds: { minLat, maxLat, minLng, maxLng },
    });
  }

  return clusters;
}
