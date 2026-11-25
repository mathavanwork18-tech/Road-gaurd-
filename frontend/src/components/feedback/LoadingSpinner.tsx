import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  }[size];

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center animate-fade-in">
      <div
        className={`${sizeClasses} border-[#102A46]/20 border-t-[#102A46] rounded-full animate-spin mb-3`}
      />
      {message && <p className="text-sm font-medium text-[#667085]">{message}</p>}
    </div>
  );
};
