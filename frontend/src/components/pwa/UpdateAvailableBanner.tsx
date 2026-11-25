import React from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';

export const UpdateAvailableBanner: React.FC = () => {
  const { isUpdateAvailable } = usePWAInstall();

  if (!isUpdateAvailable) return null;

  const handleUpdate = () => {
    playHapticFeedback();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        reg?.waiting?.postMessage({ type: 'SKIP_WAITING' });
      });
    }
    window.location.reload();
  };

  return (
    <div className="fixed bottom-16 sm:bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-[1100] max-w-sm bg-[#102A46] text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700 flex items-center justify-between gap-3 animate-toast-enter">
      <div className="flex items-center gap-2.5">
        <AppIcon name="Sparkles" size={18} className="text-[#F58220] shrink-0 animate-pulse" />
        <div>
          <p className="text-xs font-bold leading-tight">App Update Available</p>
          <p className="text-[11px] text-slate-300">New safety features are ready.</p>
        </div>
      </div>
      <button
        onClick={handleUpdate}
        className="px-3 py-1.5 bg-[#F58220] hover:bg-[#D97017] text-white text-xs font-bold rounded-xl transition-all active:scale-95 shrink-0"
      >
        Update
      </button>
    </div>
  );
};
