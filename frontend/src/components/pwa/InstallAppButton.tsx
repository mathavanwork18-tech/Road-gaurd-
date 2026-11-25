import React, { useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { InstallInstructionsModal } from './InstallInstructionsModal';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';
import { useToast } from '../feedback/ToastContext';
import { useLanguage } from '../../localization/LanguageContext';

interface InstallAppButtonProps {
  variant?: 'navbar' | 'profile' | 'compact';
  className?: string;
}

export const InstallAppButton: React.FC<InstallAppButtonProps> = ({
  variant = 'navbar',
  className = '',
}) => {
  const { t } = useLanguage();
  const toast = useToast();
  const { isStandalone, canTriggerNativePrompt, isInstalling, triggerInstallPrompt } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // If running in standalone installed app, show discreet active badge or return null
  if (isStandalone) {
    if (variant === 'profile') {
      return (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-200 text-xs">
          <AppIcon name="CheckCircle2" size={16} className="text-emerald-600 shrink-0" />
          <span className="font-bold">RoadGuard App Installed & Active</span>
        </div>
      );
    }
    return null;
  }

  const handleInstallClick = async () => {
    playHapticFeedback();

    if (canTriggerNativePrompt) {
      const outcome = await triggerInstallPrompt();
      if (outcome === 'accepted') {
        toast.success('RoadGuard India installed successfully!', 'PWA Installed');
      } else if (outcome === 'dismissed') {
        toast.info('Installation dismissed. You can install anytime from this button.', 'Install App');
      } else {
        setShowGuideModal(true);
      }
    } else {
      setShowGuideModal(true);
    }
  };

  if (variant === 'profile') {
    return (
      <>
        <div className="p-4 bg-gradient-to-r from-[#102A46]/10 to-[#F58220]/10 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#102A46] text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
              <AppIcon name="Download" size={20} className="text-[#F58220]" />
            </div>
            <div>
              <p className="font-extrabold text-sm text-[#102A46]">Install RoadGuard India App</p>
              <p className="text-xs text-[#667085]">
                Install as a standalone app with instant launcher icon and offline caching
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            disabled={isInstalling}
            className="px-4 py-2.5 bg-[#102A46] hover:bg-[#1A3F66] text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 focus-ring shrink-0"
          >
            {isInstalling ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <AppIcon name="Download" size={15} />
            )}
            <span>Install App</span>
          </button>
        </div>

        <InstallInstructionsModal
          isOpen={showGuideModal}
          onClose={() => setShowGuideModal(false)}
        />
      </>
    );
  }

  // Navbar button variant
  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        disabled={isInstalling}
        title="Install RoadGuard App"
        className={`px-3 py-1.5 rounded-xl bg-[#102A46] text-white text-xs font-bold hover:bg-[#1A3F66] active:scale-95 transition-all shadow-sm flex items-center gap-1.5 focus-ring ${className}`}
      >
        {isInstalling ? (
          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <AppIcon name="Download" size={14} className="text-[#F58220]" />
        )}
        <span className="hidden sm:inline">Install App</span>
      </button>

      <InstallInstructionsModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
      />
    </>
  );
};
