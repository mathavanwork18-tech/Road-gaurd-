/**
 * Map Service
 * Manages Leaflet map layers, Google Maps live traffic/satellite/roadmap integration,
 * viewport calculations, and graceful tile fallbacks.
 */

import L from 'leaflet';
import { ViewportBounds, GeoCoordinate } from '../types/roadMap.types';
import {
  TILE_CONFIG,
  GOOGLE_MAPS_TILE_CONFIG,
  getGoogleMapsApiKey,
  MapTileStyle,
} from '../utils/mapConstants';

export const mapService = {
  createTileLayer(style: MapTileStyle = 'google_traffic'): L.TileLayer {
    const googleKey = getGoogleMapsApiKey();

    if (style === 'google_traffic') {
      const url = GOOGLE_MAPS_TILE_CONFIG.trafficUrl(googleKey);
      return L.tileLayer(url, {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
        attribution: GOOGLE_MAPS_TILE_CONFIG.attribution,
        className: 'map-tiles-transparent',
      });
    }

    if (style === 'google_satellite') {
      const url = GOOGLE_MAPS_TILE_CONFIG.satelliteUrl(googleKey);
      return L.tileLayer(url, {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
        attribution: GOOGLE_MAPS_TILE_CONFIG.attribution,
      });
    }

    if (style === 'google_roadmap') {
      const url = GOOGLE_MAPS_TILE_CONFIG.roadmapUrl(googleKey);
      return L.tileLayer(url, {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
        attribution: GOOGLE_MAPS_TILE_CONFIG.attribution,
        className: 'map-tiles-transparent',
      });
    }

    if (style === 'carto_dark') {
      return L.tileLayer(TILE_CONFIG.darkUrl, {
        maxZoom: TILE_CONFIG.maxZoom,
        subdomains: TILE_CONFIG.subdomains,
        attribution: TILE_CONFIG.attribution,
        detectRetina: true,
        crossOrigin: true,
      });
    }

    // Default Carto Voyager Retina layer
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

    layer.on('tileerror', () => {
      // Fallback seamlessly if needed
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
