import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../localization/LanguageContext';

interface SplashScreenProps {
  onComplete: () => void;
  durationMs?: number; // Exactly 2000ms by default
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  durationMs = 2000,
}) => {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setProgress(pct);

      if (elapsed >= durationMs) {
        clearInterval(interval);
        setIsFadingOut(true);
        setTimeout(() => {
          onComplete();
        }, 350); // smooth fade-out duration
      }
    }, 25);

    return () => clearInterval(interval);
  }, [durationMs, onComplete]);

  return (
    <div
      onClick={() => {
        setIsFadingOut(true);
        setTimeout(onComplete, 200);
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#0B1C2E] via-[#102A46] to-[#0D2238] text-white p-6 transition-all duration-300 cursor-pointer ${
        isFadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Decorative background glow */}
      <div className="absolute w-72 h-72 md:w-96 md:h-96 rounded-full bg-[#F58220]/15 blur-3xl pointer-events-none -top-12" />
      <div className="absolute w-72 h-72 md:w-96 md:h-96 rounded-full bg-[#078A32]/15 blur-3xl pointer-events-none -bottom-12" />

      {/* Main Container */}
      <div className="relative flex flex-col items-center max-w-sm w-full text-center z-10">
        {/* Approved Logo with pulse and glow container */}
        <div className="relative mb-6 p-4 rounded-3xl bg-white/95 shadow-2xl backdrop-blur-md border border-white/20 transform transition-transform duration-500 hover:scale-105">
          <img
            src="/logo/roadguard-logo.jpg"
            alt={t.app_name}
            className="w-48 h-auto sm:w-56 object-contain rounded-xl select-none"
            loading="eager"
          />
          {/* Subtle animated sweep line */}
          <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
            <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 animate-[sweepGlow_2s_infinite]" />
          </div>
        </div>

        {/* Brand Tagline */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1">
          RoadGuard <span className="text-[#F58220]">INDIA</span>
        </h1>
        <p className="text-xs sm:text-sm font-medium text-slate-300 tracking-wide uppercase mb-8">
          {t.splash.tagline}
        </p>

        {/* Progress Bar (2 Seconds smooth fill) */}
        <div className="w-48 sm:w-60 h-1.5 bg-white/20 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-gradient-to-r from-[#F58220] via-white to-[#078A32] rounded-full transition-all ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <span className="text-[11px] text-slate-400 font-mono tracking-wider">
          {t.splash.initializing}
        </span>

        {/* Tap to skip hint for quick mobile UX */}
        <span className="mt-6 text-[10px] text-slate-500 uppercase tracking-widest opacity-60">
          {t.splash.tap_to_skip}
        </span>
      </div>
    </div>
  );
};
