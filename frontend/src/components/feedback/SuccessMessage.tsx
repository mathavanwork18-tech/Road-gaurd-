import React from 'react';
import { AppIcon } from '../icons/AppIcon';

interface SuccessMessageProps {
  title: string;
  message: string;
  onDismiss?: () => void;
}

export const SuccessMessage: React.FC<SuccessMessageProps> = ({ title, message, onDismiss }) => {
  return (
    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3 my-3 animate-scale-up">
      <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
        <AppIcon name="Check" size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm md:text-base text-emerald-950">{title}</h4>
        <p className="text-xs md:text-sm text-emerald-800 mt-0.5 break-words">{message}</p>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-emerald-700 hover:text-emerald-900 p-1 rounded-lg"
        >
          <AppIcon name="X" size={16} />
        </button>
      )}
    </div>
  );
};
