import React, { useState } from 'react';
import { reportService } from '../../../services/reportService';
import { StatusBadge } from '../../../components/feedback/StatusBadge';
import { OfficerReviewModal } from '../../../components/modals/OfficerReviewModal';
import { ReportDetailModal } from '../../../components/modals/ReportDetailModal';
import { AppIcon } from '../../../components/icons/AppIcon';
import { ReportItem } from '../../../types';
import { useLanguage } from '../../../localization/LanguageContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

export const ReportManagementPage: React.FC = () => {
  const { t, translateCategory, translateStatus, formatDate } = useLanguage();
  const [reports, setReports] = useState(reportService.getAllReports());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [reviewReport, setReviewReport] = useState<ReportItem | null>(null);
  const [detailReport, setDetailReport] = useState<ReportItem | null>(null);

  const refresh = () => setReports(reportService.getAllReports());

  const filtered = reports.filter((r) => {
    const matchesSearch =
      r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.category.toLowerCase().includes(search.toLowerCase()) ||
      r.location.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesType = typeFilter === 'All' || r.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#17212B]">
              {t.police.management_title}
            </h1>
            <p className="text-xs sm:text-sm text-[#667085] mt-0.5">
              {t.police.management_sub}
            </p>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="card-elevated p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1 flex items-center">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.police.search_placeholder}
              className="w-full pl-9 pr-9 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#102A46]/20 transition-all"
            />
            <AppIcon
              name="Search"
              size={16}
              className="absolute left-3 text-slate-400 pointer-events-none"
            />
            {search && (
              <button
                onClick={() => {
                  playHapticFeedback();
                  setSearch('');
                }}
                className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 active:scale-90 transition-all"
                aria-label="Clear search"
              >
                <AppIcon name="X" size={15} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full md:w-auto">
            <select
              value={typeFilter}
              onChange={(e) => {
                playHapticFeedback();
                setTypeFilter(e.target.value);
              }}
              className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus-ring"
            >
              <option value="All">{t.police.filter_all_types}</option>
              <option value="violation">{t.police.filter_violations_only}</option>
              <option value="hazard">{t.police.filter_hazards_only}</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                playHapticFeedback();
                setStatusFilter(e.target.value);
              }}
              className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus-ring"
            >
              <option value="All">{t.police.filter_all_statuses}</option>
              <option value="Pending">{translateStatus('Pending')}</option>
              <option value="Under Review">{translateStatus('Under Review')}</option>
              <option value="Verified">{translateStatus('Verified')}</option>
              <option value="Rejected">{translateStatus('Rejected')}</option>
              <option value="Resolved">{translateStatus('Resolved')}</option>
            </select>
          </div>
        </div>

        {/* Reports Content: Responsive Mobile Cards + Desktop Table */}
        {/* Mobile View: Cards (hidden on md and above) */}
        <div className="md:hidden space-y-3">
          {filtered.length > 0 ? (
            filtered.map((r) => (
              <div
                key={r.id}
                className="card-elevated p-4 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-mono font-bold text-xs text-[#102A46] bg-slate-100 px-2 py-0.5 rounded-lg">
                      {r.id}
                    </span>
                    <h3 className="font-extrabold text-sm text-[#17212B] pt-1 leading-snug">
                      {translateCategory(r.category)}
                    </h3>
                  </div>
                  <StatusBadge status={r.status} size="sm" />
                </div>

                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <AppIcon name="MapPin" size={13} className="text-[#F58220] shrink-0" />
                    <span className="truncate">{r.location}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                    <span className="capitalize font-semibold text-slate-600">
                      {r.type === 'violation' ? t.modals.traffic_violation : t.modals.road_hazard}
                    </span>
                    <span>{formatDate(r.date.split(' ')[0])}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playHapticFeedback();
                      setDetailReport(r);
                    }}
                    className="py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 active:scale-95 transition-all text-center flex items-center justify-center gap-1 focus-ring"
                  >
                    <AppIcon name="Eye" size={13} />
                    <span>{t.common.details}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playHapticFeedback();
                      setReviewReport(r);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-[#102A46] text-white text-xs font-bold hover:bg-[#1A3F66] active:scale-95 transition-all shadow-xs text-center flex items-center justify-center gap-1 focus-ring"
                  >
                    <AppIcon name="CheckCircle2" size={13} className="text-[#F58220]" />
                    <span>{t.common.action}</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
              No reports match your filters.
            </div>
          )}
        </div>

        {/* Desktop View: Table (hidden on mobile, visible on md+) */}
        <div className="hidden md:block card-elevated overflow-hidden border border-slate-200 rounded-3xl shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                <tr>
                  <th className="p-4">{t.police.th_id}</th>
                  <th className="p-4">{t.police.th_category}</th>
                  <th className="p-4">{t.police.th_type}</th>
                  <th className="p-4">{t.police.th_location}</th>
                  <th className="p-4">{t.police.th_date}</th>
                  <th className="p-4">{t.police.th_status}</th>
                  <th className="p-4 text-right">{t.police.th_actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-mono font-bold text-xs text-[#102A46]">{r.id}</td>
                    <td className="p-4 font-semibold text-slate-800">{translateCategory(r.category)}</td>
                    <td className="p-4">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 capitalize">
                        {r.type === 'violation' ? t.modals.traffic_violation : t.modals.road_hazard}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-slate-600 max-w-xs truncate">{r.location}</td>
                    <td className="p-4 text-xs text-slate-500 whitespace-nowrap">{formatDate(r.date.split(' ')[0])}</td>
                    <td className="p-4">
                      <StatusBadge status={r.status} size="sm" />
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            playHapticFeedback();
                            setDetailReport(r);
                          }}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold hover:bg-slate-100 active:scale-95 transition-all focus-ring"
                        >
                          {t.common.details}
                        </button>
                        <button
                          onClick={() => {
                            playHapticFeedback();
                            setReviewReport(r);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-[#102A46] text-white text-xs font-semibold hover:bg-[#1A3F66] active:scale-95 transition-all shadow-xs focus-ring"
                        >
                          {t.common.action}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <OfficerReviewModal
          report={reviewReport}
          onClose={() => setReviewReport(null)}
          onSuccess={refresh}
        />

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
