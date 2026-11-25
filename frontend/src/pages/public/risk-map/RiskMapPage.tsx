import React, { useState, useMemo } from 'react';
import { hazardService } from '../../../services/hazardService';
import { reportService } from '../../../services/reportService';
import { AppIcon } from '../../../components/icons/AppIcon';
import { StatusBadge } from '../../../components/feedback/StatusBadge';
import { ReportItem } from '../../../types';
import { ReportDetailModal } from '../../../components/modals/ReportDetailModal';
import { useLanguage } from '../../../localization/LanguageContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { MapView } from '../../../components/map/MapView';
import { MapMarkerItem, MapCoordinate } from '../../../components/map/mapTypes';
import { locationService } from '../../../services/location/locationService';
import { geocodingService } from '../../../services/location/reverseGeocoding';
import { GeocodingSearchResult } from '../../../services/location/locationTypes';

export const RiskMapPage: React.FC = () => {
  const { t, translateCategory } = useLanguage();
  const rawHazards = hazardService.getHazardsForRiskMap();

  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [selectedHazard, setSelectedHazard] = useState<any | null>(rawHazards[0] || null);
  const [modalReport, setModalReport] = useState<ReportItem | null>(null);

  // Map state
  const [mapCenter, setMapCenter] = useState<MapCoordinate>({ lat: 13.0827, lng: 80.2707 });
  const [mapZoom, setMapZoom] = useState<number>(13);
  const [userLocation, setUserLocation] = useState<MapCoordinate | null>(null);
  const [userAccuracy, setUserAccuracy] = useState<number | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<GeocodingSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const rawFilters = ['All', 'Potholes', 'Broken streetlights', 'Waterlogging', 'Open manholes'];

  const filteredHazards = useMemo(() => {
    return rawHazards.filter((h) => {
      if (activeFilter === 'All') return true;
      return h.category.toLowerCase().includes(activeFilter.toLowerCase());
    });
  }, [rawHazards, activeFilter]);

  // Convert hazards to MapMarkerItems
  const mapMarkers: MapMarkerItem[] = useMemo(() => {
    return filteredHazards.map((h) => ({
      id: h.id,
      category: h.category,
      location: h.location,
      coordinates: h.coordinates || { lat: 13.0827, lng: 80.2707 },
      status: h.status,
      severity: h.severity,
      date: h.date,
      description: h.description,
      photo: h.photo,
    }));
  }, [filteredHazards]);

  const handleLocateMe = async () => {
    playHapticFeedback();
    setIsLocating(true);
    const res = await locationService.acquireGpsLocation();
    setIsLocating(false);

    if (res.coords) {
      setUserLocation(res.coords);
      setUserAccuracy(res.accuracy);
      setMapCenter(res.coords);
      setMapZoom(15);
    }
  };

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.trim().length < 3) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    const results = await geocodingService.searchPlace(q);
    setIsSearching(false);
    setSearchResults(results);
  };

  const handleSelectSearchResult = (result: GeocodingSearchResult) => {
    const coords: MapCoordinate = {
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
    };
    setMapCenter(coords);
    setMapZoom(15);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleMarkerClick = (marker: MapMarkerItem) => {
    playHapticFeedback();
    setSelectedHazard(marker);
    setMapCenter(marker.coordinates);
  };

  return (
    <PageTransition>
      <div className="space-y-4 flex flex-col h-[calc(100vh-8.5rem)]">
        {/* Top Controls: Title, Search & Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#17212B]">
              {t.risk_map.title}
            </h1>
            <p className="text-xs text-[#667085]">
              {t.risk_map.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search city, street or area..."
                className="w-full pl-8 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#102A46]/20 transition-all shadow-sm"
              />
              <AppIcon name="Search" size={13} className="absolute left-2.5 top-2.5 text-slate-400" />
              {isSearching && (
                <span className="absolute right-2.5 top-2.5 w-3.5 h-3.5 border-2 border-[#102A46]/20 border-t-[#102A46] rounded-full animate-spin" />
              )}
              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-[1001] max-h-48 overflow-y-auto">
                  {searchResults.map((r) => (
                    <button
                      key={r.place_id}
                      type="button"
                      onClick={() => handleSelectSearchResult(r)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 border-b border-slate-100 last:border-none flex items-center gap-2"
                    >
                      <AppIcon name="MapPin" size={12} className="text-[#F58220] shrink-0" />
                      <span className="truncate">{r.display_name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Locate Me Button */}
            <button
              onClick={handleLocateMe}
              disabled={isLocating}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[#102A46] hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all focus-ring disabled:opacity-60"
            >
              {isLocating ? (
                <span className="w-3.5 h-3.5 border-2 border-[#102A46]/20 border-t-[#102A46] rounded-full animate-spin" />
              ) : (
                <AppIcon name="Navigation" size={13} className="text-[#078A32]" />
              )}
              <span>Locate Me</span>
            </button>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
              {rawFilters.map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    playHapticFeedback();
                    setActiveFilter(f);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 active:scale-95 focus-ring ${
                    activeFilter === f
                      ? 'bg-[#F58220] text-white shadow-md'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {f === 'All' ? t.common.all : translateCategory(f)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Map Container with Transparent Adaptive Backdrop */}
        <div className="relative flex-1 min-h-[380px] rounded-3xl overflow-hidden border border-slate-200 shadow-card bg-gradient-to-br from-slate-100/70 via-blue-50/40 to-slate-200/60 backdrop-blur-md flex flex-col lg:flex-row">
          {/* Interactive Map Component */}
          <div className="relative flex-1 h-72 sm:h-80 lg:h-full bg-transparent">
            <MapView
              center={mapCenter}
              zoom={mapZoom}
              markers={mapMarkers}
              selectedMarkerId={selectedHazard?.id}
              onMarkerClick={handleMarkerClick}
              userLocation={userLocation}
              userAccuracy={userAccuracy}
              className="w-full h-full rounded-none border-none bg-transparent"
            />
          </div>

          {/* Details Side Panel */}
          <div className="w-full lg:w-96 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col p-4 sm:p-5 justify-between overflow-y-auto max-h-72 lg:max-h-full">
            {selectedHazard ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      {selectedHazard.severity || 'Medium'} Severity
                    </span>
                    <h3 className="font-extrabold text-base sm:text-lg text-[#102A46]">
                      {translateCategory(selectedHazard.category)}
                    </h3>
                  </div>
                  <StatusBadge status={selectedHazard.status} />
                </div>

                <div className="space-y-2.5 text-xs text-[#475467]">
                  <div className="flex items-center gap-2">
                    <AppIcon name="MapPin" size={14} className="text-[#F58220] shrink-0" />
                    <span className="font-medium text-[#17212B]">{selectedHazard.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AppIcon name="Clock" size={14} className="text-[#667085] shrink-0" />
                    <span>Reported: {selectedHazard.date || 'Recent'}</span>
                  </div>
                </div>

                {selectedHazard.description && (
                  <p className="text-xs text-[#344054] bg-slate-50 p-3 rounded-xl border border-slate-100 italic">
                    "{selectedHazard.description}"
                  </p>
                )}

                {selectedHazard.photo && (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 h-28 bg-slate-100">
                    <img
                      src={selectedHazard.photo}
                      alt="Hazard Evidence"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-xs text-[#667085] p-6">
                <AppIcon name="MapPin" size={32} className="text-slate-300 mb-2 animate-bounce" />
                <p className="font-semibold text-slate-700">No Hazard Selected</p>
                <p className="text-[11px] mt-1">Click any marker on the map to review details</p>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <button
                disabled={!selectedHazard}
                onClick={() => {
                  playHapticFeedback();
                  if (selectedHazard) {
                    const full = reportService.getReportById(selectedHazard.id);
                    if (full) {
                      setModalReport(full);
                    } else {
                      setModalReport({
                        id: selectedHazard.id,
                        type: 'hazard',
                        category: selectedHazard.category,
                        location: selectedHazard.location,
                        status: selectedHazard.status,
                        date: selectedHazard.date || '2026-11-25',
                        description: selectedHazard.description || '',
                        evidenceUrl: selectedHazard.photo,
                        timeline: [
                          { status: selectedHazard.status, timestamp: selectedHazard.date || '2026-11-25', note: 'Public hazard report verified.' }
                        ]
                      });
                    }
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-[#102A46] hover:bg-[#1A3F66] text-white text-xs font-bold transition-all shadow-sm active:scale-98 disabled:opacity-40 focus-ring"
              >
                {t.risk_map.view_full_details}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalReport && (
        <ReportDetailModal report={modalReport} onClose={() => setModalReport(null)} />
      )}
    </PageTransition>
  );
};
