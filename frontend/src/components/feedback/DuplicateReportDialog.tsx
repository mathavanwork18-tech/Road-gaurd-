import React from 'react';
import { AppIcon } from '../icons/AppIcon';
import { ReportItem } from '../../types';
import { playHapticFeedback } from '../animations/animationConfig';
import { useLanguage } from '../../localization/LanguageContext';

interface DuplicateReportDialogProps {
  matchingReports: { report: ReportItem; distanceMeters: number; reason: string }[];
  onContinue: () => void;
  onCancel: () => void;
  onViewReport: (report: ReportItem) => void;
}

export const DuplicateReportDialog: React.FC<DuplicateReportDialogProps> = ({
  matchingReports,
  onContinue,
  onCancel,
  onViewReport,
}) => {
  const { t, translateCategory } = useLanguage();

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-check">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <AppIcon name="AlertTriangle" size={22} />
          </div>
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-[#17212B]">
              Similar Hazards Reported Nearby
            </h3>
            <p className="text-xs text-[#667085] mt-0.5">
              We found active reports in this exact vicinity. Please check if your hazard is already logged.
            </p>
          </div>
        </div>

        {/* Existing reports list */}
        <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
          {matchingReports.map(({ report, distanceMeters }) => (
            <div
              key={report.id}
              className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#102A46]">{translateCategory(report.category)}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-semibold">
                    {report.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 truncate">{report.location}</p>
                <p className="text-[10px] text-amber-800 font-medium">
                  Approx. {distanceMeters}m away from your location
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  playHapticFeedback();
                  onViewReport(report);
                }}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 rounded-xl text-xs font-semibold whitespace-nowrap active:scale-95 transition-all shadow-xs"
              >
                View
              </button>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2 justify-end">
          <button
            type="button"
            onClick={() => {
              playHapticFeedback();
              onCancel();
            }}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all active:scale-95"
          >
            Review Details
          </button>
          <button
            type="button"
            onClick={() => {
              playHapticFeedback();
              onContinue();
            }}
            className="px-4 py-2.5 rounded-xl bg-[#102A46] hover:bg-[#1A3F66] text-white text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            Submit As Separate Hazard
          </button>
        </div>
      </div>
    </div>
  );
};
