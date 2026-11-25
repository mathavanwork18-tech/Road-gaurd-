import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppIcon } from '../../../components/icons/AppIcon';
import { useLanguage } from '../../../localization/LanguageContext';
import { useToast } from '../../../components/feedback/ToastContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';

export const PoliceLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const toast = useToast();
  const [badgeId, setBadgeId] = useState('TN-TP-4091');
  const [stationCode, setStationCode] = useState('Traffic Div-4 (Central)');

  const handleDemoLogin = (e: React.FormEvent) => {
    e.preventDefault();
    playHapticFeedback();
    toast.success('Logged in as Inspector R. Selvan', t.police.login_title);
    navigate('/police/dashboard');
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-[#0B1C2E] text-white flex flex-col justify-between p-4 sm:p-6">
        {/* Top Navbar */}
        <div className="max-w-4xl w-full mx-auto flex items-center justify-between">
          <button
            onClick={() => {
              playHapticFeedback();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white p-1 rounded-lg focus-ring active:scale-95 transition-all"
          >
            <AppIcon name="ArrowLeft" size={14} />
            <span>{t.common.back}</span>
          </button>
          <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-semibold">
            {t.police.portal_badge}
          </span>
        </div>

        {/* Login Box */}
        <div className="max-w-md w-full mx-auto my-auto card-elevated p-6 sm:p-8 bg-[#102A46] border border-white/10 text-white rounded-3xl shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-white p-2.5 shadow-md mb-3 flex items-center justify-center transform hover:scale-105 transition-transform">
              <img src="/logo/roadguard-logo.jpg" alt={t.app_name} className="w-full h-full object-contain" />
            </div>
            <h2 className="text-2xl font-extrabold text-white">{t.police.login_title}</h2>
            <p className="text-xs text-slate-300 mt-1">
              {t.police.login_subtitle}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs mb-6 flex items-start gap-2.5">
            <AppIcon name="AlertTriangle" size={18} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-amber-300">{t.police.demo_box_title}</strong>
              {t.police.demo_box_text}
            </div>
          </div>

          <form onSubmit={handleDemoLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {t.police.badge_label}
              </label>
              <input
                type="text"
                value={badgeId}
                onChange={(e) => setBadgeId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-all"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {t.police.division_label}
              </label>
              <input
                type="text"
                value={stationCode}
                onChange={(e) => setStationCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-all"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-[#078A32] hover:bg-[#0AAB3E] text-white font-bold text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 mt-4 focus-ring"
            >
              <AppIcon name="ShieldCheck" size={18} />
              <span>{t.police.enter_button}</span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                playHapticFeedback();
                navigate('/dashboard');
              }}
              className="text-xs text-slate-400 hover:text-slate-200 underline p-1 rounded-md"
            >
              {t.police.return_public}
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-slate-500 py-3">
          {t.police.footer_text}
        </div>
      </div>
    </PageTransition>
  );
};
