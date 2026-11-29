import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { WelcomePage } from '../../pages/welcome/WelcomePage';
import { PublicDashboard } from '../../pages/public/dashboard/PublicDashboard';
import { ReportViolationPage } from '../../pages/public/report-violation/ReportViolationPage';
import { ReportHazardPage } from '../../pages/public/report-hazard/ReportHazardPage';
import { MyReportsPage } from '../../pages/public/my-reports/MyReportsPage';
import { CommunityUpdatesPage } from '../../pages/public/community-updates/CommunityUpdatesPage';
import { RiskMapPage } from '../../pages/public/risk-map/RiskMapPage';
import { NotificationsPage } from '../../pages/public/notifications/NotificationsPage';
import { ProfilePage } from '../../pages/public/profile/ProfilePage';
import { NotFoundPage } from '../../pages/public/not-found/NotFoundPage';
import { PoliceLoginPage } from '../../pages/police/login/PoliceLoginPage';
import { PoliceDashboard } from '../../pages/police/dashboard/PoliceDashboard';
import { ReportManagementPage } from '../../pages/police/report-management/ReportManagementPage';
import { PoliceAnalyticsPage } from '../../pages/police/analytics/PoliceAnalyticsPage';
import { AppLayout } from '../../components/layout/AppLayout';
import { PoliceLayout } from '../../components/layout/PoliceLayout';
import { ScrollToTop } from '../../components/navigation/ScrollToTop';

interface AppRouterProps {
  onReplaySplash: () => void;
}

export const AppRouter: React.FC<AppRouterProps> = ({ onReplaySplash }) => {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Welcome Screen */}
        <Route path="/" element={<WelcomePage />} />

        {/* Public Citizen Flow with Layout */}
        <Route element={<AppLayout onReplaySplash={onReplaySplash} />}>
          <Route path="/dashboard" element={<PublicDashboard />} />
          <Route path="/report-violation" element={<ReportViolationPage />} />
          <Route path="/report-hazard" element={<ReportHazardPage />} />
          <Route path="/my-reports" element={<MyReportsPage />} />
          <Route path="/community-updates" element={<CommunityUpdatesPage />} />
          <Route path="/risk-map" element={<RiskMapPage />} />
          <Route path="/map" element={<Navigate to="/risk-map" replace />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          {/* Catch-all 404 Route inside AppLayout */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Police Official Flow */}
        <Route path="/police/login" element={<PoliceLoginPage />} />
        <Route element={<PoliceLayout onReplaySplash={onReplaySplash} />}>
          <Route path="/police/dashboard" element={<PoliceDashboard />} />
          <Route path="/police/report-management" element={<ReportManagementPage />} />
          <Route path="/police/analytics" element={<PoliceAnalyticsPage />} />
        </Route>
      </Routes>
  </>
  );
};
