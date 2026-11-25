import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppIcon } from '../../../components/icons/AppIcon';
import { ReportCard } from '../../../components/cards/ReportCard';
import { HazardCard } from '../../../components/cards/HazardCard';
import { StatCard } from '../../../components/cards/StatCard';
import { ReportDetailModal } from '../../../components/modals/ReportDetailModal';
import { reportService } from '../../../services/reportService';
import { hazardService } from '../../../services/hazardService';
import { useLanguage } from '../../../localization/LanguageContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { ReportItem } from '../../../types';

export const PublicDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const reports = reportService.getAllReports();
  const hazards = hazardService.getApprovedPublicHazards();

  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);

  const violationCount = reports.filter((r) => r.type === 'violation').length;
  const hazardCount = reports.filter((r) => r.type === 'hazard').length;
  const verifiedCount = reports.filter((r) => r.status === 'Verified' || r.status === 'Resolved').length;

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#102A46] via-[#1A3F66] to-[#0D2238] p-6 sm:p-8 text-white shadow-card">
          <div className="relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#FFA048] text-xs font-bold uppercase tracking-wider mb-3">
              <AppIcon name="Shield" size={13} /> {t.tagline}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.dashboard.welcome_user}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 mt-2 leading-relaxed">
              {t.dashboard.subtitle}
            </p>
          </div>

          {/* Decorative background logo imprint */}
          <div className="absolute right-4 -bottom-6 opacity-10 pointer-events-none hidden sm:block">
            <img src="/logo/roadguard-logo.jpg" alt="" className="w-56 h-auto" />
          </div>
        </div>

        {/* Quick Action Cards (High Priority Touch Targets for Mobile) */}
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#17212B] mb-3 flex items-center gap-2">
            <AppIcon name="Zap" size={18} className="text-[#F58220]" />
            <span>{t.dashboard.quick_actions}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Action 1: Report Violation */}
            <div
              onClick={() => {
                playHapticFeedback();
                navigate('/report-violation');
              }}
              className="card-elevated p-5 sm:p-6 cursor-pointer bg-gradient-to-br from-white to-[#F0F5FA] border-2 border-transparent hover:border-[#102A46] group transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] focus-ring"
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/report-violation');
                }
              }}
            >
              <div className="w-12 h-12 rounded-2xl bg-[#102A46] text-white flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-md transition-all shadow-sm">
                <AppIcon name="AlertTriangle" size={24} />
              </div>
              <h3 className="text-lg font-bold text-[#102A46] group-hover:text-[#1A3F66] transition-colors">
                {t.nav.report_violation}
              </h3>
              <p className="text-xs sm:text-sm text-[#667085] mt-1.5 leading-relaxed">
                {t.dashboard.report_violation_desc}
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#102A46]">
                <span>{t.dashboard.report_now}</span>
                <AppIcon name="ArrowRight" size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Action 2: Report Hazard */}
            <div
              onClick={() => {
                playHapticFeedback();
                navigate('/report-hazard');
              }}
              className="card-elevated p-5 sm:p-6 cursor-pointer bg-gradient-to-br from-white to-[#FFF8F2] border-2 border-transparent hover:border-[#F58220] group transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] focus-ring"
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/report-hazard');
                }
              }}
            >
              <div className="w-12 h-12 rounded-2xl bg-[#F58220] text-white flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-md transition-all shadow-sm">
                <AppIcon name="AlertOctagon" size={24} />
              </div>
              <h3 className="text-lg font-bold text-[#F58220] group-hover:text-[#D36A11] transition-colors">
                {t.nav.report_hazard}
              </h3>
              <p className="text-xs sm:text-sm text-[#667085] mt-1.5 leading-relaxed">
                {t.dashboard.report_hazard_desc}
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#F58220]">
                <span>{t.dashboard.alert_community}</span>
                <AppIcon name="ArrowRight" size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>

        {/* Overview Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard label={t.dashboard.stat_violations} value={violationCount} icon="Car" color="navy" />
          <StatCard label={t.dashboard.stat_hazards} value={hazardCount} icon="Construction" color="orange" />
          <StatCard label={t.dashboard.stat_verified} value={verifiedCount} icon="ShieldCheck" color="green" trend={t.dashboard.trend_resolved} />
          <StatCard
            label={t.dashboard.stat_hotspots}
            value={hazards.length}
            icon="MapPin"
            color="navy"
            trend={t.dashboard.trend_live}
          />
        </div>

        {/* Recent Community Hazard Alerts */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base sm:text-lg font-bold text-[#17212B] flex items-center gap-2">
              <AppIcon name="Radio" size={18} className="text-[#078A32]" />
              <span>{t.dashboard.nearby_hazards}</span>
            </h2>
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/community-updates');
              }}
              className="text-xs font-semibold text-[#102A46] hover:underline p-1 focus-ring rounded-lg"
            >
              {t.dashboard.view_all}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {hazards.slice(0, 3).map((hazard) => (
              <HazardCard
                key={hazard.id}
                hazard={hazard}
                onClick={() => {
                  playHapticFeedback();
                  setSelectedReport(hazard);
                }}
              />
            ))}
          </div>
        </div>

        {/* Citizen's Recent Activity */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base sm:text-lg font-bold text-[#17212B] flex items-center gap-2">
              <AppIcon name="FileText" size={18} className="text-[#102A46]" />
              <span>{t.dashboard.recent_activity}</span>
            </h2>
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/my-reports');
              }}
              className="text-xs font-semibold text-[#102A46] hover:underline p-1 focus-ring rounded-lg"
            >
              {t.dashboard.view_all}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.slice(0, 3).map((report) => (
              <ReportCard
                key={report.id}
                report={report}
                onClick={() => {
                  playHapticFeedback();
                  setSelectedReport(report);
                }}
              />
            ))}
          </div>
        </div>

        {/* Detail Modal */}
        <ReportDetailModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
        />
      </div>
    </PageTransition>
  );
};
