/**
 * RoadMap Component
 * Modern, mobile-first live road problem map:
 * - Live Google Maps Real-Time Traffic Layer & Satellite Mode powered by Google API Key
 * - Swiggy-like floating location button with accurate pulsing GPS dot & accuracy radius
 * - Interactive road hazard pins with category SVG icons, severity badges, and popups
 * - Mobile bottom detail drawer & community confirmation actions
 * - Transparent calculated area risk assessment indicator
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
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  LOCATE_ME_ZOOM,
  MapTileStyle,
} from '../utils/mapConstants';
import { AppIcon } from '../../../components/icons/AppIcon';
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
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const issuesLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const manualPinRef = useRef<L.Marker | null>(null);

  const { location, viewport, roadIssues, areaRisk } = useRiskMap();
  const [tileStyle, setTileStyle] = useState<MapTileStyle>('google_traffic');
  const [isStyleMenuOpen, setIsStyleMenuOpen] = useState(false);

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

    // Add initial tile layer
    const initialTileLayer = mapService.createTileLayer(tileStyle);
    initialTileLayer.addTo(map);
    tileLayerRef.current = initialTileLayer;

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

  // Update Tile Layer dynamically when style changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
    }
    const newLayer = mapService.createTileLayer(tileStyle);
    newLayer.addTo(mapInstanceRef.current);
    tileLayerRef.current = newLayer;
  }, [tileStyle]);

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

  const handleSelectLayerStyle = (style: MapTileStyle) => {
    playHapticFeedback();
    setTileStyle(style);
    setIsStyleMenuOpen(false);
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

      {/* Floating Bottom-Right Controls: Layer Style Switcher, Legend & Locate Button */}
      <div className="absolute bottom-6 right-4 z-20 flex flex-col items-end gap-2.5">
        {/* Layer Style Menu */}
        {isStyleMenuOpen && (
          <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-lg p-2 text-xs space-y-1 w-36 animate-slide-up-sheet">
            <button
              onClick={() => handleSelectLayerStyle('google_traffic')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg font-semibold flex items-center justify-between ${
                tileStyle === 'google_traffic' ? 'bg-[#102A46] text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>🚦 Live Traffic</span>
            </button>
            <button
              onClick={() => handleSelectLayerStyle('google_roadmap')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg font-semibold flex items-center justify-between ${
                tileStyle === 'google_roadmap' ? 'bg-[#102A46] text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>🗺️ Google Roads</span>
            </button>
            <button
              onClick={() => handleSelectLayerStyle('google_satellite')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg font-semibold flex items-center justify-between ${
                tileStyle === 'google_satellite' ? 'bg-[#102A46] text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>🛰️ Satellite</span>
            </button>
            <button
              onClick={() => handleSelectLayerStyle('carto')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg font-semibold flex items-center justify-between ${
                tileStyle === 'carto' ? 'bg-[#102A46] text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>🏙️ Clean Vector</span>
            </button>
          </div>
        )}

        {/* Toggle Layer Menu Button */}
        <button
          onClick={() => setIsStyleMenuOpen((prev) => !prev)}
          aria-label="Toggle map layer style"
          className="p-2 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm text-slate-700 hover:bg-white text-xs font-semibold flex items-center gap-1.5 focus-ring"
        >
          <AppIcon name="Layers" size={16} className="text-[#102A46]" />
          <span className="hidden sm:inline">
            {tileStyle === 'google_traffic'
              ? 'Traffic'
              : tileStyle === 'google_satellite'
              ? 'Satellite'
              : tileStyle === 'google_roadmap'
              ? 'Roads'
              : 'Vector'}
          </span>
        </button>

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
