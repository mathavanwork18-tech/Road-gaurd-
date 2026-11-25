import React from 'react';
import { AppNotification } from '../../types';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';

interface NotificationCardProps {
  notification: AppNotification;
  onRead?: () => void;
  onClick?: () => void;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onRead,
  onClick,
}) => {
  const { t } = useLanguage();

  const iconProps = {
    status_update: { name: 'CheckCircle2', color: 'text-blue-600', bg: 'bg-blue-50' },
    hazard_alert: { name: 'AlertTriangle', color: 'text-amber-600', bg: 'bg-amber-50' },
    official_action: { name: 'ShieldCheck', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    new_report: { name: 'FileText', color: 'text-[#102A46]', bg: 'bg-slate-100' },
  }[notification.type] || { name: 'Bell', color: 'text-slate-600', bg: 'bg-slate-50' };

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
        notification.read
          ? 'bg-white border-slate-100 hover:bg-slate-50'
          : 'bg-[#F0F5FA] border-[#102A46]/20 shadow-sm'
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconProps.bg} ${iconProps.color}`}>
        <AppIcon name={iconProps.name} size={20} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h4 className={`text-sm font-semibold truncate ${notification.read ? 'text-[#17212B]' : 'text-[#102A46] font-bold'}`}>
            {notification.title}
          </h4>
          <span className="text-[11px] text-[#667085] shrink-0">{notification.timestamp}</span>
        </div>
        <p className="text-xs md:text-sm text-[#667085] leading-relaxed break-words">
          {notification.message}
        </p>
      </div>
      {!notification.read && onRead && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRead();
          }}
          title={t.notifications.mark_read}
          className="text-xs text-[#102A46] hover:underline shrink-0 p-1 font-medium"
        >
          {t.notifications.mark_read}
        </button>
      )}
    </div>
  );
};
