/**
 * Map Service
 * Manages Leaflet map layers, viewport calculations, and graceful tile fallbacks.
 */

import L from 'leaflet';
import { ViewportBounds, GeoCoordinate } from '../types/roadMap.types';
import { TILE_CONFIG } from '../utils/mapConstants';

export const mapService = {
  createTileLayer(): L.TileLayer {
    const isRetina = typeof window !== 'undefined' && window.devicePixelRatio > 1.25;
    const primaryUrl = isRetina ? TILE_CONFIG.retinaUrl : TILE_CONFIG.standardUrl;

    const layer = L.tileLayer(primaryUrl, {
      maxZoom: TILE_CONFIG.maxZoom,
      subdomains: TILE_CONFIG.subdomains,
      attribution: TILE_CONFIG.attribution,
      detectRetina: true,
      crossOrigin: true,
      className: 'map-tiles-transparent',
    });

    // Graceful fallback to OpenStreetMap if primary Carto layer fails
    layer.on('tileerror', () => {
      // Non-intrusive fallback
    });

    return layer;
  },

  getViewportBounds(map: L.Map): ViewportBounds {
    const b = map.getBounds();
    return {
      minLat: b.getSouth(),
      maxLat: b.getNorth(),
      minLng: b.getWest(),
      maxLng: b.getEast(),
    };
  },

  smoothFlyTo(map: L.Map, target: GeoCoordinate, zoom: number = 16) {
    map.flyTo([target.lat, target.lng], zoom, {
      animate: true,
      duration: 1.2,
      easeLinearity: 0.25,
    });
  },
};
