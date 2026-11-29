/**
 * Distance Calculation Utility
 * Implements Haversine spherical distance formulas for geo-proximity and formatters.
 */

import { GeoCoordinate } from '../types/roadMap.types';
import { isValidCoordinate } from './coordinateValidation';

const EARTH_RADIUS_METERS = 6371000;

export function calculateHaversineDistance(
  coord1: GeoCoordinate,
  coord2: GeoCoordinate
): number {
  if (!isValidCoordinate(coord1) || !isValidCoordinate(coord2)) return Infinity;

  const lat1Rad = (coord1.lat * Math.PI) / 180;
  const lat2Rad = (coord2.lat * Math.PI) / 180;
  const deltaLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const deltaLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

export function formatDistance(distanceMeters?: number | null): string {
  if (distanceMeters === undefined || distanceMeters === null || !isFinite(distanceMeters)) {
    return 'Distance unknown';
  }
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m away`;
  }
  const km = distanceMeters / 1000;
  return `${km.toFixed(1)} km away`;
}
