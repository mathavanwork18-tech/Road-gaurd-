import React from 'react';
import { ReportItem } from '../../types';
import { StatusBadge } from '../feedback/StatusBadge';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';

interface ReportCardProps {
  report: ReportItem;
  onClick?: () => void;
  showEvidencePreview?: boolean;
}

export const ReportCard: React.FC<ReportCardProps> = ({
  report,
  onClick,
  showEvidencePreview = true,
}) => {
  const { t, translateCategory, formatDate } = useLanguage();

  return (
    <div
      onClick={onClick}
      className="card-elevated p-4 md:p-5 cursor-pointer relative overflow-hidden group flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#F1F5F9] text-[#102A46]">
            {report.id}
          </span>
          <StatusBadge status={report.status} size="sm" />
        </div>

        <h3 className="font-bold text-base text-[#17212B] group-hover:text-[#102A46] transition-colors line-clamp-1">
          {translateCategory(report.category)}
        </h3>

        <p className="text-xs md:text-sm text-[#667085] mt-1 line-clamp-2">
          {report.description}
        </p>

        {showEvidencePreview && report.evidenceUrl && (
          <div className="mt-3 relative w-full h-32 rounded-lg overflow-hidden bg-slate-100">
            <img
              src={report.evidenceUrl}
              alt="Evidence thumbnail"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            <span className="absolute bottom-1.5 right-1.5 text-[10px] bg-black/70 text-white font-medium px-2 py-0.5 rounded backdrop-blur-sm flex items-center gap-1">
              <AppIcon name="Shield" size={10} /> {t.common.private_evidence}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#667085]">
        <div className="flex items-center gap-1 truncate max-w-[70%]">
          <AppIcon name="MapPin" size={12} className="text-[#F58220] shrink-0" />
          <span className="truncate">{report.location}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <AppIcon name="Clock" size={12} />
          <span>{formatDate(report.date)}</span>
        </div>
      </div>
    </div>
  );
};
