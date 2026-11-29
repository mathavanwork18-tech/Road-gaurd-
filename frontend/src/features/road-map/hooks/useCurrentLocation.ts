/**
 * useCurrentLocation Hook
 * Provides reactive access to device location, tracking states, accuracy circle,
 * and a smooth Swiggy-style recenter trigger.
 */

import { useState, useEffect, useCallback } from 'react';
import { UserLocationState, GeoCoordinate } from '../types/roadMap.types';
import { locationService } from '../services/locationService';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

export function useCurrentLocation(initialCenter?: GeoCoordinate) {
  const [locationState, setLocationState] = useState<UserLocationState>({
    coords: initialCenter || null,
    accuracy: null,
    heading: null,
    speed: null,
    timestamp: null,
    isLocating: false,
    permissionStatus: 'prompt',
    errorMessage: null,
  });

  // Query permission state on mount
  useEffect(() => {
    locationService.checkPermission().then((status) => {
      setLocationState((prev) => ({ ...prev, permissionStatus: status }));
    });
  }, []);

  const locateUser = useCallback(async (): Promise<GeoCoordinate | null> => {
    playHapticFeedback();
    setLocationState((prev) => ({ ...prev, isLocating: true, errorMessage: null }));

    const res = await locationService.acquireCurrentPosition();

    setLocationState((prev) => ({
      ...prev,
      coords: res.coords || prev.coords,
      accuracy: res.accuracy,
      heading: res.heading,
      speed: res.speed,
      timestamp: Date.now(),
      isLocating: false,
      permissionStatus: res.permissionState,
      errorMessage: res.errorMessage,
    }));

    return res.coords;
  }, []);

  return {
    ...locationState,
    locateUser,
  };
}
