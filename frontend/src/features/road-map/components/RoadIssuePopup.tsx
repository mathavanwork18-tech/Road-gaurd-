/**
 * Road Issue Popup & Mobile Details Drawer
 * Displays rich problem information, verified status, photo evidence,
 * distance from user, and community confirmation action.
 */

import React from 'react';
import { RoadIssue } from '../types/roadMap.types';
import { AppIcon } from '../../../components/icons/AppIcon';
import { formatDistance } from '../utils/distanceCalculation';
import { SEVERITY_COLOR_MAP, STATUS_BADGE_MAP } from '../utils/mapConstants';

interface RoadIssuePopupProps {
  issue: RoadIssue | null;
  onClose: () => void;
  onConfirm: (issueId: string) => void;
  onViewFullDetails?: (issue: RoadIssue) => void;
}

export const RoadIssuePopup: React.FC<RoadIssuePopupProps> = ({
  issue,
  onClose,
  onConfirm,
  onViewFullDetails,
}) => {
  if (!issue) return null;

  const statusStyle = STATUS_BADGE_MAP[issue.status] || STATUS_BADGE_MAP.Pending;
  const severityColor = SEVERITY_COLOR_MAP[issue.severity] || '#F58220';

  return (
    <div className="absolute bottom-20 left-3 right-3 sm:left-auto sm:right-6 sm:w-96 z-30 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-[0_12px_32px_rgba(16,42,70,0.18)] p-4 space-y-3 animate-slide-up-sheet">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              style={{ backgroundColor: severityColor }}
              className="w-2.5 h-2.5 rounded-full inline-block"
            />
            <span className="text-xs font-bold text-[#102A46] uppercase tracking-wide">
              {issue.category}
            </span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${statusStyle.bg}`}>
              {issue.status}
            </span>
          </div>
          <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-1">
            {issue.locationName}
          </h4>
        </div>
        <button
          onClick={onClose}
          aria-label="Close details"
          className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <AppIcon name="X" size={16} />
        </button>
      </div>

      {/* Description & Distance */}
      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
        {issue.description}
      </p>

      {/* Meta info chips */}
      <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
        {issue.distanceMeters !== undefined && (
          <div className="flex items-center gap-1 font-semibold text-[#102A46]">
            <AppIcon name="Navigation" size={12} className="text-[#2563EB]" />
            <span>{formatDistance(issue.distanceMeters)}</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <AppIcon name="Clock" size={12} />
          <span>{issue.reportedAt}</span>
        </div>
        <div className="flex items-center gap-1 ml-auto font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
          <AppIcon name="CheckCircle2" size={12} />
          <span>{issue.confirmationCount || 1} confirmed</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-2">
        <button
          type="button"
          onClick={() => onConfirm(issue.id)}
          className="flex-1 btn-base py-2 px-3 bg-[#102A46] text-white text-xs font-semibold rounded-xl active-press shadow-sm hover:bg-[#102A46]/90 transition-all flex items-center justify-center gap-1.5"
        >
          <AppIcon name="ThumbsUp" size={14} />
          <span>Still Exists</span>
        </button>

        {onViewFullDetails && (
          <button
            type="button"
            onClick={() => onViewFullDetails(issue)}
            className="py-2 px-3 bg-slate-100 text-[#102A46] text-xs font-semibold rounded-xl hover:bg-slate-200 transition-colors"
          >
            Details
          </button>
        )}
      </div>
    </div>
  );
};
