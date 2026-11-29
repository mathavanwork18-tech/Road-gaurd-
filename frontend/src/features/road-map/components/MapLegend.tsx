/**
 * Map Legend Component
 * Expandable/collapsible compact map legend explaining severity colors,
 * category icons, verified status badges, clusters, and risk indicators.
 */

import React, { useState } from 'react';
import { AppIcon } from '../../../components/icons/AppIcon';
import { SEVERITY_COLOR_MAP } from '../utils/mapConstants';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

export const MapLegend: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative z-20">
      {isOpen ? (
        <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-xl p-3.5 text-xs space-y-2.5 w-60 sm:w-64 animate-slide-up-sheet">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 font-extrabold text-[#102A46]">
            <div className="flex items-center gap-1.5">
              <AppIcon name="Info" size={14} className="text-[#102A46]" />
              <span>Map Legend & Safety Guide</span>
            </div>
            <button
              onClick={() => {
                playHapticFeedback();
                setIsOpen(false);
              }}
              aria-label="Close legend"
              className="text-slate-400 hover:text-slate-700 p-0.5 rounded-full hover:bg-slate-100"
            >
              <AppIcon name="X" size={14} />
            </button>
          </div>

          {/* Severity Levels */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Hazard Severity
            </span>
            <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-700">
              <div className="flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: SEVERITY_COLOR_MAP.Critical }}
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                />
                <span>Critical Risk</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: SEVERITY_COLOR_MAP.High }}
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                />
                <span>High Hazard</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: SEVERITY_COLOR_MAP.Medium }}
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                />
                <span>Medium Hazard</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: SEVERITY_COLOR_MAP.Low }}
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                />
                <span>Low Issue</span>
              </div>
            </div>
          </div>

          {/* Verification & Clustering Indicators */}
          <div className="space-y-1 pt-1.5 border-t border-slate-100 text-[11px] text-slate-700">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Indicators
            </span>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-white text-[9px] font-bold">
                ✓
              </span>
              <span>Verified by Road Authorities</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#102A46] border border-orange-400 flex items-center justify-center text-white text-[9px] font-bold">
                3
              </span>
              <span>Grouped Hazard Cluster</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-blue-300" />
              <span>Your Current GPS Location</span>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="pt-1.5 border-t border-slate-100 text-[10px] text-slate-400 leading-tight">
            *Risk assessments are calculated from verified citizen reports. Absence of reports does not indicate zero hazard.
          </div>
        </div>
      ) : (
        <button
          onClick={() => {
            playHapticFeedback();
            setIsOpen(true);
          }}
          aria-label="Open map legend"
          className="p-2 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm text-slate-700 hover:bg-white text-xs font-semibold flex items-center gap-1.5 focus-ring"
        >
          <AppIcon name="Info" size={14} className="text-[#102A46]" />
          <span className="hidden sm:inline">Legend</span>
        </button>
      )}
    </div>
  );
};
