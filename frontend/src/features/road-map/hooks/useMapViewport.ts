/**
 * useMapViewport Hook
 * Tracks map bounds, center, and zoom level with debounced updates
 * to avoid excessive queries during continuous panning or gestures.
 */

import { useState, useCallback, useRef } from 'react';
import { GeoCoordinate, ViewportBounds } from '../types/roadMap.types';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../utils/mapConstants';

export function useMapViewport(
  initialCenter: GeoCoordinate = DEFAULT_MAP_CENTER,
  initialZoom: number = DEFAULT_MAP_ZOOM
) {
  const [center, setCenter] = useState<GeoCoordinate>(initialCenter);
  const [zoom, setZoom] = useState<number>(initialZoom);
  const [bounds, setBounds] = useState<ViewportBounds | null>(null);

  const debounceTimerRef = useRef<any>(null);

  const updateViewport = useCallback((newCenter: GeoCoordinate, newZoom: number, newBounds: ViewportBounds) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setCenter(newCenter);
      setZoom(newZoom);
      setBounds(newBounds);
    }, 250); // 250ms debounce
  }, []);

  return {
    center,
    zoom,
    bounds,
    setCenter,
    setZoom,
    updateViewport,
  };
}
