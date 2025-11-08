import type { Page } from '../../hooks/useNavigation';

interface TabNavigationProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
  hasSelectedProject: boolean;
}

export default function TabNavigation({ currentPage, onPageChange, hasSelectedProject }: TabNavigationProps) {
  const tabs: { id: Page; label: string; disabled?: boolean }[] = [
    { id: 'projects', label: 'Projects' },
    { id: 'record', label: 'Record' },
    { id: 'select', label: 'Select', disabled: !hasSelectedProject },
    { id: 'export', label: 'Export', disabled: !hasSelectedProject },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/5 backdrop-blur-xl border-t border-white/10">
      <div className="flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && onPageChange(tab.id)}
            disabled={tab.disabled}
            className={`
              flex-1 py-4 text-center font-medium transition-all duration-300
              ${currentPage === tab.id 
                ? 'bg-accent text-white shadow-glow-accent' 
                : tab.disabled
                  ? 'text-text-tertiary cursor-not-allowed'
                  : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
