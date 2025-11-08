import { KBarProvider, KBarPortal, KBarPositioner, KBarAnimator, KBarSearch, KBarResults, useMatches, ActionImpl } from 'kbar';
import { ReactNode } from 'react';
import { Plus, Play, Download, Settings, FolderOpen } from 'lucide-react';

interface CommandPaletteProps {
  children: ReactNode;
  onNewRecording?: () => void;
  onOpenProject?: () => void;
  onCaptureFrame?: () => void;
  onExport?: () => void;
}

export default function CommandPalette({ 
  children, 
  onNewRecording,
  onOpenProject,
  onCaptureFrame,
  onExport,
}: CommandPaletteProps) {
  const actions = [
    {
      id: 'new-recording',
      name: 'New Recording',
      shortcut: ['n'],
      keywords: 'new recording start',
      perform: onNewRecording,
      icon: <Play className="w-5 h-5" />,
    },
    {
      id: 'open-project',
      name: 'Open Project',
      shortcut: ['o'],
      keywords: 'open project',
      perform: onOpenProject,
      icon: <FolderOpen className="w-5 h-5" />,
    },
    {
      id: 'capture-frame',
      name: 'Capture Frame',
      shortcut: ['space'],
      keywords: 'capture frame screenshot',
      perform: onCaptureFrame,
      icon: <Plus className="w-5 h-5" />,
    },
    {
      id: 'export',
      name: 'Export to PowerPoint',
      shortcut: ['e'],
      keywords: 'export powerpoint ppt',
      perform: onExport,
      icon: <Download className="w-5 h-5" />,
    },
    {
      id: 'settings',
      name: 'Settings',
      shortcut: [','],
      keywords: 'settings preferences',
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  return (
    <KBarProvider actions={actions}>
      <KBarPortal>
        <KBarPositioner className="bg-black/60 backdrop-blur-md z-50">
          <KBarAnimator className="w-full max-w-2xl bg-white/8 backdrop-blur-xl border border-white/12 rounded-2xl shadow-2xl overflow-hidden">
            <KBarSearch 
              className="w-full px-6 py-4 bg-transparent border-b border-white/10 text-text-primary placeholder:text-text-tertiary focus:outline-none text-lg"
              placeholder="Type a command or search..."
            />
            <RenderResults />
          </KBarAnimator>
        </KBarPositioner>
      </KBarPortal>
      {children}
    </KBarProvider>
  );
}

function RenderResults() {
  const { results } = useMatches();

  return (
    <KBarResults
      items={results}
      onRender={({ item, active }) =>
        typeof item === 'string' ? (
          <div className="px-6 py-2 text-xs text-text-tertiary uppercase tracking-wider">
            {item}
          </div>
        ) : (
          <ResultItem action={item} active={active} />
        )
      }
    />
  );
}

function ResultItem({ action, active }: { action: ActionImpl; active: boolean }) {
  return (
    <div
      className={`px-6 py-3 flex items-center gap-4 cursor-pointer transition-colors ${
        active ? 'bg-white/10' : 'bg-transparent'
      }`}
    >
      <div className="text-text-secondary">{action.icon}</div>
      <div className="flex-1">
        <div className="text-text-primary font-medium">{action.name}</div>
      </div>
      {action.shortcut && (
        <div className="flex gap-1">
          {action.shortcut.map((key) => (
            <kbd
              key={key}
              className="px-2 py-1 bg-white/10 rounded text-xs text-text-secondary"
            >
              {key === 'space' ? '␣' : key.toUpperCase()}
            </kbd>
          ))}
        </div>
      )}
    </div>
  );
}
