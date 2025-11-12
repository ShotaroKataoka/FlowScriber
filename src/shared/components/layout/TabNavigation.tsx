import type { Page } from '@/features/timeline/hooks/useNavigation';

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
              ${tab.disabled
                ? 'text-gray-600 cursor-not-allowed'
                : 'hover:bg-white/5'
              }
            `}
            style={currentPage === tab.id ? {
              backgroundColor: '#FF6A3C',
              color: '#ffffff',
              boxShadow: '0 0 20px rgba(255, 106, 60, 0.3)',
            } : tab.disabled ? {} : {
              color: '#b4bcc8',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
