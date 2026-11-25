import { ReportItem } from '../../types';
import { reportService } from '../reportService';

export interface DuplicateCheckResult {
  isPotentialDuplicate: boolean;
  confidence: 'High' | 'Medium' | 'Low';
  matchingReports: {
    report: ReportItem;
    distanceMeters: number;
    reason: string;
  }[];
}

/**
 * Calculates Haversine distance in meters between two coordinates
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

// Category-specific duplicate thresholds (meters)
const DUPLICATE_THRESHOLDS: Record<string, number> = {
  Potholes: 75, // Same pothole usually within 75m
  'Open manholes': 60,
  'Broken streetlights': 100,
  Waterlogging: 250, // Waterlogging covers larger surface areas
  'Damaged traffic signals': 80,
  'Road obstructions': 120,
  default: 100,
};

export const duplicateDetectionService = {
  checkDuplicates(
    category: string,
    coords?: { lat: number; lng: number },
    locationName?: string
  ): DuplicateCheckResult {
    if (!coords || !coords.lat || !coords.lng) {
      return { isPotentialDuplicate: false, confidence: 'Low', matchingReports: [] };
    }

    const allReports = reportService.getAllReports();
    const threshold = DUPLICATE_THRESHOLDS[category] || DUPLICATE_THRESHOLDS.default;

    const matches: { report: ReportItem; distanceMeters: number; reason: string }[] = [];

    allReports.forEach((rep) => {
      // Compare active or under review reports of the same category
      if (rep.category.toLowerCase() === category.toLowerCase() && rep.coordinates) {
        const dist = calculateDistanceMeters(
          coords.lat,
          coords.lng,
          rep.coordinates.lat,
          rep.coordinates.lng
        );

        if (dist <= threshold) {
          let reason = `Existing ${rep.category} report #${rep.id} active within ${dist}m (${rep.status})`;
          matches.push({
            report: rep,
            distanceMeters: dist,
            reason,
          });
        }
      }
    });

    // Sort by nearest distance
    matches.sort((a, b) => a.distanceMeters - b.distanceMeters);

    return {
      isPotentialDuplicate: matches.length > 0,
      confidence: matches.length > 0 && matches[0].distanceMeters < 30 ? 'High' : 'Medium',
      matchingReports: matches,
    };
  },
};
