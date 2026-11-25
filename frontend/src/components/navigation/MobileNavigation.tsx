import React from 'react';
import { NavLink } from 'react-router-dom';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';

export const MobileNavigation: React.FC = () => {
  const { t } = useLanguage();

  const navItems = [
    { to: '/dashboard', label: t.nav.home, icon: 'Home' },
    { to: '/report-violation', label: t.nav.report_violation, icon: 'AlertTriangle', highlight: true },
    { to: '/report-hazard', label: t.nav.report_hazard, icon: 'AlertOctagon', highlightOrange: true },
    { to: '/risk-map', label: t.nav.risk_map, icon: 'Map' },
    { to: '/my-reports', label: t.nav.my_reports, icon: 'FileText' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 lg:hidden safe-bottom">
      <div className="grid grid-cols-5 h-16">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 relative transition-colors ${
                isActive ? 'text-[#102A46] font-bold' : 'text-[#667085] hover:text-[#102A46]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {item.highlight ? (
                  <div className="w-10 h-10 rounded-full bg-[#102A46] text-white flex items-center justify-center -mt-4 shadow-md active:scale-95 transition-transform">
                    <AppIcon name={item.icon} size={20} />
                  </div>
                ) : item.highlightOrange ? (
                  <div className="w-10 h-10 rounded-full bg-[#F58220] text-white flex items-center justify-center -mt-4 shadow-md active:scale-95 transition-transform">
                    <AppIcon name={item.icon} size={20} />
                  </div>
                ) : (
                  <AppIcon name={item.icon} size={20} className={isActive ? 'text-[#102A46]' : 'text-[#667085]'} />
                )}
                <span className="text-[10px] tracking-tight truncate max-w-[64px] text-center">{item.label}</span>
                {isActive && !item.highlight && !item.highlightOrange && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#102A46]" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
