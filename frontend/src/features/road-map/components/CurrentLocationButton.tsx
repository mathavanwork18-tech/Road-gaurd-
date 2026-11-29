/**
 * Current Location Button
 * Swiggy/modern delivery app style circular floating GPS trigger:
 * - Positioned on bottom-right above the fixed bottom navigation
 * - Subtle elevation and pulse animation when active
 * - Smooth locating spinner and accessible ARIA labels
 */

import React from 'react';
import { AppIcon } from '../../../components/icons/AppIcon';

interface CurrentLocationButtonProps {
  isLocating: boolean;
  hasLocation: boolean;
  onLocate: () => void;
  className?: string;
}

export const CurrentLocationButton: React.FC<CurrentLocationButtonProps> = ({
  isLocating,
  hasLocation,
  onLocate,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onLocate}
      disabled={isLocating}
      aria-label="Locate my position on map"
      title="Locate my position"
      className={`relative flex items-center justify-center w-12 h-12 rounded-full bg-white/95 backdrop-blur-md text-[#102A46] border border-slate-200/90 shadow-[0_4px_16px_rgba(16,42,70,0.12)] active:scale-90 transition-all duration-200 focus-ring hover:bg-slate-50 z-20 ${className}`}
    >
      {isLocating ? (
        <div className="w-5 h-5 border-2 border-[#102A46] border-t-transparent rounded-full animate-spin" />
      ) : (
        <AppIcon
          name="Navigation"
          size={20}
          className={`transition-colors ${hasLocation ? 'text-[#2563EB] fill-[#2563EB]/20' : 'text-[#102A46]'}`}
        />
      )}
      {hasLocation && (
        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#2563EB] ring-2 ring-white" />
      )}
    </button>
  );
};
