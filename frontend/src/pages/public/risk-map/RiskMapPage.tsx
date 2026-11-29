import React, { useState } from 'react';
import { reportService } from '../../../services/reportService';
import { AppIcon } from '../../../components/icons/AppIcon';
import { ReportItem } from '../../../types';
import { ReportDetailModal } from '../../../components/modals/ReportDetailModal';
import { useLanguage } from '../../../localization/LanguageContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { RoadMap } from '../../../features/road-map/components/RoadMap';
import { RoadIssue, GeoCoordinate } from '../../../features/road-map/types/roadMap.types';
import { geocodingService } from '../../../services/location/reverseGeocoding';
import { GeocodingSearchResult } from '../../../services/location/locationTypes';
import { FeatureErrorBoundary } from '../../../app/error-boundaries/FeatureErrorBoundary';

export const RiskMapPage: React.FC = () => {
  const { t } = useLanguage();
  const [modalReport, setModalReport] = useState<ReportItem | null>(null);

  // Search & Target Navigation State
  const [targetLocation, setTargetLocation] = useState<GeoCoordinate | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<GeocodingSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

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

  const handleOpenDetails = (issue: RoadIssue) => {
    const full = reportService.getReportById(issue.id);
    if (full) {
      setModalReport(full);
    } else {
      setModalReport({
        id: issue.id,
        type: 'hazard',
        category: issue.category as any,
        location: issue.locationName,
        status: issue.status as any,
        date: issue.reportedAt || '2026-11-25',
        description: issue.description || '',
        evidenceUrl: issue.evidenceUrl,
        timeline: [
          { status: issue.status as any, timestamp: issue.reportedAt || '2026-11-25', note: 'Public hazard reported.' }
        ],
      });
    }
  };

  return (
    <PageTransition>
      <div className="space-y-3 flex flex-col h-[calc(100vh-8.5rem)]">
        {/* Top Header & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#17212B]">
              {t.risk_map.title}
            </h1>
            <p className="text-xs text-[#667085]">
              {t.risk_map.subtitle}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <div className="relative">
              <AppIcon
                name="Search"
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={(t.risk_map as any).search_placeholder || 'Search city or corridor...'}
                className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-white border border-slate-200 focus:outline-none focus:border-[#102A46] focus:ring-1 focus:ring-[#102A46] shadow-sm transition-all"
              />
              {isSearching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 border-2 border-[#102A46] border-t-transparent rounded-full animate-spin" />
              )}
            </div>

            {/* Autocomplete dropdown */}
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden text-xs">
                {searchResults.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const lat = parseFloat(r.lat);
                      const lng = parseFloat(r.lon);
                      if (!isNaN(lat) && !isNaN(lng)) {
                        setTargetLocation({ lat, lng });
                      }
                      setSearchQuery(r.display_name.split(',')[0]);
                      setSearchResults([]);
                    }}
                    className="w-full text-left p-2.5 hover:bg-slate-50 border-b border-slate-100 last:border-b-0 text-slate-700 font-medium truncate block"
                  >
                    {r.display_name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Master Live Road Map Container */}
        <div className="relative flex-1 min-h-[420px] rounded-3xl overflow-hidden border border-slate-200/90 shadow-card bg-gradient-to-br from-slate-100/70 via-blue-50/40 to-slate-200/60 backdrop-blur-md">
          <FeatureErrorBoundary featureName="Live Road Hazard Map">
            <RoadMap
              className="w-full h-full min-h-[420px]"
              targetLocation={targetLocation}
              onViewFullDetails={handleOpenDetails}
            />
          </FeatureErrorBoundary>
        </div>
      </div>

      {/* Modal */}
      {modalReport && (
        <ReportDetailModal report={modalReport} onClose={() => setModalReport(null)} />
      )}
    </PageTransition>
  );
};
