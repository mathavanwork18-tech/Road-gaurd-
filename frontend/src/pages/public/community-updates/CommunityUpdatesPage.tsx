import React, { useState } from 'react';
import { hazardService } from '../../../services/hazardService';
import { HazardCard } from '../../../components/cards/HazardCard';
import { ReportDetailModal } from '../../../components/modals/ReportDetailModal';
import { AppIcon } from '../../../components/icons/AppIcon';
import { ReportItem } from '../../../types';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../localization/LanguageContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

export const CommunityUpdatesPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const hazards = hazardService.getApprovedPublicHazards();
  const [selectedHazard, setSelectedHazard] = useState<ReportItem | null>(null);

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2 border border-emerald-200 shadow-xs">
              <AppIcon name="ShieldCheck" size={13} /> {t.community.badge}
            </div>
            <h1 className="text-2xl font-extrabold text-[#17212B]">
              {t.community.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#667085] mt-1 max-w-2xl leading-relaxed">
              {t.community.description}
            </p>
          </div>
          <button
            onClick={() => {
              playHapticFeedback();
              navigate('/risk-map');
            }}
            className="btn-base px-4 py-2 bg-[#078A32] text-white rounded-xl text-xs sm:text-sm font-semibold active-press self-start sm:self-auto shadow-sm focus-ring"
          >
            <AppIcon name="Map" size={16} />
            <span>{t.community.interactive_map}</span>
          </button>
        </div>

        {/* Alert Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {hazards.map((hazard) => (
            <HazardCard
              key={hazard.id}
              hazard={hazard}
              onClick={() => {
                playHapticFeedback();
                setSelectedHazard(hazard);
              }}
            />
          ))}
        </div>

        <ReportDetailModal
          report={selectedHazard}
          onClose={() => setSelectedHazard(null)}
        />
      </div>
    </PageTransition>
  );
};
