import { useState, useCallback } from 'react';
import { locationService } from '../services/location/locationService';
import { geocodingService } from '../services/location/reverseGeocoding';
import { GeolocationState, LocationCoordinates } from '../services/location/locationTypes';

export const useCurrentLocation = (initialAddress = '', initialCoords?: LocationCoordinates) => {
  const [state, setState] = useState<GeolocationState>({
    coords: initialCoords || null,
    accuracy: null,
    address: initialAddress,
    source: initialCoords ? 'manual' : 'gps',
    isLoading: false,
    error: null,
    timestamp: null,
  });

  const detectLocation = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    const result = await locationService.acquireGpsLocation();
    setState(result);
    return result;
  }, []);

  const setManualLocation = useCallback(
    async (coords: LocationCoordinates, customAddress?: string) => {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        coords,
        source: 'manual',
        accuracy: null,
        error: null,
      }));

      const address = customAddress || (await geocodingService.reverseGeocode(coords));
      setState((prev) => ({
        ...prev,
        isLoading: false,
        coords,
        address,
        source: 'manual',
        timestamp: Date.now(),
      }));
    },
    []
  );

  const setAddressOnly = useCallback((address: string) => {
    setState((prev) => ({ ...prev, address }));
  }, []);

  return {
    ...state,
    detectLocation,
    setManualLocation,
    setAddressOnly,
    isSupported: locationService.isSupported(),
  };
};
