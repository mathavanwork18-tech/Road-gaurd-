import React from 'react';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';

interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  title,
  message,
  onRetry,
  onDismiss,
  className = '',
}) => {
  return (
    <div
      role="alert"
      className={`rounded-2xl border border-rose-200 bg-rose-50/90 backdrop-blur-sm p-3.5 shadow-sm flex items-start gap-3 text-left ${className}`}
    >
      <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0 mt-0.5">
        <AppIcon name="AlertCircle" size={18} />
      </div>

      <div className="flex-1 min-w-0 space-y-0.5">
        {title && (
          <h4 className="text-xs font-bold text-rose-900 leading-snug">
            {title}
          </h4>
        )}
        <p className="text-xs text-rose-800 leading-relaxed">
          {message}
        </p>
      </div>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={() => {
              playHapticFeedback();
              onRetry();
            }}
            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 active:scale-95 transition-all shadow-sm focus-ring"
          >
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={() => {
              playHapticFeedback();
              onDismiss();
            }}
            aria-label="Dismiss message"
            className="p-1 rounded-lg text-rose-400 hover:text-rose-700 hover:bg-rose-100 transition-colors focus-ring"
          >
            <AppIcon name="X" size={16} />
          </button>
        )}
      </div>
    </div>
  );
};
