import type { ReactNode } from 'react';
import TabNavigation from './TabNavigation';
import Background from '@/shared/components/layout/Background';
import type { Page } from '@/features/timeline/hooks/useNavigation';

interface AppLayoutProps {
  children: ReactNode;
  currentPage: Page;
  onPageChange: (page: Page) => void;
  hasSelectedProject: boolean;
}

export default function AppLayout({ children, currentPage, onPageChange, hasSelectedProject }: AppLayoutProps) {
  return (
    <>
      <Background />
      <div className="h-screen flex flex-col relative">
        <main className="flex-1 overflow-auto pb-16">
          {children}
        </main>
        <TabNavigation 
          currentPage={currentPage}
          onPageChange={onPageChange}
          hasSelectedProject={hasSelectedProject}
        />
      </div>
    </>
  );
}
