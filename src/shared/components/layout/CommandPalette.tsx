import { KBarProvider, KBarPortal, KBarPositioner, KBarAnimator, KBarSearch, KBarResults, useMatches, ActionImpl, type Action } from 'kbar';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { Plus, Play, Download, Settings, Folder } from 'lucide-react';
import type { Project } from '@/features/projects/hooks/useProject';

interface CommandPaletteProps {
  children: ReactNode;
  projects: Project[];
  currentProject: Project | null;
  onNewRecording?: () => void;
  onNewProject?: () => void;
  onProjectSelect?: (project: Project) => void;
  onCaptureFrame?: () => void;
  onExport?: () => void;
}

export default function CommandPalette({ 
  children,
  projects,
  currentProject,
  onNewRecording,
  onNewProject,
  onProjectSelect,
  onCaptureFrame,
  onExport,
}: CommandPaletteProps) {
  const actions = useMemo(() => {
    const baseActions: Action[] = [
      {
        id: 'new-recording',
        name: 'New Recording',
        shortcut: ['n'],
        keywords: 'new recording start',
        perform: onNewRecording,
        icon: <Play className="w-5 h-5" />,
        section: 'Actions',
      },
      {
        id: 'new-project',
        name: 'New Project',
        shortcut: ['shift', 'n'],
        keywords: 'new project create',
        perform: onNewProject,
        icon: <Plus className="w-5 h-5" />,
        section: 'Actions',
      },
      {
        id: 'capture-frame',
        name: 'Capture Frame',
        shortcut: ['space'],
        keywords: 'capture frame screenshot',
        perform: onCaptureFrame,
        icon: <Plus className="w-5 h-5" />,
        section: 'Actions',
      },
      {
        id: 'export',
        name: 'Export to PowerPoint',
        shortcut: ['e'],
        keywords: 'export powerpoint ppt',
        perform: onExport,
        icon: <Download className="w-5 h-5" />,
        section: 'Actions',
      },
      {
        id: 'settings',
        name: 'Settings',
        shortcut: [','],
        keywords: 'settings preferences',
        icon: <Settings className="w-5 h-5" />,
        section: 'Actions',
      },
    ];

    // Add project switching actions
    const projectActions: Action[] = projects.map((project) => ({
      id: `project-${project.id}`,
      name: project.name,
      keywords: `switch project ${project.name}`,
      perform: () => onProjectSelect?.(project),
      icon: currentProject?.id === project.id ? (
        <div className="w-2 h-2 bg-accent rounded-full" />
      ) : (
        <Folder className="w-5 h-5" />
      ),
      section: 'Projects',
    }));

    return [...baseActions, ...projectActions];
  }, [projects, currentProject, onNewRecording, onNewProject, onProjectSelect, onCaptureFrame, onExport]);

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
      {action.shortcut && action.shortcut.length > 0 && (
        <div className="flex gap-1">
          {action.shortcut.map((key) => (
            <kbd
              key={key}
              className="px-2 py-1 bg-white/10 rounded text-xs text-text-secondary"
            >
              {key === 'space' ? '␣' : key === 'shift' ? '⇧' : key.toUpperCase()}
            </kbd>
          ))}
        </div>
      )}
    </div>
  );
}
