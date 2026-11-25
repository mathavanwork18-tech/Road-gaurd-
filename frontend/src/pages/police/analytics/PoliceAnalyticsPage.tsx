import React from 'react';
import { reportService } from '../../../services/reportService';
import { StatCard } from '../../../components/cards/StatCard';
import { AppIcon } from '../../../components/icons/AppIcon';
import { useLanguage } from '../../../localization/LanguageContext';
import { PageTransition } from '../../../components/animations/PageTransition';

export const PoliceAnalyticsPage: React.FC = () => {
  const { t, translateCategory } = useLanguage();
  const reports = reportService.getAllReports();

  const violations = reports.filter((r) => r.type === 'violation');
  const hazards = reports.filter((r) => r.type === 'hazard');

  const categoryCounts: Record<string, number> = {};
  violations.forEach((v) => {
    categoryCounts[v.category] = (categoryCounts[v.category] || 0) + 1;
  });

  const hazardCounts: Record<string, number> = {};
  hazards.forEach((h) => {
    hazardCounts[h.category] = (hazardCounts[h.category] || 0) + 1;
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17212B]">
            {t.police.analytics_title}
          </h1>
          <p className="text-xs sm:text-sm text-[#667085] mt-0.5">
            {t.police.analytics_sub}
          </p>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label={t.police.stat_violations_logged} value={violations.length} icon="AlertTriangle" color="navy" />
          <StatCard label={t.police.stat_hazard_notifs} value={hazards.length} icon="Construction" color="orange" />
          <StatCard label={t.police.stat_patrol} value="84.2%" icon="ShieldCheck" color="green" trend={t.police.stat_patrol_trend} />
          <StatCard label={t.police.stat_resolution_time} value="3.8 hrs" icon="Clock" color="navy" />
        </div>

        {/* Analytics Charts & Bars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Violation Categories Breakdown */}
          <div className="card-elevated p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#17212B] flex items-center gap-2">
                <AppIcon name="BarChart" size={18} className="text-[#102A46]" />
                <span>{t.police.chart_violation_title}</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">{t.police.ledger_badge}</span>
            </div>

            <div className="space-y-3 pt-2">
              {Object.entries(categoryCounts).map(([cat, count]) => {
                const pct = Math.round((count / (violations.length || 1)) * 100);
                return (
                  <div key={cat} className="space-y-1 group">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span className="group-hover:text-[#102A46] transition-colors">{translateCategory(cat)}</span>
                      <span className="font-mono">{count} {t.police.cases_count} ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#102A46] rounded-full transition-all duration-300 group-hover:bg-[#1A3F66]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hazard Breakdown */}
          <div className="card-elevated p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#17212B] flex items-center gap-2">
                <AppIcon name="AlertOctagon" size={18} className="text-[#F58220]" />
                <span>{t.police.chart_hazard_title}</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">{t.police.municipal_badge}</span>
            </div>

            <div className="space-y-3 pt-2">
              {Object.entries(hazardCounts).map(([cat, count]) => {
                const pct = Math.round((count / (hazards.length || 1)) * 100);
                return (
                  <div key={cat} className="space-y-1 group">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span className="group-hover:text-[#F58220] transition-colors">{translateCategory(cat)}</span>
                      <span className="font-mono">{count} {t.police.alerts_count} ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#F58220] rounded-full transition-all duration-300 group-hover:bg-[#FFA048]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
