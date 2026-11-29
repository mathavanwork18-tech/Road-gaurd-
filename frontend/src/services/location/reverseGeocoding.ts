import { LocationCoordinates, GeocodingSearchResult } from './locationTypes';

function getGoogleKey(): string {
  const metaEnv = typeof import.meta !== 'undefined' ? (import.meta as any).env : null;
  return metaEnv?.VITE_GOOGLE_MAPS_API_KEY || '';
}

class GeocodingService {
  private cache: Map<string, string> = new Map();

  /**
   * Reverse geocodes coordinates (lat, lng) to a readable address.
   * Prioritizes Google Maps Geocoding API if key is present, falls back to Nominatim.
   */
  public async reverseGeocode(coords: LocationCoordinates): Promise<string> {
    const key = `${coords.lat.toFixed(4)},${coords.lng.toFixed(4)}`;
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    const googleKey = getGoogleKey();
    if (googleKey) {
      try {
        const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${coords.lat},${coords.lng}&key=${googleKey}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (data && data.results && data.results.length > 0) {
            const formatted = data.results[0].formatted_address;
            this.cache.set(key, formatted);
            return formatted;
          }
        }
      } catch (err) {
        // Fallback to Nominatim
      }
    }

    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}&zoom=18&addressdetails=1`;
      const res = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'RoadGuard-India-SafetyPlatform/1.0',
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.display_name) {
          const addr = data.address || {};
          const parts = [
            addr.road || addr.pedestrian || addr.suburb,
            addr.neighbourhood || addr.city_district || addr.suburb,
            addr.city || addr.town || addr.village,
            addr.state,
          ].filter(Boolean);

          const formatted = parts.length > 0 ? parts.join(', ') : data.display_name;
          this.cache.set(key, formatted);
          return formatted;
        }
      }
    } catch (err) {
      console.warn('Reverse geocoding fetch failed, falling back to coordinates notation:', err);
    }

    const fallback = `Lat: ${coords.lat.toFixed(5)}°, Lng: ${coords.lng.toFixed(5)}°`;
    return fallback;
  }

  /**
   * Searches places/streets via Google Geocoding or OpenStreetMap Nominatim
   */
  public async searchPlace(query: string): Promise<GeocodingSearchResult[]> {
    if (!query || query.trim().length < 3) return [];

    const googleKey = getGoogleKey();
    if (googleKey) {
      try {
        const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
          query
        )}&components=country:IN&key=${googleKey}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (data && data.results && data.results.length > 0) {
            return data.results.slice(0, 5).map((r: any) => ({
              place_id: r.place_id,
              licence: 'Google Maps Geocoding',
              osm_type: 'google',
              osm_id: 0,
              boundingbox: [],
              lat: String(r.geometry.location.lat),
              lon: String(r.geometry.location.lng),
              display_name: r.formatted_address,
              class: 'place',
              type: r.types?.[0] || 'geocode',
              importance: 1,
            }));
          }
        }
      } catch (err) {
        // Fallback to Nominatim
      }
    }

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query
      )}&countrycodes=in&limit=5&addressdetails=1`;
      const res = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'RoadGuard-India-SafetyPlatform/1.0',
        },
      });

      if (res.ok) {
        const data: GeocodingSearchResult[] = await res.json();
        return data;
      }
    } catch (err) {
      console.warn('Geocoding search query failed:', err);
    }

    return [];
  }
}

export const geocodingService = new GeocodingService();
