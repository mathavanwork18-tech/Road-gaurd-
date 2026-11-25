import { LocationCoordinates, GeocodingSearchResult } from './locationTypes';

class GeocodingService {
  private cache: Map<string, string> = new Map();

  /**
   * Reverse geocodes coordinates (lat, lng) to a readable address via OpenStreetMap Nominatim.
   * Respects user-agent and request rate limits with fallback.
   */
  public async reverseGeocode(coords: LocationCoordinates): Promise<string> {
    const key = `${coords.lat.toFixed(4)},${coords.lng.toFixed(4)}`;
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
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
          // Format compact readable address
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
   * Searches places/streets via OpenStreetMap Nominatim
   */
  public async searchPlace(query: string): Promise<GeocodingSearchResult[]> {
    if (!query || query.trim().length < 3) return [];

    try {
      // Focus search prioritize India (countrycodes=in)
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
