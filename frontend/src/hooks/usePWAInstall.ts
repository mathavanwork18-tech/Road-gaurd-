import { useState, useEffect, useCallback } from 'react';

export type PWAInstallState =
  | 'install_available' // beforeinstallprompt fired, can show browser prompt
  | 'standalone' // already installed & launched in standalone window
  | 'installed' // appinstalled fired
  | 'instructions_needed' // browser doesn't fire beforeinstallprompt (iOS, Firefox, etc.)
  | 'unsupported'; // environment has no standalone or PWA capability

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export const usePWAInstall = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installState, setInstallState] = useState<PWAInstallState>('instructions_needed');
  const [isInstalling, setIsInstalling] = useState(false);
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);

  // Detect standalone mode
  const checkIsStandalone = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    const isStandaloneWindow = window.matchMedia('(display-mode: standalone)').matches;
    const isIOSStandalone = (window.navigator as any).standalone === true;
    return Boolean(isStandaloneWindow || isIOSStandalone);
  }, []);

  useEffect(() => {
    // 1. Initial check for standalone mode
    if (checkIsStandalone()) {
      setInstallState('standalone');
      return;
    }

    // 2. Listen for beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setInstallState('install_available');
    };

    // 3. Listen for appinstalled
    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setInstallState('installed');
      setIsInstalling(false);
    };

    // 4. Listen for SW update
    const handleUpdateAvailable = () => {
      setIsUpdateAvailable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('roadguard_sw_update_available', handleUpdateAvailable);

    // Re-check on display mode change
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setInstallState('standalone');
      }
    };
    mediaQuery.addEventListener('change', handleMediaChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('roadguard_sw_update_available', handleUpdateAvailable);
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, [checkIsStandalone]);

  // Trigger the actual native installation prompt
  const triggerInstallPrompt = useCallback(async (): Promise<'accepted' | 'dismissed' | 'manual_needed'> => {
    if (!deferredPrompt) {
      return 'manual_needed';
    }

    try {
      setIsInstalling(true);
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;

      if (choice.outcome === 'accepted') {
        setInstallState('installed');
        setDeferredPrompt(null);
      }
      setIsInstalling(false);
      return choice.outcome;
    } catch (err) {
      console.warn('Installation prompt error:', err);
      setIsInstalling(false);
      return 'manual_needed';
    }
  }, [deferredPrompt]);

  return {
    installState,
    isStandalone: installState === 'standalone' || installState === 'installed',
    canTriggerNativePrompt: Boolean(deferredPrompt && installState === 'install_available'),
    isInstalling,
    isUpdateAvailable,
    triggerInstallPrompt,
  };
};
