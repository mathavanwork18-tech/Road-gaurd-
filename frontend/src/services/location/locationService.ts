import { LocationCoordinates, GeolocationState } from './locationTypes';
import { geocodingService } from './reverseGeocoding';

export class LocationService {
  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'geolocation' in navigator;
  }

  public getCurrentPosition(
    options?: PositionOptions
  ): Promise<{ coords: LocationCoordinates; accuracy: number }> {
    return new Promise((resolve, reject) => {
      if (!this.isSupported()) {
        reject(new Error('Geolocation is not supported by this browser.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            coords: {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            },
            accuracy: pos.coords.accuracy,
          });
        },
        (err) => {
          reject(err);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000,
          ...options,
        }
      );
    });
  }

  public async acquireGpsLocation(): Promise<GeolocationState> {
    try {
      const { coords, accuracy } = await this.getCurrentPosition();
      const address = await geocodingService.reverseGeocode(coords);
      return {
        coords,
        accuracy,
        address,
        source: 'gps',
        isLoading: false,
        error: null,
        timestamp: Date.now(),
      };
    } catch (err: any) {
      let errorMsg = 'Failed to retrieve GPS location.';
      if (err.code === 1) {
        errorMsg = 'Location permission denied by user.';
      } else if (err.code === 2) {
        errorMsg = 'GPS position unavailable. Please ensure location services are turned on.';
      } else if (err.code === 3) {
        errorMsg = 'Location request timed out.';
      }

      return {
        coords: null,
        accuracy: null,
        address: '',
        source: 'gps',
        isLoading: false,
        error: errorMsg,
        timestamp: Date.now(),
      };
    }
  }
}

export const locationService = new LocationService();
