import React, { useState } from 'react';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';

export interface SecondaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  icon?: string;
  variant?: 'outline' | 'subtle' | 'ghost';
}

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
  children,
  label,
  icon,
  variant = 'outline',
  className = '',
  disabled,
  onClick,
  ...props
}) => {
  const variantStyles = {
    outline: 'border border-[#CBD5E1] bg-white text-[#102A46] hover:bg-[#F8FAFC] hover:border-[#94A3B8]',
    subtle: 'bg-[#F1F5F9] text-[#102A46] hover:bg-[#E2E8F0]',
    ghost: 'text-[#667085] hover:text-[#102A46] hover:bg-[#F1F5F9]',
  }[variant];

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    playHapticFeedback();
    if (onClick) onClick(e);
  };

  return (
    <button
      disabled={disabled}
      onClick={handleClick}
      className={`btn-base px-4 py-2 text-sm font-semibold transition-all duration-150 focus-ring ${variantStyles} ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'active:scale-[0.97] hover:scale-[1.01]'
      } ${className}`}
      {...props}
    >
      {icon && <AppIcon name={icon} size="sm" />}
      <span>{label || children}</span>
    </button>
  );
};
