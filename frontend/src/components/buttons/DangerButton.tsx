import React from 'react';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';

export interface DangerButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  icon?: string;
  isLoading?: boolean;
}

export const DangerButton: React.FC<DangerButtonProps> = ({
  children,
  label,
  icon = 'AlertCircle',
  isLoading = false,
  className = '',
  disabled,
  onClick,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || isLoading) return;
    playHapticFeedback();
    if (onClick) onClick(e);
  };

  return (
    <button
      disabled={disabled || isLoading}
      onClick={handleClick}
      className={`btn-base px-4 py-2 bg-[#D92D20] text-white hover:bg-[#B42318] text-sm font-semibold shadow-sm focus-ring transition-all duration-150 ${
        disabled || isLoading ? 'opacity-50 cursor-not-allowed' : 'active:scale-[0.97] hover:scale-[1.01]'
      } ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : (
        <>
          {icon && <AppIcon name={icon} size={16} />}
          <span>{label || children}</span>
        </>
      )}
    </button>
  );
};
