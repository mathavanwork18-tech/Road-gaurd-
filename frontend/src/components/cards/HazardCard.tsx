import React from 'react';
import { ReportItem } from '../../types';
import { StatusBadge } from '../feedback/StatusBadge';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';

interface HazardCardProps {
  hazard: ReportItem;
  onClick?: () => void;
}

export const HazardCard: React.FC<HazardCardProps> = ({ hazard, onClick }) => {
  const { t, translateCategory, translateSeverity, formatDate } = useLanguage();

  return (
    <div
      onClick={onClick}
      className="card-elevated p-4 md:p-5 cursor-pointer relative overflow-hidden group border-l-4 border-l-[#F58220] flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#F58220] animate-pulse" />
            <span className="font-semibold text-xs text-[#F58220] uppercase tracking-wider">
              {translateSeverity(hazard.severity || 'Medium')} {t.common.hazard_label}
            </span>
          </div>
          <StatusBadge status={hazard.status} size="sm" />
        </div>

        <h3 className="font-bold text-base text-[#17212B] group-hover:text-[#102A46] transition-colors">
          {translateCategory(hazard.category)}
        </h3>

        <p className="text-xs md:text-sm text-[#667085] mt-1.5 line-clamp-2">
          {hazard.description}
        </p>

        {hazard.evidenceUrl && (
          <div className="mt-3 relative w-full h-36 rounded-xl overflow-hidden bg-slate-100">
            <img
              src={hazard.evidenceUrl}
              alt="Hazard photo"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            <span className="absolute bottom-2 left-2 text-[10px] bg-black/60 text-white font-medium px-2 py-0.5 rounded backdrop-blur-sm flex items-center gap-1">
              <AppIcon name="Eye" size={10} /> {t.common.public_hazard_notice}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#667085]">
        <div className="flex items-center gap-1 truncate max-w-[75%]">
          <AppIcon name="MapPin" size={13} className="text-[#078A32] shrink-0" />
          <span className="truncate">{hazard.location}</span>
        </div>
        <span>{formatDate(hazard.date)}</span>
      </div>
    </div>
  );
};
