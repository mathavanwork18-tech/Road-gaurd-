/**
 * Map Filters Component
 * Horizontal scrolling chip bar for filtering road hazards by Category,
 * Severity, Status, or Distance radius without cluttering the screen.
 */

import React from 'react';
import { RoadIssueFilterState } from '../types/roadMap.types';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

interface MapFiltersProps {
  filters: RoadIssueFilterState;
  onFilterChange: (updated: Partial<RoadIssueFilterState>) => void;
  className?: string;
}

const CATEGORY_OPTIONS = [
  'All',
  'Potholes',
  'Waterlogging',
  'Broken streetlights',
  'Open manholes',
  'Road obstructions',
];

export const MapFilters: React.FC<MapFiltersProps> = ({
  filters,
  onFilterChange,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1 ${className}`}>
      {CATEGORY_OPTIONS.map((cat) => {
        const isActive = filters.category === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => {
              playHapticFeedback();
              onFilterChange({ category: cat });
            }}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm active:scale-95 focus-ring ${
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
  );
};
