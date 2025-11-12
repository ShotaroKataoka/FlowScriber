import { 
  Search, 
  Settings, 
  Circle, 
  Square, 
  Download,
  Play,
  Trash2,
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';

export type Screen = 'empty' | 'recording' | 'timeline';

export interface CommandItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  action: () => void;
  context: 'global' | Screen;
}

export const createCommands = (
  onStartRecording: () => void,
  onStopRecording: () => void,
  onExport: () => void,
  onCaptureFrame: () => void,
  onPlayPause: () => void,
  onDeleteFrame: () => void,
  onNextFrame: () => void,
  onPrevFrame: () => void,
  onRewind: () => void,
  onForward: () => void,
  onOpenSettings: () => void,
  onSearchProjects: () => void
): CommandItem[] => [
  // Global commands
  {
    id: 'search',
    label: 'Search Projects',
    icon: Search,
    context: 'global',
    action: onSearchProjects,
  },
  {
    id: 'settings',
    label: 'Open Settings',
    icon: Settings,
    shortcut: '⌘,',
    context: 'global',
    action: onOpenSettings,
  },
  
  // Empty state
  {
    id: 'start',
    label: 'Start New Recording',
    icon: Circle,
    context: 'empty',
    action: onStartRecording,
  },
  
  // Recording
  {
    id: 'stop',
    label: 'Stop Recording',
    icon: Square,
    shortcut: 'Space',
    context: 'recording',
    action: onStopRecording,
  },
  
  // Timeline
  {
    id: 'capture',
    label: 'Capture Frame',
    icon: Circle,
    shortcut: 'C',
    context: 'timeline',
    action: onCaptureFrame,
  },
  {
    id: 'export',
    label: 'Export to PowerPoint',
    icon: Download,
    context: 'timeline',
    action: onExport,
  },
  {
    id: 'play-pause',
    label: 'Play/Pause',
    icon: Play,
    shortcut: 'Space',
    context: 'timeline',
    action: onPlayPause,
  },
  {
    id: 'delete',
    label: 'Delete Selected Frame',
    icon: Trash2,
    shortcut: 'Delete',
    context: 'timeline',
    action: onDeleteFrame,
  },
  {
    id: 'next',
    label: 'Jump to Next Frame',
    icon: ArrowDown,
    shortcut: '↓',
    context: 'timeline',
    action: onNextFrame,
  },
  {
    id: 'prev',
    label: 'Jump to Previous Frame',
    icon: ArrowUp,
    shortcut: '↑',
    context: 'timeline',
    action: onPrevFrame,
  },
  {
    id: 'rewind',
    label: 'Rewind 0.1s',
    icon: ArrowLeft,
    shortcut: '←',
    context: 'timeline',
    action: onRewind,
  },
  {
    id: 'forward',
    label: 'Forward 0.1s',
    icon: ArrowRight,
    shortcut: '→',
    context: 'timeline',
    action: onForward,
  },
];
