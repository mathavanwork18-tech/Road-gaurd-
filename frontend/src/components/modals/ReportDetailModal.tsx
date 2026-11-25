import React, { useEffect } from 'react';
import { ReportItem } from '../../types';
import { StatusBadge } from '../feedback/StatusBadge';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';
import { playHapticFeedback } from '../animations/animationConfig';

interface ReportDetailModalProps {
  report: ReportItem | null;
  onClose: () => void;
  onPoliceAction?: () => void;
  isPoliceView?: boolean;
}

export const ReportDetailModal: React.FC<ReportDetailModalProps> = ({
  report,
  onClose,
  onPoliceAction,
  isPoliceView = false,
}) => {
  const { t, translateCategory, translateStatus, formatDate } = useLanguage();

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (report) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [report, onClose]);

  if (!report) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-scale-up border border-slate-100"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-[#102A46] text-white">
              {report.id}
            </span>
            <StatusBadge status={report.status} />
          </div>
          <button
            onClick={() => {
              playHapticFeedback();
              onClose();
            }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 active:scale-95 transition-all focus-ring"
            aria-label={t.common.close}
          >
            <AppIcon name="X" size={20} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Title & Category */}
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#F58220]">
              {report.type === 'violation' ? t.modals.traffic_violation : t.modals.road_hazard}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#17212B] mt-1">
              {translateCategory(report.category)}
            </h2>
            <div className="flex items-center gap-2 text-xs text-[#667085] mt-1.5">
              <AppIcon name="Clock" size={13} />
              <span>{t.modals.reported_on}: {formatDate(report.date)}</span>
            </div>
          </div>

          {/* Location */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#F58220]/10 text-[#F58220] shrink-0 mt-0.5 shadow-xs">
              <AppIcon name="MapPin" size={18} />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-700">{t.modals.location_details}</span>
              <p className="text-sm font-medium text-slate-900 mt-0.5">{report.location}</p>
              {report.coordinates && (
                <span className="text-[11px] font-mono text-slate-500 block mt-0.5">
                  {t.common.coordinates}: {report.coordinates.lat.toFixed(4)}° N, {report.coordinates.lng.toFixed(4)}° E
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#667085] mb-1.5">
              {t.modals.citizen_description}
            </h4>
            <p className="text-sm text-slate-800 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              {report.description}
            </p>
          </div>

          {/* Evidence Preview */}
          {report.evidenceUrl && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                  {t.modals.attached_evidence}
                </h4>
                <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <AppIcon name="Lock" size={11} />
                  {report.type === 'violation' ? t.modals.protected_evidence : t.modals.public_hazard_media}
                </span>
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-black/5 max-h-72 flex items-center justify-center">
                <img
                  src={report.evidenceUrl}
                  alt={report.category}
                  className="max-h-72 w-full object-contain"
                />
              </div>
            </div>
          )}

          {/* Officer Remarks if present */}
          {report.officerRemarks && (
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950">
              <div className="flex items-center gap-2 mb-1">
                <AppIcon name="ShieldCheck" size={16} className="text-blue-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  {t.modals.official_remarks}
                </span>
              </div>
              <p className="text-sm leading-relaxed">{report.officerRemarks}</p>
              {report.assignedOfficer && (
                <span className="text-[11px] font-medium text-blue-600 mt-2 block">
                  {t.modals.logged_by}: {report.assignedOfficer}
                </span>
              )}
            </div>
          )}

          {/* Tracking Timeline */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#667085] mb-3">
              {t.modals.timeline_title}
            </h4>
            <div className="relative pl-6 space-y-4 border-l-2 border-slate-200">
              {report.timeline.map((step, idx) => (
                <div key={idx} className="relative group">
                  <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-[#102A46] border-2 border-white ring-2 ring-slate-200 group-hover:scale-125 transition-transform" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#17212B]">{translateStatus(step.status)}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{formatDate(step.timestamp)}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{step.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 bg-slate-50/80">
          <button
            onClick={() => {
              playHapticFeedback();
              onClose();
            }}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200 active:scale-95 transition-all focus-ring text-center justify-center flex items-center"
          >
            {t.common.close}
          </button>
          {isPoliceView && onPoliceAction && (
            <button
              onClick={() => {
                playHapticFeedback();
                onPoliceAction();
                onClose();
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#102A46] hover:bg-[#1A3F66] active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm focus-ring"
            >
              <AppIcon name="CheckSquare" size={16} />
              <span>{t.modals.take_police_action}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
