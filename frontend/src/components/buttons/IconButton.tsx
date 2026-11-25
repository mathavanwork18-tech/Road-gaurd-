import React, { useState } from 'react';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: string;
  label: string; // Accessible aria-label
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'danger';
  badgeCount?: number;
  animateOnBadge?: boolean;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  label,
  size = 'md',
  variant = 'default',
  badgeCount,
  animateOnBadge = false,
  className = '',
  onClick,
  ...props
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const sizeClasses = {
    sm: 'w-8 h-8 p-1.5',
    md: 'w-10 h-10 p-2',
    lg: 'w-12 h-12 p-3',
  }[size];

  const variantClasses = {
    default: 'text-[#102A46] hover:bg-[#F1F5F9] active:bg-[#E2E8F0]',
    filled: 'bg-[#102A46] text-white hover:bg-[#1A3F66]',
    danger: 'text-[#D92D20] hover:bg-[#FEE4E2]',
  }[variant];

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    playHapticFeedback();
    if (onClick) onClick(e);
  };

  const isBell = icon.toLowerCase().includes('bell');
  const shouldShake = isBell && (badgeCount || 0) > 0;

  return (
    <button
      aria-label={label}
      title={label}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative inline-flex items-center justify-center rounded-xl transition-all duration-150 active:scale-95 focus-ring ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      <span className={shouldShake && isHovered ? 'animate-bell-shake' : ''}>
        <AppIcon
          name={icon}
          size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20}
          className="transition-transform duration-150"
        />
      </span>
      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <span className="absolute -top-1 -right-1 flex h-4 min-w-[1rem] px-1 items-center justify-center rounded-full bg-[#D92D20] text-[10px] font-bold text-white shadow-sm animate-pulse">
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      )}
    </button>
  );
};
