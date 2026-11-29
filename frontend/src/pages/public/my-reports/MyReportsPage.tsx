import React, { useState, useEffect } from 'react';
import { reportService } from '../../../services/reportService';
import { draftService, ReportDraft } from '../../../services/drafts/draftService';
import { ReportCard } from '../../../components/cards/ReportCard';
import { ReportDetailModal } from '../../../components/modals/ReportDetailModal';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { AppIcon } from '../../../components/icons/AppIcon';
import { ReportItem } from '../../../types';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../localization/LanguageContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

export const MyReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, translateStatus } = useLanguage();
  const reports = reportService.getAllReports();

  const [activeTab, setActiveTab] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [drafts, setDrafts] = useState<ReportDraft[]>(draftService.getAllDrafts());
  const [displayCount, setDisplayCount] = useState<number>(12);

  // Reset pagination when filter or search changes
  useEffect(() => {
    setDisplayCount(12);
  }, [activeTab, searchQuery]);

  const handleResumeDraft = (draft: ReportDraft) => {
    playHapticFeedback();
    navigate(draft.type === 'violation' ? '/report-violation' : '/report-hazard');
  };

  const handleDeleteDraft = (draft: ReportDraft) => {
    playHapticFeedback();
    draftService.deleteDraft(draft.type);
    setDrafts(draftService.getAllDrafts());
  };

  const rawTabs = ['All', 'Pending', 'Under Review', 'Verified', 'Rejected', 'Resolved'];

  const filteredReports = reports.filter((r) => {
    const matchesTab = activeTab === 'All' || r.status === activeTab;
    const matchesSearch =
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#17212B]">{t.my_reports.title}</h1>
            <p className="text-xs sm:text-sm text-[#667085] mt-0.5">
              {t.my_reports.subtitle}
            </p>
          </div>
          <button
            onClick={() => {
              playHapticFeedback();
              navigate('/report-violation');
            }}
            className="btn-base px-4 py-2 bg-[#102A46] text-white rounded-xl text-xs sm:text-sm font-semibold active-press self-start sm:self-auto shadow-sm focus-ring"
          >
            <AppIcon name="Plus" size={16} />
            <span>{t.my_reports.new_report}</span>
          </button>
        </div>

        {/* Saved Drafts Bar */}
        {drafts.length > 0 && (
          <div className="p-4 bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-slate-100 rounded-2xl border border-amber-200/80 space-y-3">
            <div className="flex items-center gap-2">
              <AppIcon name="Save" size={16} className="text-[#F58220]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#102A46]">
                Unsubmitted Drafts ({drafts.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {drafts.map((d) => (
                <div
                  key={d.id}
                  className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#102A46] capitalize">{d.type} Report: {d.category}</p>
                    <p className="text-[11px] text-slate-500 truncate">{d.location || 'Location not specified'}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleResumeDraft(d)}
                      className="px-2.5 py-1.5 bg-[#102A46] text-white rounded-lg font-semibold hover:bg-[#1A3F66] transition-all"
                    >
                      Resume
                    </button>
                    <button
                      onClick={() => handleDeleteDraft(d)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all"
                      title="Discard Draft"
                    >
                      <AppIcon name="Trash2" size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search and Tabs */}
        <div className="space-y-3">
          {/* Search with functional Clear (X) button */}
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.my_reports.search_placeholder}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#102A46]/20 transition-all"
            />
            <AppIcon
              name="Search"
              size={18}
              className="absolute left-3 text-slate-400 pointer-events-none"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  playHapticFeedback();
                  setSearchQuery('');
                }}
                className="absolute right-3 p-1 rounded-md text-slate-400 hover:text-slate-700 active:scale-90 transition-all"
                aria-label="Clear search"
              >
                <AppIcon name="X" size={15} />
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {rawTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  playHapticFeedback();
                  setActiveTab(tab);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 active:scale-95 focus-ring ${
                  activeTab === tab
                    ? 'bg-[#102A46] text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab === 'All' ? t.common.all : translateStatus(tab)}
              </button>
            ))}
          </div>
        </div>

        {/* Reports Grid with Bounded Pagination */}
        {filteredReports.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[#667085] px-1">
              <span>
                Showing {Math.min(displayCount, filteredReports.length)} of {filteredReports.length} reports
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredReports.slice(0, displayCount).map((report) => (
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
            {displayCount < filteredReports.length && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={() => {
                    playHapticFeedback();
                    setDisplayCount((prev) => prev + 12);
                  }}
                  className="btn-base px-6 py-2.5 bg-white border border-slate-300 hover:border-slate-400 text-[#102A46] rounded-xl text-xs sm:text-sm font-semibold shadow-sm focus-ring active-press"
                >
                  Load More Reports ({filteredReports.length - displayCount} remaining)
                </button>
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title={t.my_reports.empty_title}
            description={
              searchQuery
                ? t.my_reports.empty_search_desc
                : t.my_reports.empty_desc
            }
            icon="FileQuestion"
            actionLabel={t.my_reports.file_new_report}
            onAction={() => {
              playHapticFeedback();
              navigate('/report-violation');
            }}
          />
        )}

        {/* Detail Modal */}
        <ReportDetailModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
        />
      </div>
    </PageTransition>
  );
};
