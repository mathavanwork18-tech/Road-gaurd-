import React from 'react';
import { AppIcon } from '../icons/AppIcon';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  trend?: string;
  color?: 'navy' | 'green' | 'orange' | 'red';
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  color = 'navy',
}) => {
  const colorMap = {
    navy: {
      bg: 'bg-[#102A46]/10 text-[#102A46]',
      border: 'border-slate-100',
    },
    green: {
      bg: 'bg-[#078A32]/10 text-[#078A32]',
      border: 'border-slate-100',
    },
    orange: {
      bg: 'bg-[#F58220]/10 text-[#F58220]',
      border: 'border-slate-100',
    },
    red: {
      bg: 'bg-[#D92D20]/10 text-[#D92D20]',
      border: 'border-slate-100',
    },
  }[color];

  return (
    <div className={`card-elevated p-4 md:p-5 flex items-center justify-between border ${colorMap.border}`}>
      <div>
        <p className="text-xs md:text-sm font-medium text-[#667085]">{label}</p>
        <p className="text-xl md:text-2xl font-extrabold text-[#17212B] mt-1">{value}</p>
        {trend && (
          <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-0.5 mt-1">
            <AppIcon name="TrendingUp" size={12} /> {trend}
          </span>
        )}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${colorMap.bg}`}>
        <AppIcon name={icon} size={24} />
      </div>
    </div>
  );
};
