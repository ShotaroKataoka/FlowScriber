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
  HelpCircle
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
  onOpenSettings: () => void,
  onOpenHelp: () => void
): CommandItem[] => [
  // Global commands
  {
    id: 'settings',
    label: 'Open Settings',
    icon: Settings,
    shortcut: '⌘,',
    context: 'global',
    action: onOpenSettings,
  },
  {
    id: 'help',
    label: 'Help & Shortcuts',
    icon: HelpCircle,
    shortcut: '⌘/',
    context: 'global',
    action: onOpenHelp,
  },
  
  // Empty state
  {
    id: 'start',
    label: 'Start New Recording',
    icon: Circle,
    shortcut: '⌘N',
    context: 'empty',
    action: onStartRecording,
  },
  {
    id: 'search',
    label: 'Search Projects',
    icon: Search,
    shortcut: '⌘F',
    context: 'empty',
    action: () => {
      // Focus search input in EmptyState
      const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
      }
    },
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
    shortcut: '⌘E',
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
];
