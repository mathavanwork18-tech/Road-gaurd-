import React from 'react';
import { AppIcon } from '../icons/AppIcon';
import { PrimaryButton } from '../buttons/PrimaryButton';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon = 'Inbox',
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-white rounded-2xl border border-dashed border-[#CBD5E1] my-4">
      <div className="w-14 h-14 rounded-2xl bg-[#F1F5F9] text-[#102A46] flex items-center justify-center mb-4">
        <AppIcon name={icon} size={28} />
      </div>
      <h3 className="text-base md:text-lg font-bold text-[#17212B] mb-1">{title}</h3>
      <p className="text-sm text-[#667085] max-w-sm mb-6 text-balance">{description}</p>
      {actionLabel && onAction && (
        <PrimaryButton label={actionLabel} onClick={onAction} variant="navy" />
      )}
    </div>
  );
};
