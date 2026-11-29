import React, { useState } from 'react';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';

interface RetryButtonProps {
  onRetry: () => Promise<void> | void;
  label?: string;
  className?: string;
}

export const RetryButton: React.FC<RetryButtonProps> = ({
  onRetry,
  label = 'Try Again',
  className = '',
}) => {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleClick = async () => {
    if (isRetrying) return;
    playHapticFeedback();
    setIsRetrying(true);
    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isRetrying}
      className={`px-3.5 py-2 rounded-xl text-xs font-bold bg-[#102A46] text-white hover:bg-[#102A46]/90 active:scale-95 disabled:opacity-60 transition-all shadow-sm inline-flex items-center gap-1.5 focus-ring ${className}`}
    >
      <AppIcon
        name="RotateCcw"
        size={13}
        className={isRetrying ? 'animate-spin' : ''}
      />
      <span>{isRetrying ? 'Retrying...' : label}</span>
    </button>
  );
};
