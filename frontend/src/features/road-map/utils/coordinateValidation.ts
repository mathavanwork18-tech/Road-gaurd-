/**
 * Coordinate Validation Utility
 * Strictly enforces WGS-84 coordinate bounds and rejects malformed values.
 */

import { GeoCoordinate, ViewportBounds } from '../types/roadMap.types';

export function isValidCoordinate(coord?: GeoCoordinate | null): coord is GeoCoordinate {
  if (!coord) return false;
  const { lat, lng } = coord;
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (isNaN(lat) || isNaN(lng) || !isFinite(lat) || !isFinite(lng)) return false;
  return lat >= -90.0 && lat <= 90.0 && lng >= -180.0 && lng <= 180.0;
}

export function isCoordinateWithinBounds(
  coord: GeoCoordinate,
  bounds: ViewportBounds
): boolean {
  if (!isValidCoordinate(coord)) return false;
  return (
    coord.lat >= bounds.minLat &&
    coord.lat <= bounds.maxLat &&
    coord.lng >= bounds.minLng &&
    coord.lng <= bounds.maxLng
  );
}

export function clampCoordinate(lat: number, lng: number): GeoCoordinate {
  const clampedLat = Math.max(-90.0, Math.min(90.0, lat));
  const clampedLng = Math.max(-180.0, Math.min(180.0, lng));
  return { lat: clampedLat, lng: clampedLng };
}
