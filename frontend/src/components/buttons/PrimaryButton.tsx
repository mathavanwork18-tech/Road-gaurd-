import React, { useState } from 'react';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';

export interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  icon?: string;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
  isSuccess?: boolean;
  variant?: 'navy' | 'green' | 'orange';
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  label,
  icon,
  iconPosition = 'left',
  isLoading = false,
  isSuccess = false,
  variant = 'navy',
  className = '',
  disabled,
  onClick,
  ...props
}) => {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const variantStyles = {
    navy: 'bg-[#102A46] text-white hover:bg-[#1A3F66] shadow-sm hover:shadow-md hover:shadow-[#102A46]/20',
    green: 'bg-[#078A32] text-white hover:bg-[#0AAB3E] shadow-sm hover:shadow-md hover:shadow-[#078A32]/20',
    orange: 'bg-[#F58220] text-white hover:bg-[#FFA048] shadow-sm hover:shadow-md hover:shadow-[#F58220]/25',
  }[variant];

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || isLoading) return;

    // Trigger subtle tactile feedback
    playHapticFeedback();

    // Trigger coordinate ripple wave
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    const newRipple: Ripple = { id: Date.now(), x, y, size };
    setRipples((prev) => [...prev, newRipple]);

    if (onClick) onClick(e);
  };

  const handleAnimationEnd = (id: number) => {
    setRipples((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <button
      disabled={disabled || isLoading}
      onClick={handleClick}
      className={`relative overflow-hidden btn-base px-5 py-2.5 font-semibold text-sm md:text-base transition-all duration-150 ease-out focus-ring ${variantStyles} ${
        disabled || isLoading ? 'opacity-60 cursor-not-allowed' : 'active:scale-[0.97] hover:scale-[1.01]'
      } ${className}`}
      {...props}
    >
      {/* Content wrapper */}
      <span className="relative z-10 flex items-center justify-center gap-2">
        {isLoading ? (
          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : isSuccess ? (
          <>
            <span className="animate-scale-check text-white">
              <AppIcon name="Check" size={18} strokeWidth={3} />
            </span>
            <span>{label || children}</span>
          </>
        ) : (
          <>
            {icon && iconPosition === 'left' && <AppIcon name={icon} size="sm" />}
            <span>{label || children}</span>
            {icon && iconPosition === 'right' && (
              <AppIcon name={icon} size="sm" className="transition-transform group-hover:translate-x-0.5" />
            )}
          </>
        )}
      </span>

      {/* Ripple layer */}
      <span className="absolute inset-0 pointer-events-none overflow-hidden">
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            onAnimationEnd={() => handleAnimationEnd(ripple.id)}
            style={{
              width: ripple.size,
              height: ripple.size,
              left: ripple.x,
              top: ripple.y,
            }}
            className="absolute rounded-full bg-white/30 animate-ripple"
          />
        ))}
      </span>
    </button>
  );
};
