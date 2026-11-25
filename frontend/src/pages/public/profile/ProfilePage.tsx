import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../localization/LanguageContext';
import { useToast } from '../../../components/feedback/ToastContext';
import { AppIcon } from '../../../components/icons/AppIcon';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { PrivacyAndAlertsCenter } from '../../../components/privacy/PrivacyAndAlertsCenter';
import { InstallAppButton } from '../../../components/pwa/InstallAppButton';
import { SupportedLanguage } from '../../../types';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const toast = useToast();
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const languages: { code: SupportedLanguage; label: string; sub: string }[] = [
    { code: 'en', label: 'English', sub: 'Standard English' },
    { code: 'ta', label: 'தமிழ்', sub: 'Tamil Language' },
    { code: 'hi', label: 'हिन्दी', sub: 'Hindi Language' },
  ];

  const handleResetDemoData = () => {
    playHapticFeedback();
    localStorage.removeItem('roadguard_reports_db');
    localStorage.removeItem('roadguard_notifications');
    toast.success('Demo records restored to defaults.', t.profile.demo_reset_title);
    setTimeout(() => {
      window.location.reload();
    }, 400);
  };

  const handleLanguageChange = (code: SupportedLanguage) => {
    playHapticFeedback();
    setLanguage(code);
    toast.success(`${code === 'en' ? 'English' : code === 'ta' ? 'தமிழ்' : 'हिन्दी'} selected.`, t.profile.language_title);
  };

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-extrabold text-[#17212B]">{t.profile.title}</h1>

        {/* Citizen Card */}
        <div className="card-elevated p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#102A46] text-white flex items-center justify-center font-bold text-xl shadow-md">
            RG
          </div>
          <div>
            <h2 className="text-base font-bold text-[#17212B]">{t.profile.user_name}</h2>
            <p className="text-xs text-[#667085]">{t.profile.user_role}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
              {t.profile.verified_phone}
            </span>
          </div>
        </div>

        {/* PWA Install App Action Section */}
        <InstallAppButton variant="profile" />

        {/* Language Preference */}
        <div className="card-elevated p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#17212B] flex items-center gap-2">
            <AppIcon name="Globe" size={16} className="text-[#078A32]" />
            <span>{t.profile.language_title}</span>
          </h3>
          <p className="text-xs text-[#667085]">
            {t.profile.language_sub}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => handleLanguageChange(l.code)}
                className={`p-3 rounded-2xl border text-left transition-all duration-150 active:scale-95 focus-ring ${
                  language === l.code
                    ? 'border-[#078A32] bg-green-50/60 text-[#078A32] font-bold shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{l.label}</span>
                  {language === l.code && <AppIcon name="Check" size={14} className="text-[#078A32]" />}
                </div>
                <span className="text-[11px] text-slate-500 block mt-0.5">{l.sub}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Privacy & Legal */}
        <PrivacyAndAlertsCenter />

        <div className="card-elevated p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#17212B] flex items-center gap-2">
            <AppIcon name="Shield" size={16} className="text-[#102A46]" />
            <span>{t.profile.privacy_title}</span>
          </h3>
          <div className="text-xs text-[#667085] space-y-2 leading-relaxed">
            <p>{t.profile.privacy_p1}</p>
            <p>{t.profile.privacy_p2}</p>
          </div>
        </div>

        {/* Demo Controls */}
        <div className="card-elevated p-5 space-y-3 border-l-4 border-l-amber-500">
          <h3 className="text-sm font-bold text-amber-900 flex items-center gap-2">
            <AppIcon name="RotateCcw" size={16} className="text-amber-600" />
            <span>{t.profile.demo_reset_title}</span>
          </h3>
          <p className="text-xs text-amber-800">
            {t.profile.demo_reset_sub}
          </p>

          {showResetConfirm ? (
            <div className="p-3 bg-amber-100/60 rounded-xl flex items-center justify-between gap-2 animate-fade-in">
              <span className="text-xs font-semibold text-amber-900">Confirm reset demo records?</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-2.5 py-1 bg-white text-slate-600 rounded-lg text-xs font-semibold"
                >
                  {t.common.cancel}
                </button>
                <button
                  onClick={handleResetDemoData}
                  className="px-2.5 py-1 bg-red-600 text-white rounded-lg text-xs font-semibold shadow-xs"
                >
                  {t.common.confirm}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => {
                playHapticFeedback();
                setShowResetConfirm(true);
              }}
              className="btn-base px-4 py-2 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold rounded-xl active:scale-95 transition-all"
            >
              {t.profile.reset_button}
            </button>
          )}
        </div>

        {/* Exit Application */}
        <button
          onClick={() => {
            playHapticFeedback();
            toast.info('Returned to welcome screen', 'RoadGuard India');
            navigate('/');
          }}
          className="w-full py-3.5 rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 text-sm font-semibold hover:bg-rose-100 active:scale-97 transition-all flex items-center justify-center gap-2 focus-ring"
        >
          <AppIcon name="LogOut" size={16} />
          <span>{t.profile.exit_app}</span>
        </button>
      </div>
    </PageTransition>
  );
};
