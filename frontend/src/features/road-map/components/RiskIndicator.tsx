/**
 * Risk Indicator Component
 * Displays the transparent calculated road risk level of the current area:
 * - Low reported risk
 * - Moderate reported risk
 * - High reported risk
 * - Critical reported risk
 * - No active road reports / Insufficient data
 * (Never claims "SAFE" without data).
 */

import React from 'react';
import { AreaRiskAssessment } from '../types/roadMap.types';
import { AppIcon } from '../../../components/icons/AppIcon';

interface RiskIndicatorProps {
  assessment: AreaRiskAssessment;
  className?: string;
}

export const RiskIndicator: React.FC<RiskIndicatorProps> = ({ assessment, className = '' }) => {
  const getBadgeStyle = () => {
    switch (assessment.level) {
      case 'critical':
        return {
          bg: 'bg-red-500/10 border-red-300 text-red-900',
          dot: 'bg-red-600',
          icon: 'AlertTriangle',
        };
      case 'high':
        return {
          bg: 'bg-amber-500/15 border-amber-300 text-amber-900',
          dot: 'bg-amber-600',
          icon: 'AlertCircle',
        };
      case 'moderate':
        return {
          bg: 'bg-orange-500/10 border-orange-200 text-orange-900',
          dot: 'bg-[#F58220]',
          icon: 'Info',
        };
      case 'low':
        return {
          bg: 'bg-emerald-500/10 border-emerald-200 text-emerald-900',
          dot: 'bg-emerald-600',
          icon: 'CheckCircle2',
        };
      case 'insufficient_data':
      default:
        return {
          bg: 'bg-slate-500/10 border-slate-200 text-slate-700',
          dot: 'bg-slate-400',
          icon: 'HelpCircle',
        };
    }
  };

  const style = getBadgeStyle();

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-sm backdrop-blur-md text-xs font-semibold select-none ${style.bg} ${className}`}
    >
      <span className={`w-2 h-2 rounded-full animate-pulse ${style.dot}`} />
      <span>{assessment.description}</span>
      {assessment.score > 0 && (
        <span className="text-[10px] opacity-75 font-mono ml-0.5">({assessment.score})</span>
      )}
    </div>
  );
};
