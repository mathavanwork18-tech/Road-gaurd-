/**
 * Road Issue Marker Helpers
 * Creates custom Leaflet HTML div icons for reported road problems,
 * visually distinguishing categories, severity, and verified/resolved status.
 */

import L from 'leaflet';
import { RoadIssue } from '../types/roadMap.types';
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

export function createRoadIssueDivIcon(issue: RoadIssue, isSelected: boolean = false): L.DivIcon {
  const color = SEVERITY_COLOR_MAP[issue.severity] || '#F58220';
  const isResolved = issue.status === 'Resolved';
  const size = isSelected ? 36 : 28;
  const ring = isSelected ? `ring-4 ring-[#102A46]/30 scale-110` : '';

  return L.divIcon({
    className: 'road-issue-marker-pin',
    html: `
      <div class="relative flex items-center justify-center transition-transform ${ring}">
        <div style="background-color: ${isResolved ? '#64748B' : color};" class="w-7 h-7 rounded-full flex items-center justify-center text-white shadow-md border-2 border-white">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            ${
              issue.category.toLowerCase().includes('pothole') || issue.category.toLowerCase().includes('road')
                ? '<circle cx="12" cy="12" r="8"></circle><line x1="8" y1="12" x2="16" y2="12"></line>'
                : issue.category.toLowerCase().includes('water')
                ? '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>'
                : issue.category.toLowerCase().includes('light')
                ? '<path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-7 7c0 2.5 1.5 4.5 3 6h8c1.5-1.5 3-3.5 3-6a7 7 0 0 0-7-7z"></path>'
                : '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>'
            }
          </svg>
        </div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export function bindSanitizedPopup(marker: L.Marker, issue: RoadIssue) {
  const safeCat = escapeHtml(issue.category);
  const safeLoc = escapeHtml(issue.locationName);
  const safeStatus = escapeHtml(issue.status);
  const safeSev = escapeHtml(issue.severity);

  marker.bindPopup(`
    <div style="font-family: inherit; font-size: 12px; line-height: 1.4; max-width: 220px; padding: 2px;">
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
