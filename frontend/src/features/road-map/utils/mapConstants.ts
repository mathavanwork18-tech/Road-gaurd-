/**
 * Map Configuration & Visual Constants
 * Defines verified tile layers, Google Maps integration, brand palette,
 * zoom thresholds, and touch geometry.
 */

import { GeoCoordinate } from '../types/roadMap.types';

export const DEFAULT_MAP_CENTER: GeoCoordinate = {
  lat: 13.0827,
  lng: 80.2707, // Chennai hub default
};

export const DEFAULT_MAP_ZOOM = 14;
export const LOCATE_ME_ZOOM = 16;
export const MIN_MAP_ZOOM = 5;
export const MAX_MAP_ZOOM = 20;

export type MapTileStyle = 'google_traffic' | 'google_roadmap' | 'google_satellite' | 'carto';

export function getGoogleMapsApiKey(): string {
  const metaEnv = typeof import.meta !== 'undefined' ? (import.meta as any).env : null;
  return metaEnv?.VITE_GOOGLE_MAPS_API_KEY || '';
}

// Google Maps Tile Service URLs (Subdomains: mt0, mt1, mt2, mt3)
export const GOOGLE_MAPS_TILE_CONFIG = {
  roadmapUrl: (key: string) =>
    `https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}${key ? `&key=${key}` : ''}`,
  trafficUrl: (key: string) =>
    `https://mt1.google.com/vt/lyrs=m,traffic&x={x}&y={y}&z={z}${key ? `&key=${key}` : ''}`,
  satelliteUrl: (key: string) =>
    `https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}${key ? `&key=${key}` : ''}`,
  attribution:
    'Map data &copy; <a href="https://maps.google.com" target="_blank" rel="noopener">Google</a>',
  subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
  maxZoom: 20,
};

// Verified Retina CartoDB Voyager Tile configuration
export const TILE_CONFIG = {
  retinaUrl: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
  standardUrl: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
  fallbackUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>',
  subdomains: 'abcd',
  maxZoom: 19,
};

export const ROADGUARD_THEME = {
  navy: '#102A46',
  orange: '#F58220',
  emerald: '#059669',
  red: '#DC2626',
  amber: '#D97706',
  slate: '#64748B',
  blueLocation: '#2563EB',
};

export const SEVERITY_COLOR_MAP = {
  Low: '#10B981', // Emerald
  Medium: '#F58220', // RoadGuard Orange
  High: '#EA580C', // Amber-Orange
  Critical: '#DC2626', // Crimson Red
};

export const STATUS_BADGE_MAP = {
  Pending: { bg: 'bg-amber-100 text-amber-800 border-amber-300', label: 'Pending' },
  'Under Review': { bg: 'bg-blue-100 text-blue-800 border-blue-300', label: 'Under Review' },
  Verified: { bg: 'bg-emerald-100 text-emerald-800 border-emerald-300', label: 'Verified' },
  Rejected: { bg: 'bg-slate-100 text-slate-700 border-slate-300', label: 'Rejected' },
  Resolved: { bg: 'bg-slate-200 text-slate-800 border-slate-300', label: 'Resolved' },
};
