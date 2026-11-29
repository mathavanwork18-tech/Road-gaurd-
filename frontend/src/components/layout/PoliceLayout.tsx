import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { TopNavbar } from '../navigation/TopNavbar';
import { Sidebar } from '../navigation/Sidebar';
import { PoliceMobileNavigation } from '../navigation/PoliceMobileNavigation';
import { RouteErrorBoundary } from '../../app/error-boundaries/RouteErrorBoundary';

interface PoliceLayoutProps {
  onReplaySplash?: () => void;
}

export const PoliceLayout: React.FC<PoliceLayoutProps> = ({ onReplaySplash }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9]">
      <TopNavbar
        role="police"
        onToggleSidebar={() => setSidebarOpen(true)}
        onReplaySplash={onReplaySplash}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar
          role="police"
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 px-3.5 py-4 sm:px-6 lg:px-8 pb-24 lg:pb-10">
          <RouteErrorBoundary routeName="police">
            <Outlet />
          </RouteErrorBoundary>
        </main>
      </div>

      {/* Dedicated Police Mobile Bottom Navigation */}
      <PoliceMobileNavigation />
    </div>
  );
};
