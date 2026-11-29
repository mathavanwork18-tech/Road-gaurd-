/**
 * Map Filters Component
 * Provides clean horizontal quick pills and an expandable multi-criteria modal/drawer
 * covering Category, Severity, Status, Recency (24h/7d/30d), and one-tap Reset Filters.
 */

import React, { useState } from 'react';
import { RoadIssueFilterState, MapTimeRange } from '../types/roadMap.types';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { AppIcon } from '../../../components/icons/AppIcon';
import { MAP_CATEGORIES, SEVERITY_COLOR_MAP } from '../utils/mapConstants';

interface MapFiltersProps {
  filters: RoadIssueFilterState;
  onFilterChange: (updated: Partial<RoadIssueFilterState>) => void;
  className?: string;
}

const SEVERITY_OPTIONS = ['All', 'Critical', 'High', 'Medium', 'Low'];
const STATUS_OPTIONS = ['All', 'Pending', 'Under Review', 'Verified', 'In Progress', 'Resolved'];
const TIME_OPTIONS: { label: string; value: MapTimeRange }[] = [
  { label: 'All Time', value: 'all' },
  { label: 'Past 24 Hours', value: '24h' },
  { label: 'Past 7 Days', value: '7d' },
  { label: 'Past 30 Days', value: '30d' },
];

export const MapFilters: React.FC<MapFiltersProps> = ({
  filters,
  onFilterChange,
  className = '',
}) => {
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Calculate number of active non-default filters
  const activeFiltersCount =
    (filters.category !== 'All' ? 1 : 0) +
    (filters.severity !== 'All' ? 1 : 0) +
    (filters.status !== 'All' ? 1 : 0) +
    (filters.timeRange !== 'all' ? 1 : 0) +
    (filters.maxDistanceKm ? 1 : 0);

  const handleResetFilters = () => {
    playHapticFeedback();
    onFilterChange({
      category: 'All',
      severity: 'All',
      status: 'All',
      timeRange: 'all',
      maxDistanceKm: null,
      searchQuery: '',
    });
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {/* Horizontal Quick Scroll Bar with Filter Drawer Trigger */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-1">
        {/* Expand Advanced Filters Button */}
        <button
          type="button"
          onClick={() => {
            playHapticFeedback();
            setIsFilterModalOpen(true);
          }}
          className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 focus-ring ${
            activeFiltersCount > 0
              ? 'bg-[#102A46] text-white ring-2 ring-blue-400'
              : 'bg-white/95 backdrop-blur-md text-slate-800 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <AppIcon name="Filter" size={12} />
          <span>Filters</span>
          {activeFiltersCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>

        {/* Reset Filters Quick Button if active */}
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all shadow-sm active:scale-95 focus-ring"
          >
            <AppIcon name="RotateCcw" size={11} />
            <span>Reset</span>
          </button>
        )}

        {/* Quick Category Chips */}
        {MAP_CATEGORIES.slice(0, 6).map((cat) => {
          const isActive = filters.category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                playHapticFeedback();
                onFilterChange({ category: cat });
              }}
              className={`flex-shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm active:scale-95 focus-ring ${
                isActive
                  ? 'bg-[#102A46] text-white shadow-md'
                  : 'bg-white/95 backdrop-blur-md text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Advanced Filter Modal / Bottom Sheet */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto no-scrollbar animate-slide-up-sheet">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AppIcon name="SlidersHorizontal" size={18} className="text-[#102A46]" />
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Filter Road Safety Reports
                </h3>
              </div>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-ring"
                aria-label="Close filters"
              >
                <AppIcon name="X" size={18} />
              </button>
            </div>

            {/* Filter Section 1: Issue Category */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Issue Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {MAP_CATEGORIES.map((cat) => {
                  const isSel = filters.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        playHapticFeedback();
                        onFilterChange({ category: cat });
                      }}
                      className={`text-left p-2 rounded-xl text-xs font-medium border transition-all truncate ${
                        isSel
                          ? 'bg-[#102A46] text-white border-[#102A46] shadow-sm font-bold'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Section 2: Severity */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Severity Level
              </label>
              <div className="flex flex-wrap gap-2">
                {SEVERITY_OPTIONS.map((sev) => {
                  const isSel = filters.severity === sev;
                  const dotColor = (SEVERITY_COLOR_MAP as any)[sev];
                  return (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => {
                        playHapticFeedback();
                        onFilterChange({ severity: sev });
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                        isSel
                          ? 'bg-[#102A46] text-white border-[#102A46] shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {dotColor && (
                        <span
                          style={{ backgroundColor: dotColor }}
                          className="w-2 h-2 rounded-full inline-block"
                        />
                      )}
                      <span>{sev}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Section 3: Status */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Report Status
              </label>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((st) => {
                  const isSel = filters.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        playHapticFeedback();
                        onFilterChange({ status: st });
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        isSel
                          ? 'bg-[#102A46] text-white border-[#102A46] shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Section 4: Time Range */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Reported Time Range
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TIME_OPTIONS.map((opt) => {
                  const isSel = (filters.timeRange || 'all') === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        playHapticFeedback();
                        onFilterChange({ timeRange: opt.value });
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-center ${
                        isSel
                          ? 'bg-[#102A46] text-white border-[#102A46] shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-100 active:scale-95 transition-all focus-ring"
              >
                Reset All
              </button>
              <button
                type="button"
                onClick={() => {
                  playHapticFeedback();
                  setIsFilterModalOpen(false);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#102A46] text-white hover:bg-[#102A46]/90 active:scale-95 transition-all shadow-md focus-ring"
              >
                Apply Filters ({activeFiltersCount > 0 ? activeFiltersCount : 'All'})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
