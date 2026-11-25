import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';
import { playHapticFeedback } from '../animations/animationConfig';

export const MobileNavigation: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // Close on Escape key & lock scroll when sheet is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSheetOpen(false);
    };

    if (isSheetOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSheetOpen]);

  const handleSelectOption = (route: string) => {
    playHapticFeedback();
    setIsSheetOpen(false);
    navigate(route);
  };

  const navItems = [
    { to: '/dashboard', label: t.nav.home, icon: 'Home' },
    { to: '/risk-map', label: t.nav.risk_map, icon: 'Map' },
    // Report is rendered centrally between item 2 and item 3
    { to: '/my-reports', label: t.nav.my_reports, icon: 'FileText' },
    { to: '/profile', label: t.nav.profile_short || 'Profile', icon: 'User' },
  ];

  return (
    <>
      {/* Redesigned 5-Item Bottom Navigation */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_16px_rgba(16,42,70,0.06)] lg:hidden safe-bottom transition-all"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1 items-center">
          {/* 1. Home */}
          <NavLink
            to={navItems[0].to}
            onClick={() => playHapticFeedback()}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 relative transition-all duration-150 py-1.5 focus-ring rounded-xl active:scale-95 ${
                isActive ? 'text-[#102A46] font-bold' : 'text-[#667085] hover:text-[#102A46]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <AppIcon
                  name={navItems[0].icon}
                  size={22}
                  className={`transition-colors duration-150 ${isActive ? 'text-[#102A46]' : 'text-[#667085]'}`}
                />
                <span className="text-[10px] sm:text-[11px] tracking-tight leading-none text-center max-w-[68px] truncate transition-colors">
                  {navItems[0].label}
                </span>
                {isActive && (
                  <span className="absolute bottom-1 w-4 h-1 rounded-full bg-[#102A46] transition-all" />
                )}
              </>
            )}
          </NavLink>

          {/* 2. Risk Map */}
          <NavLink
            to={navItems[1].to}
            onClick={() => playHapticFeedback()}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 relative transition-all duration-150 py-1.5 focus-ring rounded-xl active:scale-95 ${
                isActive ? 'text-[#102A46] font-bold' : 'text-[#667085] hover:text-[#102A46]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <AppIcon
                  name={navItems[1].icon}
                  size={22}
                  className={`transition-colors duration-150 ${isActive ? 'text-[#102A46]' : 'text-[#667085]'}`}
                />
                <span className="text-[10px] sm:text-[11px] tracking-tight leading-none text-center max-w-[68px] truncate transition-colors">
                  {navItems[1].label}
                </span>
                {isActive && (
                  <span className="absolute bottom-1 w-4 h-1 rounded-full bg-[#102A46] transition-all" />
                )}
              </>
            )}
          </NavLink>

          {/* 3. Central Report Button (RoadGuard Orange #F58220) */}
          <button
            type="button"
            onClick={() => {
              playHapticFeedback();
              setIsSheetOpen(!isSheetOpen);
            }}
            aria-expanded={isSheetOpen}
            aria-haspopup="dialog"
            aria-controls="report-action-sheet"
            aria-label={t.nav.report}
            className="flex flex-col items-center justify-center gap-0.5 focus-ring rounded-xl active:scale-95 transition-all group"
          >
            <div
              className={`w-11 h-11 rounded-2xl bg-[#F58220] hover:bg-[#FFA048] text-white flex items-center justify-center shadow-md shadow-orange-500/25 border-2 border-white transition-transform duration-200 -mt-3.5 ${
                isSheetOpen ? 'rotate-45 bg-[#D36A11]' : 'group-hover:scale-105'
              }`}
            >
              <AppIcon name="Plus" size={22} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="text-[10px] sm:text-[11px] font-bold text-[#F58220] tracking-tight leading-none text-center">
              {t.nav.report}
            </span>
          </button>

          {/* 4. My Reports */}
          <NavLink
            to={navItems[2].to}
            onClick={() => playHapticFeedback()}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 relative transition-all duration-150 py-1.5 focus-ring rounded-xl active:scale-95 ${
                isActive ? 'text-[#102A46] font-bold' : 'text-[#667085] hover:text-[#102A46]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <AppIcon
                  name={navItems[2].icon}
                  size={22}
                  className={`transition-colors duration-150 ${isActive ? 'text-[#102A46]' : 'text-[#667085]'}`}
                />
                <span className="text-[10px] sm:text-[11px] tracking-tight leading-none text-center max-w-[68px] truncate transition-colors">
                  {navItems[2].label}
                </span>
                {isActive && (
                  <span className="absolute bottom-1 w-4 h-1 rounded-full bg-[#102A46] transition-all" />
                )}
              </>
            )}
          </NavLink>

          {/* 5. Profile */}
          <NavLink
            to={navItems[3].to}
            onClick={() => playHapticFeedback()}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 relative transition-all duration-150 py-1.5 focus-ring rounded-xl active:scale-95 ${
                isActive ? 'text-[#102A46] font-bold' : 'text-[#667085] hover:text-[#102A46]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <AppIcon
                  name={navItems[3].icon}
                  size={22}
                  className={`transition-colors duration-150 ${isActive ? 'text-[#102A46]' : 'text-[#667085]'}`}
                />
                <span className="text-[10px] sm:text-[11px] tracking-tight leading-none text-center max-w-[68px] truncate transition-colors">
                  {navItems[3].label}
                </span>
                {isActive && (
                  <span className="absolute bottom-1 w-4 h-1 rounded-full bg-[#102A46] transition-all" />
                )}
              </>
            )}
          </NavLink>
        </div>
      </nav>

      {/* Elegant Action Sheet / Bottom Sheet for Central Report Action */}
      {isSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden animate-fade-in"
          role="dialog"
          id="report-action-sheet"
          aria-modal="true"
          aria-labelledby="report-sheet-title"
          aria-describedby="report-sheet-desc"
        >
          {/* Backdrop */}
          <div
            onClick={() => {
              playHapticFeedback();
              setIsSheetOpen(false);
            }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          {/* Action Sheet Content */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-lg mx-auto bg-white rounded-t-3xl shadow-2xl border-t border-slate-100 p-5 sm:p-6 pb-8 safe-bottom animate-sheet-slide-up"
          >
            {/* Sheet Handle */}
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 id="report-sheet-title" className="text-lg font-extrabold text-[#17212B]">
                  {t.nav.action_sheet_title}
                </h3>
                <p id="report-sheet-desc" className="text-xs text-[#667085] mt-0.5">
                  {t.nav.action_sheet_subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playHapticFeedback();
                  setIsSheetOpen(false);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 active:scale-95 transition-all focus-ring"
                aria-label={t.common.close}
              >
                <AppIcon name="X" size={20} />
              </button>
            </div>

            {/* Options List */}
            <div className="space-y-3">
              {/* Option 1: Traffic Violation */}
              <button
                type="button"
                onClick={() => handleSelectOption('/report-violation')}
                className="w-full p-4 rounded-2xl border border-slate-200/90 hover:border-[#102A46]/40 bg-white hover:bg-slate-50/90 active:scale-[0.98] transition-all flex items-center gap-3.5 text-left group shadow-xs focus-ring"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#102A46] text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                  <AppIcon name="AlertTriangle" size={22} className="text-[#FFA048]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-[#102A46] group-hover:text-[#1A3F66] transition-colors">
                    {t.nav.report_violation_card_title}
                  </h4>
                  <p className="text-xs text-[#667085] mt-0.5 leading-relaxed line-clamp-2">
                    {t.nav.report_violation_card_desc}
                  </p>
                </div>
                <AppIcon
                  name="ChevronRight"
                  size={18}
                  className="text-slate-400 group-hover:text-[#102A46] group-hover:translate-x-0.5 transition-all shrink-0 ml-1"
                />
              </button>

              {/* Option 2: Road Hazard */}
              <button
                type="button"
                onClick={() => handleSelectOption('/report-hazard')}
                className="w-full p-4 rounded-2xl border border-slate-200/90 hover:border-[#F58220]/40 bg-white hover:bg-slate-50/90 active:scale-[0.98] transition-all flex items-center gap-3.5 text-left group shadow-xs focus-ring"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F58220] text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                  <AppIcon name="AlertOctagon" size={22} className="text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-[#102A46] group-hover:text-[#F58220] transition-colors">
                    {t.nav.report_hazard_card_title}
                  </h4>
                  <p className="text-xs text-[#667085] mt-0.5 leading-relaxed line-clamp-2">
                    {t.nav.report_hazard_card_desc}
                  </p>
                </div>
                <AppIcon
                  name="ChevronRight"
                  size={18}
                  className="text-slate-400 group-hover:text-[#F58220] group-hover:translate-x-0.5 transition-all shrink-0 ml-1"
                />
              </button>
            </div>

            {/* Cancel Button */}
            <button
              type="button"
              onClick={() => {
                playHapticFeedback();
                setIsSheetOpen(false);
              }}
              className="w-full py-3 mt-3 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 active:scale-98 transition-all text-center focus-ring"
            >
              {t.common.cancel}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
