import React, { useState } from 'react';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';
import { playHapticFeedback } from '../animations/animationConfig';
import { locationService } from '../../services/location/locationService';
import { geocodingService } from '../../services/location/reverseGeocoding';
import { GeocodingSearchResult } from '../../services/location/locationTypes';
import { MapView } from '../map/MapView';
import { MapCoordinate } from '../map/mapTypes';

interface LocationPickerProps {
  value: string;
  onChange: (location: string, coordinates?: { lat: number; lng: number }) => void;
  error?: string;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  value,
  onChange,
  error,
}) => {
  const { t } = useLanguage();
  const [isLocating, setIsLocating] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [currentCoords, setCurrentCoords] = useState<MapCoordinate>({ lat: 13.0827, lng: 80.2707 });

  // Place Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodingSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleUseRealGps = async () => {
    playHapticFeedback();
    setIsLocating(true);
    setGpsStatus(t.common?.gps_acquiring || 'Acquiring device GPS...');

    const res = await locationService.acquireGpsLocation();
    setIsLocating(false);

    if (res.coords) {
      setCurrentCoords(res.coords);
      setAccuracy(res.accuracy);
      const accText = res.accuracy ? ` (±${Math.round(res.accuracy)}m)` : '';
      setGpsStatus(`${t.common?.gps_acquired || 'GPS Fixed'}${accText}`);
      onChange(res.address || `GPS: ${res.coords.lat.toFixed(5)}, ${res.coords.lng.toFixed(5)}`, res.coords);
    } else {
      setGpsStatus(res.error || 'GPS signal unavailable. Please use map pin or enter location.');
    }
  };

  const handleSearchPlaces = async (q: string) => {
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
    setCurrentCoords(coords);
    setSearchQuery('');
    setSearchResults([]);
    onChange(result.display_name, coords);
  };

  const handlePinPlaced = (coords: MapCoordinate, address?: string) => {
    setCurrentCoords(coords);
    const resolved = address || `Pinned: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
    onChange(resolved, coords);
  };

  return (
    <div className="flex flex-col gap-2.5">
      {/* Input row */}
      <div className="relative flex items-center">
        <input
          id="location-input"
          name="location"
          aria-label={t.reports.location_placeholder || 'Incident location'}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.reports.location_placeholder}
          className="w-full pl-10 pr-36 py-3 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#102A46]/20 focus:border-[#102A46] transition-all"
        />
        <AppIcon
          name="MapPin"
          size={18}
          className="absolute left-3 text-[#F58220] pointer-events-none"
        />

        <div className="absolute right-1.5 flex items-center gap-1">
          {/* Map Pin Toggle */}
          <button
            type="button"
            onClick={() => {
              playHapticFeedback();
              setShowMapModal(!showMapModal);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold transition-all flex items-center gap-1 active:scale-95"
            title="Pick on Map"
          >
            <AppIcon name="Map" size={13} />
            <span className="hidden sm:inline">{showMapModal ? 'Hide Map' : 'Map'}</span>
          </button>

          {/* Real GPS Button */}
          <button
            type="button"
            onClick={handleUseRealGps}
            disabled={isLocating}
            className="px-3 py-1.5 rounded-lg bg-[#102A46] text-white text-xs font-semibold hover:bg-[#1A3F66] transition-all flex items-center gap-1 active:scale-95 shadow-sm disabled:opacity-60"
          >
            {isLocating ? (
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <AppIcon name="Navigation" size={12} className="text-[#F58220]" />
            )}
            <span>{t.common?.gps || 'GPS'}</span>
          </button>
        </div>
      </div>

      {/* GPS Status feedback */}
      {gpsStatus && (
        <span className={`text-[11px] flex items-center gap-1 font-medium animate-fade-in ${gpsStatus.includes('unavailable') || gpsStatus.includes('denied') ? 'text-amber-700' : 'text-emerald-700'}`}>
          <AppIcon
            name={gpsStatus.includes('unavailable') || gpsStatus.includes('denied') ? 'AlertCircle' : 'CheckCircle2'}
            size={13}
            className={gpsStatus.includes('unavailable') || gpsStatus.includes('denied') ? 'text-amber-600' : 'text-emerald-600'}
          />
          {gpsStatus}
        </span>
      )}

      {/* Interactive Map Expansion */}
      {showMapModal && (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5 animate-scale-check">
          {/* Place Search within map */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchPlaces(e.target.value)}
              placeholder="Search area, street or landmark..."
              className="w-full pl-8 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-1 focus:ring-[#102A46]"
            />
            <AppIcon name="Search" size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
            {isSearching && (
              <span className="absolute right-2.5 top-2.5 w-3.5 h-3.5 border-2 border-[#102A46]/20 border-t-[#102A46] rounded-full animate-spin" />
            )}

            {/* Search Dropdown */}
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-[1001] max-h-40 overflow-y-auto">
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

          {/* Interactive Map View */}
          <div className="h-56 rounded-xl overflow-hidden shadow-inner bg-gradient-to-br from-slate-100/80 to-blue-50/40 backdrop-blur-sm border border-slate-200/80">
            <MapView
              center={currentCoords}
              zoom={15}
              interactivePinPlacement={true}
              onPinPlaced={handlePinPlaced}
              userLocation={currentCoords}
              userAccuracy={accuracy}
              className="h-full border-none bg-transparent"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span>Coordinates: {currentCoords.lat.toFixed(5)}° N, {currentCoords.lng.toFixed(5)}° E</span>
            <span className="text-[#078A32] font-semibold">Location locked</span>
          </div>
        </div>
      )}

      {error && <span className="text-xs text-[#D92D20] font-medium animate-fade-in">{error}</span>}
    </div>
  );
};
