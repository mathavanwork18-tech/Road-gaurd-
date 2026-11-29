/**
 * RoadMap Component — Premium Road Safety Intelligence Map
 * Features:
 * - Live Google Maps Real-Time Traffic Layer, Google Roads, Satellite & Dark Vector
 * - Dynamic Zoom-Dependent Proximity Clustering with zoom-in interaction
 * - Category-specific SVG hazard markers with severity indicators & verification badges
 * - Swiggy-style circular floating GPS location button with accuracy radius
 * - Interactive "Report Problem Here" pin placement mode with instant reverse geocoding
 * - Real-time sync indicator (Live / Syncing / Offline) with ID-level deduplication
 * - Multi-criteria filter drawer (Category, Severity, Status, Recency, Distance)
 * - Mobile bottom sheet details drawer & desktop info panel with navigation directions
 * - Transparent area risk calculations with safety disclaimers
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import { useRiskMap } from '../hooks/useRiskMap';
import { CurrentLocationButton } from './CurrentLocationButton';
import { renderUserLocationLayer } from './CurrentLocationMarker';
import {
  createRoadIssueDivIcon,
  createClusterDivIcon,
} from './RoadIssueMarker';
import { RoadIssuePopup } from './RoadIssuePopup';
import { RiskIndicator } from './RiskIndicator';
import { MapLegend } from './MapLegend';
import { MapFilters } from './MapFilters';
import { mapService } from '../services/mapService';
import { groupIssuesIntoClusters } from '../algorithms/spatialGrouping';
import { GeoCoordinate, RoadIssue } from '../types/roadMap.types';
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  LOCATE_ME_ZOOM,
  CLUSTER_MAX_ZOOM,
  MapTileStyle,
} from '../utils/mapConstants';
import { AppIcon } from '../../../components/icons/AppIcon';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { geocodingService } from '../../../services/location/reverseGeocoding';

interface RoadMapProps {
  interactivePinPlacement?: boolean;
  onPinPlaced?: (coords: GeoCoordinate, address?: string) => void;
  onViewFullDetails?: (issue: RoadIssue) => void;
  targetLocation?: GeoCoordinate | null;
  className?: string;
}

export const RoadMap: React.FC<RoadMapProps> = ({
  interactivePinPlacement = false,
  onPinPlaced,
  onViewFullDetails,
  targetLocation,
  className = 'w-full h-full min-h-[420px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const issuesLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const placementMarkerRef = useRef<L.Marker | null>(null);

  const { location, viewport, roadIssues, areaRisk } = useRiskMap();
  const [tileStyle, setTileStyle] = useState<MapTileStyle>('google_traffic');
  const [isStyleMenuOpen, setIsStyleMenuOpen] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(DEFAULT_MAP_ZOOM);

  // Pin placement mode state
  const [isPinModeActive, setIsPinModeActive] = useState(interactivePinPlacement);
  const [pinCoords, setPinCoords] = useState<GeoCoordinate | null>(null);
  const [pinAddress, setPinAddress] = useState<string>('');
  const [isGeocodingPin, setIsGeocodingPin] = useState(false);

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

    const issuesGroup = L.layerGroup().addTo(map);
    const userGroup = L.layerGroup().addTo(map);

    issuesLayerRef.current = issuesGroup;
    userLayerRef.current = userGroup;
    mapInstanceRef.current = map;

    // Viewport change listeners with debouncing
    let moveTimeout: any = null;
    const handleMoveEnd = () => {
      clearTimeout(moveTimeout);
      moveTimeout = setTimeout(() => {
        const c = map.getCenter();
        const z = map.getZoom();
        const b = mapService.getViewportBounds(map);
        setCurrentZoom(z);
        viewport.updateViewport({ lat: c.lat, lng: c.lng }, z, b);
      }, 150);
    };

    map.on('moveend', handleMoveEnd);
    map.on('zoomend', () => setCurrentZoom(map.getZoom()));

    // Initial bounds calculation
    handleMoveEnd();

    // Map Click Handler for Pin Placement
    map.on('click', async (e: L.LeafletMouseEvent) => {
      playHapticFeedback();
      const clickedCoords: GeoCoordinate = { lat: e.latlng.lat, lng: e.latlng.lng };

      if (isPinModeActive || interactivePinPlacement) {
        setPinCoords(clickedCoords);
        setIsGeocodingPin(true);
        const resolved = await geocodingService.reverseGeocode(clickedCoords);
        setIsGeocodingPin(false);
        setPinAddress(resolved);

        if (onPinPlaced) onPinPlaced(clickedCoords, resolved);
      }
    });

    return () => {
      clearTimeout(moveTimeout);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Pan to targetLocation if passed via props (e.g. from search)
  useEffect(() => {
    if (!mapInstanceRef.current || !targetLocation) return;
    mapService.smoothFlyTo(mapInstanceRef.current, targetLocation, 16);
  }, [targetLocation]);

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

  // Render Pin Placement Marker when in Pin Mode
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (!isPinModeActive && !interactivePinPlacement) {
      if (placementMarkerRef.current) {
        mapInstanceRef.current.removeLayer(placementMarkerRef.current);
        placementMarkerRef.current = null;
      }
      return;
    }

    if (pinCoords) {
      const pinIcon = L.divIcon({
        className: 'pin-drop-marker',
        html: `
          <div class="relative flex flex-col items-center animate-bounce">
            <div class="w-8 h-8 rounded-full bg-[#102A46] border-2 border-white shadow-2xl flex items-center justify-center text-white font-bold text-xs">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <div class="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-[#102A46] -mt-[1px]"></div>
          </div>
        `,
        iconSize: [36, 44],
        iconAnchor: [18, 44],
      });

      if (placementMarkerRef.current) {
        placementMarkerRef.current.setLatLng([pinCoords.lat, pinCoords.lng]);
      } else {
        const marker = L.marker([pinCoords.lat, pinCoords.lng], {
          icon: pinIcon,
          draggable: true,
        }).addTo(mapInstanceRef.current);

        marker.on('dragend', async () => {
          const pos = marker.getLatLng();
          const newCoords = { lat: pos.lat, lng: pos.lng };
          setPinCoords(newCoords);
          setIsGeocodingPin(true);
          const resolved = await geocodingService.reverseGeocode(newCoords);
          setIsGeocodingPin(false);
          setPinAddress(resolved);
          if (onPinPlaced) onPinPlaced(newCoords, resolved);
        });

        placementMarkerRef.current = marker;
      }
    }
  }, [pinCoords, isPinModeActive, interactivePinPlacement]);

  // Render Road Problem Markers & Zoom-Dependent Clusters
  useEffect(() => {
    if (!mapInstanceRef.current || !issuesLayerRef.current) return;
    issuesLayerRef.current.clearLayers();

    // At zoom < 15, cluster nearby reports to avoid clutter and give area overview
    if (currentZoom < CLUSTER_MAX_ZOOM) {
      const clusters = groupIssuesIntoClusters(roadIssues.issues, 220);

      clusters.forEach((cluster) => {
        if (cluster.count === 1) {
          // Single issue in cluster -> render normal issue pin
          const issue = cluster.issues[0];
          const isSelected = roadIssues.selectedIssue?.id === issue.id;
          const marker = L.marker([issue.coordinates.lat, issue.coordinates.lng], {
            icon: createRoadIssueDivIcon(issue, isSelected),
            title: `${issue.category} (${issue.severity})`,
          });

          marker.on('click', () => {
            playHapticFeedback();
            roadIssues.setSelectedIssue(issue);
          });

          issuesLayerRef.current?.addLayer(marker);
        } else {
          // Multi-issue cluster -> render cluster badge
          const clusterMarker = L.marker([cluster.center.lat, cluster.center.lng], {
            icon: createClusterDivIcon(cluster),
            title: `${cluster.count} Road Hazards (Highest: ${cluster.maxSeverity})`,
          });

          clusterMarker.on('click', () => {
            playHapticFeedback();
            if (mapInstanceRef.current) {
              mapService.smoothFlyTo(
                mapInstanceRef.current,
                cluster.center,
                Math.min(20, currentZoom + 2)
              );
            }
          });

          issuesLayerRef.current?.addLayer(clusterMarker);
        }
      });
    } else {
      // Zoom >= 15: Render individual markers
      roadIssues.issues.forEach((issue) => {
        const isSelected = roadIssues.selectedIssue?.id === issue.id;
        const marker = L.marker([issue.coordinates.lat, issue.coordinates.lng], {
          icon: createRoadIssueDivIcon(issue, isSelected),
          title: `${issue.category} (${issue.severity})`,
        });

        marker.on('click', () => {
          playHapticFeedback();
          roadIssues.setSelectedIssue(issue);
        });

        issuesLayerRef.current?.addLayer(marker);
      });
    }
  }, [roadIssues.issues, roadIssues.selectedIssue?.id, currentZoom]);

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

  const handleZoomIn = () => {
    playHapticFeedback();
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    playHapticFeedback();
    mapInstanceRef.current?.zoomOut();
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`}>
      {/* Top Floating Controls: Risk Indicator, Realtime Status & Map Filters */}
      <div className="absolute top-3 left-3 right-3 sm:right-14 z-20 space-y-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center justify-between gap-2">
          <RiskIndicator assessment={areaRisk} />

          {/* Real-time sync badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-sm text-[11px] font-bold text-slate-700">
            <span
              className={`w-2 h-2 rounded-full ${
                roadIssues.realtimeStatus === 'connected'
                  ? 'bg-emerald-500 animate-pulse'
                  : roadIssues.realtimeStatus === 'syncing'
                  ? 'bg-amber-500 animate-spin'
                  : 'bg-slate-400'
              }`}
            />
            <span className="hidden sm:inline">
              {roadIssues.realtimeStatus === 'connected'
                ? 'Live Realtime'
                : roadIssues.realtimeStatus === 'syncing'
                ? 'Syncing'
                : 'Offline Cache'}
            </span>
            <span className="text-[10px] text-slate-500 font-semibold">
              ({roadIssues.visibleCount} active)
            </span>
          </div>
        </div>

        {/* Filter bar */}
        <div className="pointer-events-auto max-w-full">
          <MapFilters
            filters={roadIssues.filters}
            onFilterChange={(u) => roadIssues.setFilters((prev) => ({ ...prev, ...u }))}
          />
        </div>
      </div>

      {/* Floating Pin Placement Info Bar (When Active) */}
      {isPinModeActive && (
        <div className="absolute top-28 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-30 bg-[#102A46] text-white p-3 rounded-2xl shadow-2xl space-y-2 animate-slide-up-sheet">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <AppIcon name="MapPin" size={14} className="text-orange-400" />
              <span>Tap on Map to Drop Hazard Pin</span>
            </div>
            <button
              onClick={() => setIsPinModeActive(false)}
              className="text-slate-300 hover:text-white text-xs font-bold"
            >
              Cancel
            </button>
          </div>
          {pinCoords && (
            <div className="text-xs space-y-1 bg-white/10 p-2 rounded-xl">
              <div className="font-mono text-[11px] text-blue-200">
                {pinCoords.lat.toFixed(5)}, {pinCoords.lng.toFixed(5)}
              </div>
              <div className="text-[11px] text-slate-200 truncate">
                {isGeocodingPin ? 'Resolving address...' : pinAddress || 'Selected Road Location'}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Floating Bottom-Right Controls: Zoom, Layer Style, Legend, Pin Mode & Locate */}
      <div className="absolute bottom-6 right-3.5 z-20 flex flex-col items-end gap-2">
        {/* Layer Style Menu */}
        {isStyleMenuOpen && (
          <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-xl p-2 text-xs space-y-1 w-40 animate-slide-up-sheet">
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
              <span>🏙️ Clean Light</span>
            </button>
            <button
              onClick={() => handleSelectLayerStyle('carto_dark')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg font-semibold flex items-center justify-between ${
                tileStyle === 'carto_dark' ? 'bg-[#102A46] text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>🌙 Dark Vector</span>
            </button>
          </div>
        )}

        {/* Zoom In/Out Buttons */}
        <div className="flex flex-col bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden">
          <button
            onClick={handleZoomIn}
            aria-label="Zoom in"
            className="p-2 text-slate-700 hover:bg-slate-100 border-b border-slate-100 font-bold focus-ring"
          >
            <AppIcon name="Plus" size={16} />
          </button>
          <button
            onClick={handleZoomOut}
            aria-label="Zoom out"
            className="p-2 text-slate-700 hover:bg-slate-100 font-bold focus-ring"
          >
            <AppIcon name="Minus" size={16} />
          </button>
        </div>

        {/* Toggle Layer Style Menu Button */}
        <button
          onClick={() => setIsStyleMenuOpen((prev) => !prev)}
          aria-label="Toggle map layer style"
          className="p-2 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm text-slate-700 hover:bg-white text-xs font-semibold flex items-center gap-1.5 focus-ring"
        >
          <AppIcon name="Layers" size={16} className="text-[#102A46]" />
          <span className="hidden sm:inline">Layers</span>
        </button>

        {/* Toggle Pin Placement Mode Button */}
        <button
          onClick={() => {
            playHapticFeedback();
            setIsPinModeActive((prev) => !prev);
          }}
          aria-label="Report problem at coordinates"
          className={`p-2 rounded-xl backdrop-blur-md border shadow-sm text-xs font-semibold flex items-center gap-1.5 focus-ring ${
            isPinModeActive
              ? 'bg-[#102A46] text-white border-[#102A46] ring-2 ring-orange-400'
              : 'bg-white/95 border-slate-200 text-slate-700 hover:bg-white'
          }`}
        >
          <AppIcon name="MapPin" size={15} className={isPinModeActive ? 'text-orange-400' : 'text-[#102A46]'} />
          <span className="hidden sm:inline">Report Pin</span>
        </button>

        {/* Legend */}
        <MapLegend />

        {/* Swiggy-Style Locate Me Button */}
        <CurrentLocationButton
          isLocating={location.isLocating}
          hasLocation={!!location.coords}
          onLocate={handleLocateMe}
        />
      </div>

      {/* Empty State Banner (When 0 reports exist in view) */}
      {roadIssues.visibleCount === 0 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl shadow-lg px-3.5 py-2 text-center max-w-sm pointer-events-none animate-fade-in">
          <p className="text-xs font-bold text-slate-800">No road problems reported in this area yet.</p>
          <p className="text-[10px] text-slate-500">Absence of reports does not indicate the road is verified safe.</p>
        </div>
      )}

      {/* Selected Problem Detail Card / Bottom Sheet */}
      <RoadIssuePopup
        issue={roadIssues.selectedIssue}
        onClose={() => roadIssues.setSelectedIssue(null)}
        onConfirm={roadIssues.confirmIssue}
        onViewFullDetails={onViewFullDetails}
      />

      {/* Map Leaflet Canvas Container */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[420px] z-10" />
    </div>
  );
};
