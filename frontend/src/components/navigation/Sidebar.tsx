import React from 'react';
import { NavLink } from 'react-router-dom';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';

interface SidebarProps {
  role?: 'public' | 'police';
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role = 'public',
  isOpen = false,
  onClose,
}) => {
  const { t } = useLanguage();

  const publicLinks = [
    { to: '/dashboard', label: t.nav.dashboard, icon: 'LayoutDashboard' },
    { to: '/report-violation', label: t.nav.report_violation, icon: 'AlertTriangle' },
    { to: '/report-hazard', label: t.nav.report_hazard, icon: 'AlertOctagon' },
    { to: '/my-reports', label: t.nav.my_reports, icon: 'FileText' },
    { to: '/risk-map', label: t.nav.risk_map, icon: 'Map' },
    { to: '/community-updates', label: t.nav.community, icon: 'Radio' },
    { to: '/notifications', label: t.nav.notifications, icon: 'Bell' },
    { to: '/profile', label: t.nav.profile, icon: 'User' },
    { to: '/police/login', label: t.nav.police_demo || 'Police Portal', icon: 'Shield' },
  ];

  const policeLinks = [
    { to: '/police/dashboard', label: t.nav.command_dashboard, icon: 'LayoutDashboard' },
    { to: '/police/report-management', label: t.nav.report_verification_queue, icon: 'FileCheck' },
    { to: '/police/analytics', label: t.nav.safety_analytics, icon: 'BarChart3' },
    { to: '/risk-map', label: t.nav.live_heatmap, icon: 'MapPin' },
    { to: '/dashboard', label: t.nav.exit_to_public, icon: 'ArrowLeft' },
  ];

  const links = role === 'police' ? policeLinks : publicLinks;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden animate-fade-in"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src="/logo/roadguard-logo.jpg" alt="Logo" className="h-8 w-auto object-contain" />
              <span className="font-extrabold text-sm text-[#102A46]">
                RoadGuard <span className="text-[#F58220]">INDIA</span>
              </span>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <AppIcon name="X" size={18} />
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#102A46] text-white shadow-sm'
                      : 'text-[#667085] hover:bg-slate-50 hover:text-[#102A46]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <AppIcon
                      name={link.icon}
                      size={18}
                      className={isActive ? 'text-white' : 'text-[#667085]'}
                    />
                    <span>{link.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer Info */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold text-slate-700">
              {role === 'police' ? t.nav.police_desk : t.nav.citizen_network}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            {t.nav.version_note}
          </p>
        </div>
      </aside>
    </>
  );
};
