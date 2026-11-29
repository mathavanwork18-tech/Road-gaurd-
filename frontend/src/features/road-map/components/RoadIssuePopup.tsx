/**
 * Road Issue Popup & Mobile Details Bottom Sheet
 * Displays rich problem information, verified status, photo evidence thumbnail,
 * distance from user, and community confirmation & navigation actions.
 */

import React, { useState } from 'react';
import { RoadIssue } from '../types/roadMap.types';
import { AppIcon } from '../../../components/icons/AppIcon';
import { formatDistance } from '../utils/distanceCalculation';
import { SEVERITY_COLOR_MAP, STATUS_BADGE_MAP } from '../utils/mapConstants';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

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
  const [copied, setCopied] = useState(false);
  const [confirmedLocally, setConfirmedLocally] = useState(false);

  if (!issue) return null;

  const statusStyle = STATUS_BADGE_MAP[issue.status] || STATUS_BADGE_MAP.Pending;
  const severityColor = SEVERITY_COLOR_MAP[issue.severity] || '#F58220';
  const isVerified = issue.status === 'Verified';

  const handleShare = async () => {
    playHapticFeedback();
    const shareText = `RoadGuard Alert: ${issue.category} reported at ${issue.locationName}. Severity: ${issue.severity}. Report ID: ${issue.id}`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `RoadGuard: ${issue.category}`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignored
    }
  };

  const handleGetDirections = () => {
    playHapticFeedback();
    const url = `https://www.google.com/maps/dir/?api=1&destination=${issue.coordinates.lat},${issue.coordinates.lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleConfirm = () => {
    if (confirmedLocally) return;
    playHapticFeedback();
    setConfirmedLocally(true);
    onConfirm(issue.id);
  };

  return (
    <div
      role="dialog"
      aria-labelledby="issue-dialog-title"
      className="absolute bottom-20 left-3 right-3 sm:left-auto sm:right-5 sm:w-[400px] z-30 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-3xl shadow-[0_16px_40px_rgba(16,42,70,0.18)] p-4 sm:p-5 space-y-3.5 animate-slide-up-sheet max-h-[82vh] overflow-y-auto no-scrollbar"
    >
      {/* Mobile Drag Indicator Bar */}
      <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto sm:hidden" />

      {/* Top Header: Category, Severity, Status & Close */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center flex-wrap gap-1.5">
            <span
              style={{ backgroundColor: severityColor }}
              className="w-2.5 h-2.5 rounded-full inline-block"
            />
            <span className="text-xs font-extrabold text-[#102A46] uppercase tracking-wider">
              {issue.category}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${statusStyle.bg}`}
            >
              {statusStyle.label}
            </span>
            {isVerified && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                <AppIcon name="CheckCircle2" size={11} className="text-blue-600" />
                <span>Verified</span>
              </span>
            )}
          </div>
          <h4
            id="issue-dialog-title"
            className="text-sm font-bold text-slate-900 leading-snug line-clamp-1"
          >
            {issue.locationName}
          </h4>
        </div>
        <button
          onClick={() => {
            playHapticFeedback();
            onClose();
          }}
          aria-label="Close details"
          className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-ring"
        >
          <AppIcon name="X" size={18} />
        </button>
      </div>

      {/* Photo evidence thumbnail if present */}
      {issue.evidenceUrl && (
        <div className="relative rounded-2xl overflow-hidden h-28 w-full border border-slate-200/80 bg-slate-100">
          <img
            src={issue.evidenceUrl}
            alt={issue.title || issue.category}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-white text-[10px] font-medium flex items-center gap-1">
            <AppIcon name="Camera" size={11} />
            <span>Citizen Evidence</span>
          </div>
        </div>
      )}

      {/* Description */}
      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
        {issue.description || 'No description provided.'}
      </p>

      {/* Meta info chips */}
      <div className="flex items-center flex-wrap gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
        {issue.distanceMeters !== undefined && (
          <div className="flex items-center gap-1 font-bold text-[#102A46]">
            <AppIcon name="Navigation" size={12} className="text-[#2563EB]" />
            <span>{formatDistance(issue.distanceMeters)}</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <AppIcon name="Clock" size={12} />
          <span>{issue.reportedAt}</span>
        </div>
        <div className="flex items-center gap-1 ml-auto font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
          <AppIcon name="ThumbsUp" size={11} />
          <span>{issue.confirmationCount || 1} confirmed</span>
        </div>
      </div>

      {/* Unique Report ID identifier */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
        <span>ID: {issue.id}</span>
        <span>Severity: {issue.severity}</span>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <button
          type="button"
          onClick={handleConfirm}
          disabled={confirmedLocally}
          className={`py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm focus-ring ${
            confirmedLocally
              ? 'bg-emerald-600 text-white opacity-95'
              : 'bg-[#102A46] text-white hover:bg-[#102A46]/90 active:scale-95'
          }`}
        >
          <AppIcon name="ThumbsUp" size={13} />
          <span>{confirmedLocally ? 'Confirmed' : 'Still Exists'}</span>
        </button>

        <button
          type="button"
          onClick={handleGetDirections}
          className="py-2 px-2.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 active:scale-95 transition-all flex items-center justify-center gap-1.5 focus-ring"
        >
          <AppIcon name="ExternalLink" size={13} />
          <span>Directions</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="py-2 px-2.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95 transition-all flex items-center justify-center gap-1.5 focus-ring"
        >
          <AppIcon name="Share2" size={13} />
          <span>{copied ? 'Copied!' : 'Share'}</span>
        </button>

        {onViewFullDetails && (
          <button
            type="button"
            onClick={() => {
              playHapticFeedback();
              onViewFullDetails(issue);
            }}
            className="py-2 px-2.5 rounded-xl text-xs font-semibold bg-slate-100 text-[#102A46] hover:bg-slate-200 active:scale-95 transition-all flex items-center justify-center gap-1.5 focus-ring"
          >
            <AppIcon name="FileText" size={13} />
            <span>Details</span>
          </button>
        )}
      </div>
    </div>
  );
};
