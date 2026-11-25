import React from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import { AppIcon } from '../icons/AppIcon';
import { useLanguage } from '../../localization/LanguageContext';
import { useToast } from '../feedback/ToastContext';
import { playHapticFeedback } from '../animations/animationConfig';

export const NotificationPermissionPrompt: React.FC = () => {
  const { permission, requestPermission, isSupported } = useNotifications();
  const { t } = useLanguage();
  const toast = useToast();

  if (!isSupported) {
    return (
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3 text-xs text-slate-600">
        <AppIcon name="AlertTriangle" size={18} className="text-amber-500 shrink-0" />
        <div>
          <p className="font-semibold text-slate-800">
            {t.notifications?.unsupported_title || 'Browser Notifications Unavailable'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {t.notifications?.unsupported_desc || 'Your browser does not support push notifications. In-app notifications will continue to function normally.'}
          </p>
        </div>
      </div>
    );
  }

  if (permission === 'granted') {
    return (
      <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-emerald-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <AppIcon name="CheckCircle2" size={18} />
          </div>
          <div>
            <p className="font-bold text-emerald-900">
              {t.notifications?.enabled_title || 'Push Notifications Active'}
            </p>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              {t.notifications?.enabled_desc || 'You will receive immediate alerts for report approvals, police actions, and local road hazard broadcasts.'}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-emerald-200/80 text-emerald-900 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
          {t.notifications?.status_granted || 'Enabled'}
        </span>
      </div>
    );
  }

  if (permission === 'denied') {
    return (
      <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-rose-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
            <AppIcon name="BellOff" size={18} />
          </div>
          <div>
            <p className="font-bold text-rose-900">
              {t.notifications?.blocked_title || 'Notifications Blocked in Browser'}
            </p>
            <p className="text-[11px] text-rose-700 mt-0.5">
              {t.notifications?.blocked_desc || 'Permissions are disabled in your browser settings. To receive alerts, allow notifications in site settings.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Default / prompt state
  const handleEnable = async () => {
    playHapticFeedback();
    const result = await requestPermission();
    if (result === 'granted') {
      toast.success(
        t.notifications?.enabled_toast || 'Push notifications successfully enabled!',
        'RoadGuard Alerts'
      );
    } else if (result === 'denied') {
      toast.warning(
        t.notifications?.denied_toast || 'Notifications permission was declined.',
        'RoadGuard Alerts'
      );
    }
  };

  return (
    <div className="p-4 bg-gradient-to-r from-[#102A46]/5 to-[#F58220]/5 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#102A46] text-white flex items-center justify-center shrink-0 shadow-sm">
          <AppIcon name="Bell" size={18} className="animate-bell-shake" />
        </div>
        <div>
          <p className="font-bold text-sm text-[#17212B]">
            {t.notifications?.prompt_title || 'Enable Live Road Safety Alerts'}
          </p>
          <p className="text-xs text-[#667085] mt-0.5">
            {t.notifications?.prompt_desc || 'Get real-time updates when police verify your report or emergency road hazards occur near you.'}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleEnable}
        className="px-4 py-2 bg-[#102A46] hover:bg-[#1A3F66] text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 shrink-0 focus-ring"
      >
        <AppIcon name="BellRing" size={14} />
        <span>{t.notifications?.enable_btn || 'Enable Notifications'}</span>
      </button>
    </div>
  );
};
