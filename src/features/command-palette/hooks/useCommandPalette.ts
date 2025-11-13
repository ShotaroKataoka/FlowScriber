import { useMemo, useState, useCallback } from 'react';
import type { CommandItem, Screen } from '@/features/command-palette/commands';

const RECENT_COMMANDS_KEY = 'flowscriber_recent_commands';
const MAX_RECENT = 5;

export function useCommandPalette(commands: CommandItem[], screen: Screen) {

  // Recent commands
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    const stored = localStorage.getItem(RECENT_COMMANDS_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  // Filter commands by context
  const filteredCommands = useMemo(() => {
    return commands.filter(cmd => 
      cmd.context === 'global' || cmd.context === screen
    );
  }, [commands, screen]);

  // Recent commands
  const recentCommands = useMemo(() => {
    return recentIds
      .map(id => filteredCommands.find(cmd => cmd.id === id))
      .filter((cmd): cmd is CommandItem => cmd !== undefined)
      .slice(0, MAX_RECENT);
  }, [recentIds, filteredCommands]);

  // Other commands (not in recent)
  const otherCommands = useMemo(() => {
    return filteredCommands.filter(cmd => !recentIds.includes(cmd.id));
  }, [filteredCommands, recentIds]);

  // Add to recent
  const addRecent = useCallback((commandId: string) => {
    setRecentIds(prev => {
      const filtered = prev.filter(id => id !== commandId);
      const updated = [commandId, ...filtered].slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_COMMANDS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return {
    screen,
    recentCommands,
    otherCommands,
    addRecent,
  };
}
