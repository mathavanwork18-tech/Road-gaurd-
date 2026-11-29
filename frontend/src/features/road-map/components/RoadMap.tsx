/**
 * RoadMap Component
 * Modern, mobile-first live road problem map:
 * - Live GPS position tracking with Swiggy-like floating location button
 * - Verified retina CartoDB Voyager tiles visually blending with RoadGuard
 * - Real road problem markers with verified status & severity styling
 * - Interactive detail drawer & community confirmation actions
 * - Localized live reported risk assessment indicator
 */

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useRiskMap } from '../hooks/useRiskMap';
import { CurrentLocationButton } from './CurrentLocationButton';
import { renderUserLocationLayer } from './CurrentLocationMarker';
import { createRoadIssueDivIcon } from './RoadIssueMarker';
import { RoadIssuePopup } from './RoadIssuePopup';
import { RiskIndicator } from './RiskIndicator';
import { MapLegend } from './MapLegend';
import { MapFilters } from './MapFilters';
import { mapService } from '../services/mapService';
import { GeoCoordinate, RoadIssue } from '../types/roadMap.types';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, LOCATE_ME_ZOOM } from '../utils/mapConstants';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

interface RoadMapProps {
  interactivePinPlacement?: boolean;
  onPinPlaced?: (coords: GeoCoordinate) => void;
  onViewFullDetails?: (issue: RoadIssue) => void;
  className?: string;
}

export const RoadMap: React.FC<RoadMapProps> = ({
  interactivePinPlacement = false,
  onPinPlaced,
  onViewFullDetails,
  className = 'w-full h-full min-h-[400px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const issuesLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const manualPinRef = useRef<L.Marker | null>(null);

  const { location, viewport, roadIssues, areaRisk } = useRiskMap();
  const [placementCoords, setPlacementCoords] = useState<GeoCoordinate | null>(null);

  // Initialize Map Instance
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng],
      zoom: DEFAULT_MAP_ZOOM,
      zoomControl: false,
      attributionControl: true,
      inertia: true,
      inertiaDeceleration: 3200,
      easeLinearity: 0.25,
    });

    // Add Carto Voyager tiles
    const tileLayer = mapService.createTileLayer();
    tileLayer.addTo(map);

    // Zoom control top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    const issuesGroup = L.layerGroup().addTo(map);
    const userGroup = L.layerGroup().addTo(map);

    issuesLayerRef.current = issuesGroup;
    userLayerRef.current = userGroup;
    mapInstanceRef.current = map;

    // Viewport change listeners
    const handleMoveEnd = () => {
      const c = map.getCenter();
      const z = map.getZoom();
      const b = mapService.getViewportBounds(map);
      viewport.updateViewport({ lat: c.lat, lng: c.lng }, z, b);
    };

    map.on('moveend', handleMoveEnd);

    // Initial bounds
    handleMoveEnd();

    // Interactive pin placement handler
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!interactivePinPlacement) return;
      playHapticFeedback();
      const clickedCoords: GeoCoordinate = { lat: e.latlng.lat, lng: e.latlng.lng };
      setPlacementCoords(clickedCoords);

      if (manualPinRef.current) {
        manualPinRef.current.setLatLng(e.latlng);
      } else {
        manualPinRef.current = L.marker(e.latlng, {
          draggable: true,
        }).addTo(map);

        manualPinRef.current.on('dragend', () => {
          if (!manualPinRef.current) return;
          const pos = manualPinRef.current.getLatLng();
          const draggedCoords = { lat: pos.lat, lng: pos.lng };
          setPlacementCoords(draggedCoords);
          if (onPinPlaced) onPinPlaced(draggedCoords);
        });
      }

      if (onPinPlaced) onPinPlaced(clickedCoords);
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update User Location Layer
  useEffect(() => {
    if (!mapInstanceRef.current || !userLayerRef.current) return;
    userLayerRef.current.clearLayers();

    if (location.coords) {
      const newLayer = renderUserLocationLayer(
        mapInstanceRef.current,
        location.coords,
        location.accuracy
      );
      userLayerRef.current.addLayer(newLayer);
    }
  }, [location.coords, location.accuracy]);

  // Update Road Problem Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !issuesLayerRef.current) return;
    issuesLayerRef.current.clearLayers();

    roadIssues.issues.forEach((issue) => {
      const isSelected = roadIssues.selectedIssue?.id === issue.id;
      const marker = L.marker([issue.coordinates.lat, issue.coordinates.lng], {
        icon: createRoadIssueDivIcon(issue, isSelected),
        title: issue.category,
      });

      marker.on('click', () => {
        playHapticFeedback();
        roadIssues.setSelectedIssue(issue);
      });

      issuesLayerRef.current?.addLayer(marker);
    });
  }, [roadIssues.issues, roadIssues.selectedIssue?.id]);

  // Handle Swiggy-style "Locate Me" Button Click
  const handleLocateMe = async () => {
    const coords = await location.locateUser();
    if (coords && mapInstanceRef.current) {
      mapService.smoothFlyTo(mapInstanceRef.current, coords, LOCATE_ME_ZOOM);
    }
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`}>
      {/* Top Floating Controls: Risk Indicator & Map Filters */}
      <div className="absolute top-3 left-3 right-12 z-20 space-y-2 pointer-events-none">
        <div className="pointer-events-auto">
          <RiskIndicator assessment={areaRisk} />
        </div>
        <div className="pointer-events-auto max-w-full">
          <MapFilters
            filters={roadIssues.filters}
            onFilterChange={(u) => roadIssues.setFilters((prev) => ({ ...prev, ...u }))}
          />
        </div>
      </div>

      {/* Floating Bottom-Right Controls: Legend & Locate Button */}
      <div className="absolute bottom-6 right-4 z-20 flex flex-col items-end gap-2.5">
        <MapLegend />
        <CurrentLocationButton
          isLocating={location.isLocating}
          hasLocation={!!location.coords}
          onLocate={handleLocateMe}
        />
      </div>

      {/* Selected Problem Detail Card */}
      <RoadIssuePopup
        issue={roadIssues.selectedIssue}
        onClose={() => roadIssues.setSelectedIssue(null)}
        onConfirm={roadIssues.confirmIssue}
        onViewFullDetails={onViewFullDetails}
      />

      {/* Map Leaflet Canvas Container */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[400px] z-10" />
    </div>
  );
};
