import React from 'react';
import { ReportStatus } from '../../types';
import { useLanguage } from '../../localization/LanguageContext';

interface StatusBadgeProps {
  status: ReportStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const { translateStatus } = useLanguage();

  const styles: Record<ReportStatus, { bg: string; dot: string }> = {
    Pending: {
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    },
    'Under Review': {
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      dot: 'bg-blue-500',
    },
    Verified: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-600',
    },
    Rejected: {
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      dot: 'bg-rose-500',
    },
    Resolved: {
      bg: 'bg-teal-50 text-teal-800 border-teal-200',
      dot: 'bg-teal-600',
    },
  };

  const current = styles[status] || styles.Pending;
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs md:text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${current.bg} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      <span>{translateStatus(status)}</span>
    </span>
  );
};
