/**
 * Duplicate Report Detection Algorithm
 * Analyzes proximity, category similarity, and report recency to identify
 * potential duplicate submissions and suggest confirmations instead of duplicating.
 */

import { RoadIssue, DuplicateCandidate, GeoCoordinate } from '../types/roadMap.types';
import { calculateHaversineDistance } from '../utils/distanceCalculation';

const DUPLICATE_MAX_DISTANCE_METERS = 80; // 80m proximity
const DUPLICATE_MAX_HOURS = 72; // within 3 days

export function findDuplicateCandidates(
  target: {
    category: string;
    coordinates: GeoCoordinate;
  },
  existingIssues: RoadIssue[]
): DuplicateCandidate[] {
  const candidates: DuplicateCandidate[] = [];

  for (const existing of existingIssues) {
    if (existing.status === 'Resolved' || existing.status === 'Rejected') {
      continue;
    }

    const dist = calculateHaversineDistance(target.coordinates, existing.coordinates);
    if (dist > DUPLICATE_MAX_DISTANCE_METERS) {
      continue;
    }

    const timeDiffMs = Math.abs(Date.now() - new Date(existing.reportedAt).getTime());
    const timeDiffHours = timeDiffMs / (1000 * 60 * 60);

    // Calculate match confidence (0.0 to 1.0)
    const categoryExact = existing.category.toLowerCase() === target.category.toLowerCase();
    const distanceScore = Math.max(0, 1.0 - dist / DUPLICATE_MAX_DISTANCE_METERS);
    const recencyScore = timeDiffHours <= DUPLICATE_MAX_HOURS ? 1.0 : 0.5;

    let confidence = distanceScore * 0.5 + recencyScore * 0.2 + (categoryExact ? 0.3 : 0.0);
    confidence = Math.min(1.0, Math.round(confidence * 100) / 100);

    if (confidence >= 0.6) {
      candidates.push({
        existingIssue: existing,
        distanceMeters: Math.round(dist),
        timeDiffHours: Math.round(timeDiffHours),
        matchConfidence: confidence,
      });
    }
  }

  return candidates.sort((a, b) => b.matchConfidence - a.matchConfidence);
}
