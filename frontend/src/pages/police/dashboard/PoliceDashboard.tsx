import React, { useState } from 'react';
import { reportService } from '../../../services/reportService';
import { StatCard } from '../../../components/cards/StatCard';
import { StatusBadge } from '../../../components/feedback/StatusBadge';
import { OfficerReviewModal } from '../../../components/modals/OfficerReviewModal';
import { ReportDetailModal } from '../../../components/modals/ReportDetailModal';
import { RoadIntelligenceSection } from '../../../components/intelligence/RoadIntelligenceSection';
import { AppIcon } from '../../../components/icons/AppIcon';
import { ReportItem } from '../../../types';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../localization/LanguageContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

export const PoliceDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t, translateCategory } = useLanguage();
  const [reports, setReports] = useState(reportService.getAllReports());
  const [reviewReport, setReviewReport] = useState<ReportItem | null>(null);
  const [detailReport, setDetailReport] = useState<ReportItem | null>(null);

  const totalReports = reports.length;
  const pendingCount = reports.filter((r) => r.status === 'Pending' || r.status === 'Under Review').length;
  const verifiedCount = reports.filter((r) => r.status === 'Verified').length;
  const resolvedCount = reports.filter((r) => r.status === 'Resolved').length;

  const refreshData = () => {
    setReports(reportService.getAllReports());
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#102A46] text-white flex items-center justify-center font-bold shadow-sm">
              <AppIcon name="Shield" size={24} className="text-[#F58220]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#17212B]">
                {t.police.command_title}
              </h1>
              <p className="text-xs text-[#667085]">
                {t.police.command_sub}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 pt-2 sm:pt-0">
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/police/report-management');
              }}
              className="btn-base px-3 sm:px-4 py-2.5 sm:py-2 bg-[#102A46] text-white text-xs font-semibold rounded-xl active-press shadow-sm focus-ring flex items-center justify-center gap-1.5"
            >
              <AppIcon name="ListFilter" size={14} />
              <span>{t.police.full_queue_btn}</span>
            </button>
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/police/analytics');
              }}
              className="btn-base px-3 sm:px-4 py-2.5 sm:py-2 bg-[#078A32] text-white text-xs font-semibold rounded-xl active-press shadow-sm focus-ring flex items-center justify-center gap-1.5"
            >
              <AppIcon name="BarChart3" size={14} />
              <span>{t.police.safety_analytics_btn}</span>
            </button>
          </div>
        </div>

        {/* Live Operational Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard label={t.police.stat_received} value={totalReports} icon="Inbox" color="navy" />
          <StatCard label={t.police.stat_pending} value={pendingCount} icon="Clock" color="orange" trend={t.police.high_priority_badge} />
          <StatCard label={t.police.stat_verified} value={verifiedCount} icon="CheckCircle" color="green" />
          <StatCard label={t.police.stat_resolved} value={resolvedCount} icon="ShieldCheck" color="navy" />
        </div>

        {/* Road Safety Intelligence & Hotspots Section */}
        <RoadIntelligenceSection />

        {/* Evidence Verification Action Queue */}
        <div className="card-elevated p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#17212B] flex items-center gap-2">
                <AppIcon name="FileCheck" size={20} className="text-[#102A46]" />
                <span>{t.police.queue_title}</span>
              </h2>
              <p className="text-xs text-[#667085]">
                {t.police.queue_sub}
              </p>
            </div>
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/police/report-management');
              }}
              className="text-xs font-semibold text-[#102A46] hover:underline focus-ring rounded-lg p-1"
            >
              {t.police.view_all_count} ({reports.length})
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {reports.slice(0, 5).map((r) => (
              <div
                key={r.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/80 p-2 rounded-2xl transition-all"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {r.evidenceUrl ? (
                    <img
                      src={r.evidenceUrl}
                      alt=""
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 bg-slate-100 border border-slate-200"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0 text-slate-400">
                      <AppIcon name="File" size={24} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-[#102A46]">{r.id}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-700">
                        {r.type === 'violation' ? t.modals.traffic_violation : t.modals.road_hazard}
                      </span>
                      <StatusBadge status={r.status} size="sm" />
                    </div>
                    <h3 className="font-bold text-sm text-[#17212B] truncate">{translateCategory(r.category)}</h3>
                    <p className="text-xs text-[#667085] truncate mt-0.5">{r.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <button
                    onClick={() => {
                      playHapticFeedback();
                      setDetailReport(r);
                    }}
                    className="flex-1 sm:flex-initial px-3.5 py-2 sm:py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 active:scale-95 transition-all focus-ring text-center"
                  >
                    {t.police.view_details}
                  </button>
                  <button
                    onClick={() => {
                      playHapticFeedback();
                      setReviewReport(r);
                    }}
                    className="flex-1 sm:flex-initial px-3.5 py-2 sm:py-1.5 rounded-xl bg-[#102A46] text-white text-xs font-semibold hover:bg-[#1A3F66] active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm focus-ring"
                  >
                    <AppIcon name="Edit3" size={13} />
                    <span>{t.police.review_verify}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Review Modal */}
        <OfficerReviewModal
          report={reviewReport}
          onClose={() => setReviewReport(null)}
          onSuccess={refreshData}
        />

        {/* Detail Modal */}
        <ReportDetailModal
          report={detailReport}
          onClose={() => setDetailReport(null)}
          isPoliceView={true}
          onPoliceAction={() => {
            setReviewReport(detailReport);
            setDetailReport(null);
          }}
        />
      </div>
    </PageTransition>
  );
};
