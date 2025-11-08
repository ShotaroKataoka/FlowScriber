import { ReactNode } from 'react';
import TabNavigation from './TabNavigation';
import type { Page } from '../../hooks/useNavigation';

interface AppLayoutProps {
  children: ReactNode;
  currentPage: Page;
  onPageChange: (page: Page) => void;
  hasSelectedProject: boolean;
}

export default function AppLayout({ children, currentPage, onPageChange, hasSelectedProject }: AppLayoutProps) {
  return (
    <div className="h-screen flex flex-col bg-bg-primary">
      <main className="flex-1 overflow-auto pb-16">
        {children}
      </main>
      <TabNavigation 
        currentPage={currentPage}
        onPageChange={onPageChange}
        hasSelectedProject={hasSelectedProject}
      />
    </div>
  );
}
