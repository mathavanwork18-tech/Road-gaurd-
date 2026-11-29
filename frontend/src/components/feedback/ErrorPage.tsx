import React from 'react';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';

interface ErrorPageProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  onGoHome?: () => void;
  isFatal?: boolean;
}

export const ErrorPage: React.FC<ErrorPageProps> = ({
  title = 'Something Went Wrong',
  message = 'An unexpected problem occurred while loading this screen. Your reported data and drafts remain safe.',
  onRetry,
  onGoHome,
  isFatal = false,
}) => {
  const handleRetry = () => {
    playHapticFeedback();
    if (onRetry) {
      onRetry();
    } else {
      window.location.reload();
    }
  };

  const handleGoHome = () => {
    playHapticFeedback();
    if (onGoHome) {
      onGoHome();
    } else {
      window.location.href = '/dashboard';
    }
  };

  const handleClearCacheAndRestart = () => {
    playHapticFeedback();
    try {
      sessionStorage.clear();
    } catch {
      // Ignored
    }
    window.location.href = '/dashboard';
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-8 max-w-md mx-auto animate-fade-in">
      {/* Visual Error Shield */}
      <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-3xl bg-rose-50 border-2 border-rose-200 shadow-md flex items-center justify-center text-rose-600 mb-5">
        <AppIcon name="AlertCircle" size={40} />
      </div>

      <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 bg-rose-100/70 px-3 py-1 rounded-full mb-2">
        RoadGuard Reliability Protection
      </span>

      <h2 className="text-xl sm:text-2xl font-extrabold text-[#102A46] mb-2 leading-snug">
        {title}
      </h2>

      <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
        {message}
      </p>

      {/* Action Buttons */}
      <div className="w-full space-y-2.5">
        <button
          type="button"
          onClick={handleRetry}
          className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-[#102A46] text-white hover:bg-[#102A46]/90 active:scale-95 shadow-md transition-all flex items-center justify-center gap-2 focus-ring"
        >
          <AppIcon name="RotateCcw" size={16} />
          <span>Reload & Retry</span>
        </button>

        <button
          type="button"
          onClick={handleGoHome}
          className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs sm:text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95 transition-all flex items-center justify-center gap-2 focus-ring"
        >
          <AppIcon name="Home" size={16} />
          <span>Return to Dashboard</span>
        </button>

        {isFatal && (
          <button
            type="button"
            onClick={handleClearCacheAndRestart}
            className="w-full py-2 px-3 text-xs font-medium text-slate-400 hover:text-slate-600 transition-colors"
          >
            Clear Session Cache & Restart
          </button>
        )}
      </div>
    </div>
  );
};
