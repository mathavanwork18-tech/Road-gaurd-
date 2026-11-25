import React, { useState, useEffect } from 'react';
import { AppIcon } from '../icons/AppIcon';
import { playHapticFeedback } from '../animations/animationConfig';
import { useLanguage } from '../../localization/LanguageContext';

interface InstallInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export type PlatformType = 'android' | 'ios' | 'windows' | 'mac';

export const InstallInstructionsModal: React.FC<InstallInstructionsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { t } = useLanguage();
  const [platform, setPlatform] = useState<PlatformType>('android');

  // Detect platform
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      setPlatform('ios');
    } else if (/android/.test(ua)) {
      setPlatform('android');
    } else if (/macintosh|mac os x/.test(ua)) {
      setPlatform('mac');
    } else {
      setPlatform('windows');
    }
  }, []);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scale-check">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo/roadguard-logo.jpg"
              alt="RoadGuard Logo"
              className="w-11 h-11 rounded-2xl object-cover shadow-sm border border-slate-100"
            />
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-[#102A46]">
                Install RoadGuard India
              </h3>
              <p className="text-xs text-[#667085]">
                Fast 1-tap launcher, full offline caching, and instant road alerts
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              playHapticFeedback();
              onClose();
            }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
          >
            <AppIcon name="X" size={18} />
          </button>
        </div>

        {/* Platform Selector Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl">
          {[
            { id: 'android', label: 'Android' },
            { id: 'ios', label: 'iPhone / iPad' },
            { id: 'windows', label: 'Windows PC' },
            { id: 'mac', label: 'macOS' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                playHapticFeedback();
                setPlatform(item.id as PlatformType);
              }}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all text-center ${
                platform === item.id
                  ? 'bg-white text-[#102A46] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Instructions content based on platform */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-3">
          {platform === 'ios' && (
            <ol className="space-y-2.5 text-slate-700 list-decimal list-inside leading-relaxed">
              <li>
                Open RoadGuard in <strong>Safari</strong> on your iPhone or iPad.
              </li>
              <li>
                Tap the <strong>Share</strong> button (box with an upward arrow) in the bottom toolbar.
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Tap <strong>Add</strong> in the top-right corner to place RoadGuard on your home screen.
              </li>
            </ol>
          )}

          {platform === 'android' && (
            <ol className="space-y-2.5 text-slate-700 list-decimal list-inside leading-relaxed">
              <li>
                Open RoadGuard in <strong>Google Chrome</strong> or supported Android browser.
              </li>
              <li>
                Tap the three-dot menu <strong>(⋮)</strong> in the top right.
              </li>
              <li>
                Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.
              </li>
              <li>
                Confirm by tapping <strong>Install</strong> to add RoadGuard to your app drawer.
              </li>
            </ol>
          )}

          {platform === 'windows' && (
            <ol className="space-y-2.5 text-slate-700 list-decimal list-inside leading-relaxed">
              <li>
                Open RoadGuard in <strong>Chrome</strong> or <strong>Microsoft Edge</strong>.
              </li>
              <li>
                Look for the <strong>App Install icon (⊕ or computer with arrow)</strong> on the right side of the address bar.
              </li>
              <li>
                Click <strong>Install</strong> to launch RoadGuard as a standalone desktop application.
              </li>
            </ol>
          )}

          {platform === 'mac' && (
            <ol className="space-y-2.5 text-slate-700 list-decimal list-inside leading-relaxed">
              <li>
                In <strong>Safari (macOS Sonoma+)</strong>: Choose <strong>File → Add to Dock</strong>.
              </li>
              <li>
                In <strong>Google Chrome</strong>: Click the install icon in the address bar or <strong>Menu → Save and Share → Install page as app</strong>.
              </li>
            </ol>
          )}
        </div>

        {/* Bottom Done button */}
        <div className="flex justify-end">
          <button
            onClick={() => {
              playHapticFeedback();
              onClose();
            }}
            className="w-full sm:w-auto px-6 py-2.5 bg-[#102A46] text-white rounded-xl text-xs font-bold hover:bg-[#1A3F66] transition-all shadow-sm active:scale-95"
          >
            {t.common.close}
          </button>
        </div>
      </div>
    </div>
  );
};
