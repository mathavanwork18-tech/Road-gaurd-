import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { TopNavbar } from '../navigation/TopNavbar';
import { MobileNavigation } from '../navigation/MobileNavigation';
import { Sidebar } from '../navigation/Sidebar';
import { RouteErrorBoundary } from '../../app/error-boundaries/RouteErrorBoundary';

interface AppLayoutProps {
  onReplaySplash?: () => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ onReplaySplash }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <TopNavbar
        role="public"
        onToggleSidebar={() => setSidebarOpen(true)}
        onReplaySplash={onReplaySplash}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Desktop Sidebar */}
        <Sidebar
          role="public"
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content Area Protected by Route Error Boundary */}
        <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-8 pb-24 lg:pb-10">
          <RouteErrorBoundary routeName="public">
            <Outlet />
          </RouteErrorBoundary>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNavigation />
    </div>
  );
};
