import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapViewProps, MapCoordinate, MapMarkerItem } from './mapTypes';
import { createHazardDivIcon, createUserLocationIcon, createManualPinIcon } from './mapIcons';
import { geocodingService } from '../../services/location/reverseGeocoding';

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function isValidCoord(lat?: number, lng?: number): boolean {
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (isNaN(lat) || isNaN(lng)) return false;
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

export const MapView: React.FC<MapViewProps> = ({
  center = { lat: 13.0827, lng: 80.2707 }, // Default: Chennai/India hub
  zoom = 13,
  markers = [],
  selectedMarkerId = null,
  onMarkerClick,
  interactivePinPlacement = false,
  onPinPlaced,
  userLocation = null,
  userAccuracy = null,
  className = 'w-full h-full min-h-[300px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.LayerGroup | null>(null);
  const manualPinRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: false,
      attributionControl: true,
      inertia: true,
      inertiaDeceleration: 3200,
      easeLinearity: 0.25,
      zoomAnimation: true,
      fadeAnimation: true,
      markerZoomAnimation: true,
    });

    // Crisp high-DPI retina carto voyager tile layer with transparent blending
    const isRetina = typeof window !== 'undefined' && (window.devicePixelRatio > 1.25);
    const tileUrl = isRetina
      ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png';

    L.tileLayer(tileUrl, {
      maxZoom: 20,
      subdomains: 'abcd',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      detectRetina: true,
      crossOrigin: true,
      className: 'map-tiles-transparent',
    }).addTo(map);

    // Zoom control in top-right with sleek styling
    L.control.zoom({ position: 'topright' }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    const userGroup = L.layerGroup().addTo(map);

    markersGroupRef.current = markersGroup;
    userMarkerRef.current = userGroup;
    mapInstanceRef.current = map;

    // Handle pin placement click if enabled
    map.on('click', async (e: L.LeafletMouseEvent) => {
      if (!interactivePinPlacement) return;

      const coords: MapCoordinate = { lat: e.latlng.lat, lng: e.latlng.lng };

      if (manualPinRef.current) {
        manualPinRef.current.setLatLng([coords.lat, coords.lng]);
      } else {
        manualPinRef.current = L.marker([coords.lat, coords.lng], {
          icon: createManualPinIcon(),
          draggable: true,
        }).addTo(map);

        manualPinRef.current.on('dragend', async (dragEvent: any) => {
          const latlng = dragEvent.target.getLatLng();
          const draggedCoords = { lat: latlng.lat, lng: latlng.lng };
          const addr = await geocodingService.reverseGeocode(draggedCoords);
          if (onPinPlaced) onPinPlaced(draggedCoords, addr);
        });
      }

      const address = await geocodingService.reverseGeocode(coords);
      if (onPinPlaced) {
        onPinPlaced(coords, address);
      }
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update center and zoom when props change
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setView([center.lat, center.lng], zoom, {
      animate: true,
    });
  }, [center.lat, center.lng, zoom]);

  // Update Markers with coordinate safety and HTML escaping
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;
    markersGroupRef.current.clearLayers();

    // Bounded marker rendering to protect low-end mobile devices under heavy datasets
    const validMarkers = markers
      .filter((m) => isValidCoord(m.coordinates?.lat, m.coordinates?.lng))
      .slice(0, 150);

    validMarkers.forEach((item) => {
      const isSelected = item.id === selectedMarkerId;
      const marker = L.marker([item.coordinates.lat, item.coordinates.lng], {
        icon: createHazardDivIcon(item.category, isSelected),
        title: item.category,
      });

      marker.on('click', () => {
        if (onMarkerClick) {
          onMarkerClick(item);
        }
      });

      // Bind sanitized rich popup to prevent XSS
      const safeCategory = escapeHtml(item.category);
      const safeLocation = escapeHtml(item.location);
      const safeStatus = escapeHtml(item.status);

      marker.bindPopup(`
        <div style="font-family: inherit; font-size: 12px; line-height: 1.4; max-width: 200px;">
          <div style="font-weight: 700; color: #102A46; margin-bottom: 2px;">${safeCategory}</div>
          <div style="color: #64748B; font-size: 11px; margin-bottom: 4px;">${safeLocation}</div>
          <div style="display: inline-block; font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 4px; background: #E2E8F0; color: #334155;">
            ${safeStatus}
          </div>
        </div>
      `);

      markersGroupRef.current?.addLayer(marker);
    });
  }, [markers, selectedMarkerId, onMarkerClick]);

  // Update User Location
  useEffect(() => {
    if (!mapInstanceRef.current || !userMarkerRef.current) return;
    userMarkerRef.current.clearLayers();

    if (userLocation) {
      const userMarker = L.marker([userLocation.lat, userLocation.lng], {
        icon: createUserLocationIcon(),
        title: 'Your Device Location',
      });
      userMarkerRef.current.addLayer(userMarker);

      if (userAccuracy) {
        const accuracyCircle = L.circle([userLocation.lat, userLocation.lng], {
          radius: userAccuracy,
          color: '#0284C7',
          fillColor: '#0284C7',
          fillOpacity: 0.12,
          weight: 1.5,
        });
        userMarkerRef.current.addLayer(accuracyCircle);
      }
    }
  }, [userLocation, userAccuracy]);

  return (
    <div className={`relative rounded-2xl overflow-hidden ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full z-0 bg-transparent" />
      {interactivePinPlacement && (
        <div className="absolute bottom-2.5 left-2.5 z-[1000] bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/80 text-[11px] font-semibold text-[#102A46] shadow-sm flex items-center gap-1.5 pointer-events-none">
          <span className="w-2 h-2 rounded-full bg-[#F58220] animate-ping" />
          Click on map to pin exact road location
        </div>
      )}
    </div>
  );
};
