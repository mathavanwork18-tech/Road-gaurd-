import React, { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRouter } from './router/AppRouter';
import { LanguageProvider } from '../localization/LanguageContext';
import { ToastProvider } from '../components/feedback/ToastContext';
import { SplashScreen } from '../components/feedback/SplashScreen';
import { UpdateAvailableBanner } from '../components/pwa/UpdateAvailableBanner';
import { OfflineBanner } from '../components/feedback/OfflineBanner';
import { GlobalErrorBoundary } from './error-boundaries/GlobalErrorBoundary';

export const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <GlobalErrorBoundary>
      <LanguageProvider>
        <ToastProvider>
          <BrowserRouter>
            <OfflineBanner />
            {showSplash && (
              <SplashScreen
                durationMs={2000}
                onComplete={() => setShowSplash(false)}
              />
            )}
            <AppRouter onReplaySplash={() => setShowSplash(true)} />
            <UpdateAvailableBanner />
          </BrowserRouter>
        </ToastProvider>
      </LanguageProvider>
    </GlobalErrorBoundary>
  );
};
