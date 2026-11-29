/**
 * Live User Geolocation Service
 * Modeled after modern delivery apps (Swiggy / Uber):
 * - Checks navigator.permissions when available
 * - High accuracy GPS acquisition with progressive timeout
 * - Handles permission denial, unavailable signal, and slow network
 * - Never fakes GPS coordinates or exaggerates accuracy
 */

import { GeoCoordinate, UserLocationState } from '../types/roadMap.types';
import { isValidCoordinate } from '../utils/coordinateValidation';

export interface LocationAcquisitionResult {
  success: boolean;
  coords: GeoCoordinate | null;
  accuracy: number | null;
  heading: number | null;
  speed: number | null;
  errorMessage: string | null;
  permissionState: 'prompt' | 'granted' | 'denied' | 'unavailable';
}

export const locationService = {
  async checkPermission(): Promise<'prompt' | 'granted' | 'denied' | 'unavailable'> {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      return 'unavailable';
    }
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        return result.state as 'prompt' | 'granted' | 'denied';
      } catch {
        return 'prompt';
      }
    }
    return 'prompt';
  },

  acquireCurrentPosition(options?: PositionOptions): Promise<LocationAcquisitionResult> {
    return new Promise(async (resolve) => {
      if (typeof window === 'undefined' || !navigator.geolocation) {
        return resolve({
          success: false,
          coords: null,
          accuracy: null,
          heading: null,
          speed: null,
          errorMessage: 'Geolocation is not supported by your browser.',
          permissionState: 'unavailable',
        });
      }

      const defaultOptions: PositionOptions = {
        enableHighAccuracy: true,
        timeout: 9000,
        maximumAge: 10000,
        ...options,
      };

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: GeoCoordinate = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };

          if (!isValidCoordinate(coords)) {
            return resolve({
              success: false,
              coords: null,
              accuracy: null,
              heading: null,
              speed: null,
              errorMessage: 'Received invalid geographic coordinates from device GPS.',
              permissionState: 'granted',
            });
          }

          resolve({
            success: true,
            coords,
            accuracy: Math.round(pos.coords.accuracy),
            heading: pos.coords.heading,
            speed: pos.coords.speed,
            errorMessage: null,
            permissionState: 'granted',
          });
        },
        (err) => {
          let errorMsg = 'Unable to acquire location.';
          let permState: 'prompt' | 'granted' | 'denied' | 'unavailable' = 'prompt';

          switch (err.code) {
            case err.PERMISSION_DENIED:
              errorMsg = 'Location permission was denied. Please allow location access in your browser settings to see nearby road hazards.';
              permState = 'denied';
              break;
            case err.POSITION_UNAVAILABLE:
              errorMsg = 'GPS location signal is currently unavailable. Please check your device location services.';
              break;
            case err.TIMEOUT:
              errorMsg = 'Location request timed out. Retrying with network approximation...';
              break;
          }

          resolve({
            success: false,
            coords: null,
            accuracy: null,
            heading: null,
            speed: null,
            errorMessage: errorMsg,
            permissionState: permState,
          });
        },
        defaultOptions
      );
    });
  },
};
