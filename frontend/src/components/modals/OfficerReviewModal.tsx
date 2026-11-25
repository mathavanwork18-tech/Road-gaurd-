import React, { useState, useEffect } from 'react';
import { ReportItem, ReportStatus } from '../../types';
import { reportService } from '../../services/reportService';
import { notificationService } from '../../services/notificationService';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';
import { useToast } from '../feedback/ToastContext';
import { playHapticFeedback } from '../animations/animationConfig';

interface OfficerReviewModalProps {
  report: ReportItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const OfficerReviewModal: React.FC<OfficerReviewModalProps> = ({
  report,
  onClose,
  onSuccess,
}) => {
  const { t, translateStatus } = useLanguage();
  const toast = useToast();

  const [selectedStatus, setSelectedStatus] = useState<ReportStatus>('Verified');
  const [remarks, setRemarks] = useState('');
  const [officerName, setOfficerName] = useState('Inspector R. Selvan');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playHapticFeedback();
    setIsSubmitting(true);

    setTimeout(() => {
      reportService.updateReportStatus(report.id, selectedStatus, remarks, officerName);
      notificationService.addNotification({
        title: `Official Status Update: ${report.id}`,
        message: `Report ${report.id} was marked as "${selectedStatus}" by ${officerName}.`,
        type: 'status_update',
        reportId: report.id,
      });
      setIsSubmitting(false);
      toast.success(
        `Case ${report.id} successfully updated to "${translateStatus(selectedStatus)}".`,
        t.modals.police_review_title
      );
      onSuccess();
      onClose();
    }, 400);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-md animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden animate-scale-up border border-slate-100"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-[#102A46] text-white shrink-0">
          <div className="flex items-center gap-2">
            <AppIcon name="Shield" size={20} className="text-[#F58220]" />
            <div>
              <h3 className="text-base font-bold">{t.modals.police_review_title}</h3>
              <span className="text-xs text-slate-300 font-mono">{t.modals.case_label}: {report.id}</span>
            </div>
          </div>
          <button
            onClick={() => {
              playHapticFeedback();
              onClose();
            }}
            className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all focus-ring"
            aria-label={t.common.close}
          >
            <AppIcon name="X" size={20} />
          </button>
        </div>

        {/* Form Body with Smooth Mobile Overflow Scroll */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
              {t.modals.select_status_label}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Verified', 'Rejected', 'Under Review', 'Resolved'] as ReportStatus[]).map((st) => (
                <button
                  type="button"
                  key={st}
                  onClick={() => {
                    playHapticFeedback();
                    setSelectedStatus(st);
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all duration-150 active:scale-95 focus-ring ${
                    selectedStatus === st
                      ? 'border-[#102A46] bg-[#102A46] text-white shadow-md'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {translateStatus(st)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
              {t.modals.reviewing_officer_label}
            </label>
            <input
              type="text"
              value={officerName}
              onChange={(e) => setOfficerName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#102A46]/20 transition-all"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
              {t.modals.official_obs_label}
            </label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={t.modals.obs_placeholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#102A46]/20 transition-all"
              required
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] leading-relaxed">
            {t.modals.demo_action_note}
          </div>

          {/* Footer Buttons with full-width mobile tap targets */}
          <div className="pt-2 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                playHapticFeedback();
                onClose();
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 active:scale-95 transition-all text-center justify-center flex items-center"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#078A32] hover:bg-[#0AAB3E] active:scale-95 transition-all shadow-md flex items-center justify-center gap-1.5 focus-ring"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <AppIcon name="Check" size={16} />
              )}
              <span>{t.modals.commit_action}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
