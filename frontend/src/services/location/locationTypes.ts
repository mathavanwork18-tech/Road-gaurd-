export interface LocationCoordinates {
  lat: number;
  lng: number;
}

export interface GeolocationState {
  coords: LocationCoordinates | null;
  accuracy: number | null;
  address: string;
  source: 'gps' | 'manual' | 'search';
  isLoading: boolean;
  error: string | null;
  timestamp: number | null;
}

export interface GeocodingSearchResult {
  place_id: number | string;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
}
