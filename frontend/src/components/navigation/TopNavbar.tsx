import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppIcon } from '../icons/AppIcon';
import { IconButton } from '../buttons/IconButton';
import { InstallAppButton } from '../pwa/InstallAppButton';
import { useLanguage } from '../../localization/LanguageContext';
import { useToast } from '../feedback/ToastContext';
import { notificationService } from '../../services/notificationService';
import { playHapticFeedback } from '../animations/animationConfig';
import { SupportedLanguage } from '../../types';

interface TopNavbarProps {
  role?: 'public' | 'police';
  onToggleSidebar?: () => void;
  onReplaySplash?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  role = 'public',
  onToggleSidebar,
  onReplaySplash,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const unreadCount = notificationService.getUnreadCount();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const languages: { code: SupportedLanguage; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'hi', label: 'हिन्दी' },
  ];

  // Close dropdown on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };

    if (langMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  const handleLanguageSelect = (code: SupportedLanguage) => {
    playHapticFeedback();
    setLanguage(code);
    setLangMenuOpen(false);
    const langName = code === 'en' ? 'English' : code === 'ta' ? 'தமிழ்' : 'हिन्दी';
    toast.success(`${langName} selected`, t.profile.language_title);
  };

  const handleSplashReplay = () => {
    playHapticFeedback();
    if (onReplaySplash) onReplaySplash();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-2.5 sm:px-6 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left: Mobile hamburger & Brand */}
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              onClick={() => {
                playHapticFeedback();
                onToggleSidebar();
              }}
              className="lg:hidden p-2 rounded-xl text-[#102A46] hover:bg-slate-100 active:scale-95 transition-all focus-ring"
              aria-label={t.nav.toggle_menu}
            >
              <AppIcon name="Menu" size={22} />
            </button>
          )}

          <Link to={role === 'police' ? '/police/dashboard' : '/dashboard'} className="flex items-center gap-2.5 group focus-ring rounded-lg">
            {/* User-uploaded logo */}
            <img
              src="/logo/roadguard-logo.jpg"
              alt={t.app_name}
              className="h-10 w-auto object-contain rounded-lg transition-transform duration-200 group-hover:scale-105"
            />
            <div className="hidden sm:flex flex-col">
              <span className="font-extrabold text-base tracking-tight text-[#102A46] leading-none group-hover:text-[#1A3F66] transition-colors">
                RoadGuard <span className="text-[#F58220]">INDIA</span>
              </span>
              <span className="text-[10px] font-medium text-[#667085] tracking-wider uppercase mt-0.5">
                {role === 'police' ? t.nav.police_official_portal : t.nav.citizen_safety_platform}
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Demo Mode Indicator Badge */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-semibold shadow-xs">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span>{t.nav.demo_mode_active}</span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* PWA Real Install App Button */}
          <InstallAppButton variant="navbar" />

          {/* Replay 2-second splash screen preview button */}
          {onReplaySplash && (
            <button
              onClick={handleSplashReplay}
              title={t.nav.splash_preview}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#102A46] bg-slate-100 hover:bg-slate-200 active:scale-95 transition-all focus-ring"
            >
              <AppIcon name="Play" size={13} className="text-[#F58220]" />
              <span>{t.nav.splash_preview}</span>
            </button>
          )}

          {/* Language Switcher dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => {
                playHapticFeedback();
                setLangMenuOpen(!langMenuOpen);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 text-xs font-semibold text-[#102A46] focus-ring transition-all"
              aria-label="Change language"
              aria-expanded={langMenuOpen}
            >
              <AppIcon name="Globe" size={14} className="text-[#078A32]" />
              <span className="uppercase">{language}</span>
              <AppIcon
                name="ChevronDown"
                size={12}
                className={`text-slate-400 transition-transform duration-200 ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-50 animate-scale-up">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => handleLanguageSelect(l.code)}
                    className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      language === l.code
                        ? 'text-[#078A32] font-bold bg-green-50/60'
                        : 'text-[#17212B]'
                    }`}
                  >
                    <span>{l.label}</span>
                    {language === l.code && <AppIcon name="Check" size={14} className="text-[#078A32]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notification bell */}
          <IconButton
            icon="Bell"
            label={t.nav.notifications}
            badgeCount={unreadCount}
            onClick={() => navigate(role === 'police' ? '/police/report-management' : '/notifications')}
          />

          {/* Switch Role or Profile (Visible and accessible on both mobile and desktop) */}
          {role === 'public' ? (
            <Link
              to="/police/login"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#102A46] text-white text-xs font-semibold hover:bg-[#1A3F66] active:scale-95 transition-all shadow-sm focus-ring"
              title={t.nav.police_demo}
            >
              <AppIcon name="Shield" size={13} className="text-[#F58220]" />
              <span className="hidden sm:inline">{t.nav.police_demo}</span>
              <span className="sm:hidden font-bold">Police</span>
            </Link>
          ) : (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-slate-100 text-[#102A46] text-xs font-semibold hover:bg-slate-200 active:scale-95 transition-all focus-ring"
              title={t.nav.public_view}
            >
              <AppIcon name="ArrowLeft" size={13} />
              <span className="hidden sm:inline">{t.nav.public_view}</span>
              <span className="sm:hidden font-bold">Citizen</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
