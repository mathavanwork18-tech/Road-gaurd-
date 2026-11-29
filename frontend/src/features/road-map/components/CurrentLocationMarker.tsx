/**
 * Current Location Marker Helpers
 * Creates custom Leaflet HTML div icon for the user's live position (pulsing blue dot)
 * and an accuracy circle representing GPS radius.
 */

import L from 'leaflet';
import { GeoCoordinate } from '../types/roadMap.types';

export function createUserLocationDivIcon(): L.DivIcon {
  return L.divIcon({
    className: 'user-location-marker-container',
    html: `
      <div class="relative flex items-center justify-center w-8 h-8">
        <span class="absolute w-8 h-8 rounded-full bg-blue-500/25 animate-ping"></span>
        <span class="relative w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md"></span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

export function renderUserLocationLayer(
  map: L.Map,
  coords: GeoCoordinate,
  accuracyMeters?: number | null
): L.LayerGroup {
  const group = L.layerGroup();

  // Add accuracy circle if accuracy is reasonable (< 1500m)
  if (accuracyMeters && accuracyMeters > 5 && accuracyMeters < 1500) {
    const accuracyCircle = L.circle([coords.lat, coords.lng], {
      radius: accuracyMeters,
      color: '#3B82F6',
      weight: 1,
      fillColor: '#60A5FA',
      fillOpacity: 0.12,
      interactive: false,
    });
    group.addLayer(accuracyCircle);
  }

  // Add pulsing blue dot marker
  const marker = L.marker([coords.lat, coords.lng], {
    icon: createUserLocationDivIcon(),
    zIndexOffset: 1000,
    title: 'Your Current Location',
  });

  group.addLayer(marker);
  return group;
}
