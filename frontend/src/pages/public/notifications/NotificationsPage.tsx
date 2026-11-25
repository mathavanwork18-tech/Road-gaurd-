import React, { useState } from 'react';
import { notificationService } from '../../../services/notificationService';
import { NotificationCard } from '../../../components/cards/NotificationCard';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { AppIcon } from '../../../components/icons/AppIcon';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../localization/LanguageContext';
import { useToast } from '../../../components/feedback/ToastContext';
import { PageTransition } from '../../../components/animations/PageTransition';
import { playHapticFeedback } from '../../../components/animations/animationConfig';
import { NotificationPermissionPrompt } from '../../../components/notifications/NotificationPermissionPrompt';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const toast = useToast();
  const [notifications, setNotifications] = useState(notificationService.getNotifications());

  const handleMarkAll = () => {
    playHapticFeedback();
    notificationService.markAllAsRead();
    setNotifications(notificationService.getNotifications());
    toast.success(t.notifications.mark_all_read, t.notifications.title);
  };

  const handleRead = (id: string) => {
    playHapticFeedback();
    notificationService.markAsRead(id);
    setNotifications(notificationService.getNotifications());
    toast.info('Marked notification as read', t.notifications.title);
  };

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-[#17212B]">{t.notifications.title}</h1>
            <p className="text-xs sm:text-sm text-[#667085] mt-0.5">
              {t.notifications.subtitle}
            </p>
          </div>
          {notifications.length > 0 && (
            <button
              onClick={handleMarkAll}
              className="text-xs font-semibold text-[#102A46] hover:underline flex items-center gap-1 active:scale-95 transition-all p-1.5 rounded-lg focus-ring"
            >
              <AppIcon name="CheckCheck" size={14} />
              <span>{t.notifications.mark_all_read}</span>
            </button>
          )}
        </div>

        {/* Real Browser Notification Permission Prompt */}
        <NotificationPermissionPrompt />

        {notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((n) => (
              <NotificationCard
                key={n.id}
                notification={n}
                onRead={() => handleRead(n.id)}
                onClick={() => {
                  handleRead(n.id);
                  if (n.reportId) navigate('/my-reports');
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title={t.notifications.empty_title}
            description={t.notifications.empty_desc}
            icon="BellOff"
          />
        )}
      </div>
    </PageTransition>
  );
};
