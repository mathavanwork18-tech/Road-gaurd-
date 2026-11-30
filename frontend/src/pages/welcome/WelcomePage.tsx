import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppIcon } from '../../components/icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';
import { SupportedLanguage } from '../../types';

export const WelcomePage: React.FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  const languages: { code: SupportedLanguage; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'kn', label: 'ಕನ್ನಡ' },
    { code: 'bn', label: 'বাংলা' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B1C2E] via-[#102A46] to-[#0D2238] text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold tracking-wider uppercase text-emerald-300">
            {t.welcome.live_demo_badge}
          </span>
        </div>

        {/* Language selector */}
        <div className="flex items-center gap-1 bg-white/10 backdrop-blur-md p-1 rounded-xl border border-white/10">
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => setLanguage(l.code)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                language === l.code
                  ? 'bg-white text-[#102A46] shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Hero Card */}
      <div className="max-w-xl w-full mx-auto my-auto flex flex-col items-center text-center py-8">
        {/* Logo Card */}
        <div className="relative mb-6 p-4 rounded-3xl bg-white shadow-2xl border border-white/20 animate-scale-up">
          <img
            src="/logo/roadguard-logo.jpg"
            alt={t.app_name}
            className="w-48 sm:w-56 h-auto object-contain select-none"
          />
        </div>

        {/* Headings */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#FFA048] text-xs font-bold tracking-widest uppercase mb-3">
          <AppIcon name="Shield" size={14} /> {t.tagline}
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
          RoadGuard <span className="text-[#F58220]">INDIA</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-md leading-relaxed">
          {t.welcome.subheadline}
        </p>

        {/* Actions */}
        <div className="w-full max-w-sm mt-8 space-y-3">
          {/* Public user demo entry */}
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#F58220] to-[#FFA048] text-white font-bold text-base shadow-lg shadow-orange-500/25 hover:opacity-95 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <AppIcon name="Users" size={20} />
            <span>{t.welcome.continue_public}</span>
            <AppIcon name="ArrowRight" size={18} />
          </button>

          {/* Police demo entry */}
          <button
            onClick={() => navigate('/police/login')}
            className="w-full py-3.5 px-6 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/20 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <AppIcon name="ShieldAlert" size={18} className="text-emerald-400" />
            <span>{t.welcome.continue_police}</span>
          </button>
        </div>

        {/* Demo Notice */}
        <div className="mt-8 p-3 rounded-xl bg-white/5 border border-white/10 max-w-md text-center">
          <p className="text-xs text-slate-400">
            💡 <strong className="text-slate-200">{t.welcome.quick_demo_note}:</strong> {t.welcome.demo_explanation}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-6xl w-full mx-auto text-center py-4 border-t border-white/10">
        <p className="text-xs text-slate-400">
          {t.welcome.footer_note}
        </p>
      </div>
    </div>
  );
};
