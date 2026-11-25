import React from 'react';
import { NavLink } from 'react-router-dom';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';
import { playHapticFeedback } from '../animations/animationConfig';

export const PoliceMobileNavigation: React.FC = () => {
  const { t } = useLanguage();

  const navItems = [
    { to: '/police/dashboard', label: t.police?.command_title || 'Desk', icon: 'Shield' },
    { to: '/police/report-management', label: t.police?.full_queue_btn || 'Queue', icon: 'FileCheck', highlight: true },
    { to: '/police/analytics', label: t.police?.safety_analytics_btn || 'Analytics', icon: 'BarChart3' },
    { to: '/risk-map', label: t.nav?.risk_map || 'Map', icon: 'Map' },
    { to: '/dashboard', label: t.nav?.public_view || 'Citizen', icon: 'Users' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 lg:hidden safe-bottom shadow-lg">
      <div className="grid grid-cols-5 h-16">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => playHapticFeedback()}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 relative transition-colors ${
                isActive ? 'text-[#102A46] font-bold' : 'text-[#667085] hover:text-[#102A46]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {item.highlight ? (
                  <div className="w-10 h-10 rounded-2xl bg-[#102A46] text-white flex items-center justify-center -mt-3.5 shadow-md active:scale-95 transition-transform border-2 border-white">
                    <AppIcon name={item.icon} size={18} className="text-[#F58220]" />
                  </div>
                ) : (
                  <AppIcon name={item.icon} size={19} className={isActive ? 'text-[#102A46]' : 'text-[#667085]'} />
                )}
                <span className="text-[10px] tracking-tight truncate max-w-[58px] text-center">{item.label}</span>
                {isActive && !item.highlight && (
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
