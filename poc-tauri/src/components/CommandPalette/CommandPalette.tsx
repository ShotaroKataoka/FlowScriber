import { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import type { CommandItem, Screen } from './commands';
import { useCommandPalette } from './useCommandPalette';
import './styles.css';

interface CommandPaletteProps {
  commands: CommandItem[];
  screen: Screen;
}

export function CommandPalette({ commands, screen }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [executing, setExecuting] = useState<string | null>(null);
  const { recentCommands, otherCommands, addRecent } = useCommandPalette(commands, screen);

  // Cmd+K / Ctrl+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const handleSelect = async (cmd: CommandItem) => {
    try {
      setExecuting(cmd.id);
      await Promise.resolve(cmd.action());
      addRecent(cmd.id);
      setOpen(false);
    } catch (error) {
      console.error('Command execution failed:', error);
      // Keep palette open on error
    } finally {
      setExecuting(null);
    }
  };

  return (
    <Command.Dialog 
      open={open} 
      onOpenChange={setOpen}
      className="fixed inset-0 z-50"
      label="Command Palette"
    >
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm" 
        style={{ animation: 'fadeIn 0.2s ease-out' }}
        onClick={() => setOpen(false)}
      />
      
      {/* Palette */}
      <div className="fixed inset-0 flex items-start justify-center pt-[20vh] px-4 pointer-events-none" style={{ animation: 'slideIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        <div className="w-full max-w-2xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_10px_40px_-10px_rgba(0,0,0,0.4),0_20px_60px_-20px_rgba(0,0,0,0.3)] overflow-hidden pointer-events-auto">
          <Command className="command-root">
            <Command.Input 
              placeholder="Type a command or search..." 
              className="w-full px-6 py-4 bg-transparent border-0 border-b border-white/10 text-white placeholder-gray-400 outline-none text-base"
            />
            <Command.List className="max-h-[400px] overflow-y-auto p-2">
              <Command.Empty className="px-4 py-8 text-center text-gray-400 text-sm">
                No results found.
              </Command.Empty>
              
              {/* Recent Commands */}
              {recentCommands.length > 0 && (
                <Command.Group 
                  heading="Recent" 
                  className="px-2 py-2"
                >
                  <div className="px-2 pb-2 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Recent
                  </div>
                  {recentCommands.map(cmd => (
                    <CommandItemComponent 
                      key={cmd.id} 
                      command={cmd} 
                      onSelect={handleSelect}
                      isExecuting={executing === cmd.id}
                    />
                  ))}
                </Command.Group>
              )}
              
              {/* Other Commands */}
              <Command.Group 
                heading="Commands" 
                className="px-2 py-2"
              >
                {recentCommands.length > 0 && (
                  <div className="px-2 pb-2 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Commands
                  </div>
                )}
                {otherCommands.map(cmd => (
                  <CommandItemComponent 
                    key={cmd.id} 
                    command={cmd} 
                    onSelect={handleSelect}
                    isExecuting={executing === cmd.id}
                  />
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </div>
      </div>
    </Command.Dialog>
  );
}

interface CommandItemComponentProps {
  command: CommandItem;
  onSelect: (cmd: CommandItem) => void;
  isExecuting: boolean;
}

function CommandItemComponent({ command, onSelect, isExecuting }: CommandItemComponentProps) {
  const Icon = command.icon;
  
  return (
    <Command.Item
      value={command.label}
      onSelect={() => onSelect(command)}
      disabled={isExecuting}
      className={`
        flex items-center px-4 py-3 rounded-lg cursor-pointer
        transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]
        hover:bg-white/5 hover:scale-[1.02]
        active:scale-[0.98]
        aria-selected:bg-orange-500/10 
        aria-selected:shadow-[0_0_0_1px_rgba(255,107,0,0.2),0_0_20px_rgba(255,107,0,0.1)]
        aria-selected:scale-[1.02]
        ${isExecuting ? 'opacity-50 cursor-wait' : ''}
      `}
    >
      <Icon className={`w-4 h-4 mr-3 text-gray-400 transition-all ${isExecuting ? 'animate-pulse' : ''}`} />
      <span className="flex-1 text-white text-sm font-medium">{command.label}</span>
      {command.shortcut && (
        <kbd className="ml-auto text-xs text-gray-400 font-mono">
          {command.shortcut}
        </kbd>
      )}
    </Command.Item>
  );
}
