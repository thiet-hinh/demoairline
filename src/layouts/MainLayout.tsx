import React from 'react';
import { useDemoControl } from '../contexts/DemoControlContext';
import { Footer } from '../components/layout/Footer';
import { VnaLeftSidebar } from '../components/layout/VnaLeftSidebar';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { dsmLayout } = useDemoControl();
  const padLeft = dsmLayout.sidebarCollapsed ? 'lg:pl-[68px]' : 'lg:pl-[200px]';

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <VnaLeftSidebar />
      <div className={`flex-1 flex flex-col transition-all duration-200 ${padLeft}`}>
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
};
