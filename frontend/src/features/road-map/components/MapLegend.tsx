/**
 * Map Legend Component
 * Collapsible minimal map legend explaining severity colors and icons.
 */

import React, { useState } from 'react';
import { AppIcon } from '../../../components/icons/AppIcon';
import { SEVERITY_COLOR_MAP } from '../utils/mapConstants';

export const MapLegend: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative z-20">
      {isOpen ? (
        <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-lg p-3 text-xs space-y-2 w-44 animate-slide-up-sheet">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100 font-bold text-[#102A46]">
            <span>Map Legend</span>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close legend"
              className="text-slate-400 hover:text-slate-600"
            >
              <AppIcon name="X" size={14} />
            </button>
          </div>
          <div className="space-y-1.5 text-[11px] text-slate-700">
            <div className="flex items-center gap-2">
              <span style={{ backgroundColor: SEVERITY_COLOR_MAP.Critical }} className="w-2.5 h-2.5 rounded-full" />
              <span>Critical Hazard</span>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ backgroundColor: SEVERITY_COLOR_MAP.High }} className="w-2.5 h-2.5 rounded-full" />
              <span>High Severity</span>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ backgroundColor: SEVERITY_COLOR_MAP.Medium }} className="w-2.5 h-2.5 rounded-full" />
              <span>Medium Problem</span>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ backgroundColor: SEVERITY_COLOR_MAP.Low }} className="w-2.5 h-2.5 rounded-full" />
              <span>Low Severity</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-blue-300" />
              <span>Your Location</span>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open map legend"
          className="p-2 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200 shadow-sm text-slate-700 hover:bg-white text-xs font-semibold flex items-center gap-1.5 focus-ring"
        >
          <AppIcon name="Info" size={14} />
          <span className="hidden sm:inline">Legend</span>
        </button>
      )}
    </div>
  );
};
