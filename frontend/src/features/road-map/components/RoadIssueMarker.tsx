/**
 * Road Issue Marker Helpers
 * Creates custom Leaflet HTML div icons for reported road problems & clusters,
 * visually distinguishing categories, severity, verified status, and resolved states.
 */

import L from 'leaflet';
import { RoadIssue, RoadIssueCluster } from '../types/roadMap.types';
import { SEVERITY_COLOR_MAP } from '../utils/mapConstants';

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getCategoryIconSvg(category: string): string {
  const cat = category.toLowerCase();
  if (cat.includes('pothole') || cat.includes('crater')) {
    // Pothole / crater icon
    return '<path d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9zm0 14a5 5 0 1 1 5-5 5 5 0 0 1-5 5z" fill="currentColor"/><circle cx="12" cy="12" r="2.5" fill="#fff"/>';
  }
  if (cat.includes('water') || cat.includes('flood')) {
    // Water droplet icon
    return '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor"/>';
  }
  if (cat.includes('light') || cat.includes('lamp')) {
    // Streetlight / bulb icon
    return '<path d="M9 18h6" stroke="currentColor" stroke-width="2"/><path d="M10 22h4" stroke="currentColor" stroke-width="2"/><path d="M12 2a7 7 0 0 0-7 7c0 2.5 1.5 4.5 3 6h8c1.5-1.5 3-3.5 3-6a7 7 0 0 0-7-7z" fill="currentColor"/>';
  }
  if (cat.includes('construct') || cat.includes('work')) {
    // Construction cone / barrier
    return '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" fill="currentColor"/><line x1="12" y1="9" x2="12" y2="13" stroke="#fff" stroke-width="2"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="#fff" stroke-width="2"/>';
  }
  if (cat.includes('tree') || cat.includes('branch') || cat.includes('fall')) {
    // Fallen tree / foliage
    return '<path d="M12 2L5 12h4v8h6v-8h4z" fill="currentColor"/>';
  }
  if (cat.includes('manhole')) {
    // Open manhole
    return '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" fill="none"/><line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" stroke-width="2"/><line x1="12" y1="4" x2="12" y2="20" stroke="currentColor" stroke-width="2"/>';
  }
  if (cat.includes('signal') || cat.includes('traffic') || cat.includes('wrong-side')) {
    // Traffic hazard
    return '<rect x="6" y="2" width="12" height="20" rx="3" fill="currentColor"/><circle cx="12" cy="7" r="2" fill="#fff"/><circle cx="12" cy="12" r="2" fill="#fff"/><circle cx="12" cy="17" r="2" fill="#fff"/>';
  }
  // Generic road hazard shield
  return '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="currentColor"/><line x1="12" y1="8" x2="12" y2="12" stroke="#fff" stroke-width="2"/><circle cx="12" cy="16" r="1" fill="#fff"/>';
}

export function createRoadIssueDivIcon(issue: RoadIssue, isSelected: boolean = false): L.DivIcon {
  const isResolved = issue.status === 'Resolved';
  const isVerified = issue.status === 'Verified';
  const isCritical = issue.severity === 'Critical' && !isResolved;
  const color = isResolved ? '#64748B' : SEVERITY_COLOR_MAP[issue.severity] || '#F58220';

  const width = isSelected ? 38 : 32;
  const height = isSelected ? 46 : 40;
  const iconSvg = getCategoryIconSvg(issue.category);

  // Subtle pulsing ping effect for critical hazards
  const pulseRing = isCritical
    ? `<span class="absolute -top-1 -left-1 -right-1 -bottom-1 rounded-full animate-ping opacity-60 pointer-events-none" style="background-color: ${color}"></span>`
    : '';

  // Verified checkmark badge
  const verifiedBadge = isVerified
    ? `<span class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 border border-white flex items-center justify-center text-white shadow-sm" title="Verified by Road Authorities">
         <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
           <polyline points="20 6 9 17 4 12"></polyline>
         </svg>
       </span>`
    : '';

  const selectedRing = isSelected ? 'ring-4 ring-[#102A46]/35 scale-110' : 'hover:scale-105';

  const html = `
    <div class="relative flex flex-col items-center justify-center transition-transform duration-200 cursor-pointer ${selectedRing}">
      ${pulseRing}
      <!-- Teardrop Pin Container -->
      <div style="background-color: ${color};" class="relative w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="none" class="text-white">
          ${iconSvg}
        </svg>
        ${verifiedBadge}
      </div>
      <!-- Pin Pointer Arrow -->
      <div style="border-top-color: ${color};" class="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] -mt-[1px]"></div>
    </div>
  `;

  return L.divIcon({
    className: 'roadguard-pin-marker',
    html,
    iconSize: [width, height],
    iconAnchor: [width / 2, height - 2],
    popupAnchor: [0, -height],
  });
}

export function createClusterDivIcon(cluster: RoadIssueCluster): L.DivIcon {
  const maxColor = SEVERITY_COLOR_MAP[cluster.maxSeverity] || '#F58220';
  const isCritical = cluster.maxSeverity === 'Critical';
  const size = Math.min(52, 36 + Math.floor(cluster.count * 1.5));

  const pulseRing = isCritical
    ? `<span class="absolute -top-1 -left-1 -right-1 -bottom-1 rounded-full animate-ping opacity-50" style="background-color: ${maxColor}"></span>`
    : '';

  const html = `
    <div class="relative flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-110">
      ${pulseRing}
      <div style="background-color: #102A46; border-color: ${maxColor};" class="rounded-full flex items-center justify-center text-white font-bold text-xs shadow-xl border-2">
        <div class="px-2 py-1 flex items-center gap-1">
          <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${maxColor}"></span>
          <span>${cluster.count}</span>
        </div>
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'roadguard-cluster-marker',
    html,
    iconSize: [size, 32],
    iconAnchor: [size / 2, 16],
  });
}

export function bindSanitizedPopup(marker: L.Marker, issue: RoadIssue) {
  const safeCat = escapeHtml(issue.category);
  const safeLoc = escapeHtml(issue.locationName);
  const safeStatus = escapeHtml(issue.status);
  const safeSev = escapeHtml(issue.severity);

  marker.bindPopup(`
    <div style="font-family: inherit; font-size: 12px; line-height: 1.4; max-width: 240px; padding: 2px;">
      <div style="font-weight: 700; color: #102A46; margin-bottom: 2px;">${safeCat}</div>
      <div style="color: #64748B; font-size: 11px; margin-bottom: 6px;">${safeLoc}</div>
      <div style="display: flex; gap: 4px; align-items: center;">
        <span style="font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: #E2E8F0; color: #1E293B;">
          ${safeStatus}
        </span>
        <span style="font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 4px; background: #FEF3C7; color: #92400E;">
          ${safeSev}
        </span>
      </div>
    </div>
  `);
}
