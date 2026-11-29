import React, { useState, useEffect } from 'react';
import { AppIcon } from '../icons/AppIcon';

export const OfflineBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [showRestoredNotice, setShowRestoredNotice] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowRestoredNotice(true);
      const timer = setTimeout(() => setShowRestoredNotice(false), 3000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowRestoredNotice(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (showRestoredNotice) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-emerald-600 text-white text-xs font-semibold py-1.5 px-4 text-center shadow-md flex items-center justify-center gap-2 animate-slide-down"
      >
        <AppIcon name="CheckCircle2" size={14} />
        <span>Internet connection restored. Offline drafts are synchronizing.</span>
      </div>
    );
  }

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="bg-[#102A46] text-white text-xs font-semibold py-2 px-4 text-center shadow-md border-b border-orange-500/40 flex items-center justify-center gap-2 animate-slide-down"
    >
      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
      <AppIcon name="WifiOff" size={14} className="text-amber-400" />
      <span>You are currently offline. Public road reports are saved in offline storage.</span>
    </div>
  );
};
