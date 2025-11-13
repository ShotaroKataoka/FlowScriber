import { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { Loader2 } from 'lucide-react';
import type { CommandItem, Screen } from '@/features/command-palette/commands';
import { useCommandPalette } from '@/features/command-palette/hooks/useCommandPalette';
import '../styles.css';

interface CommandPaletteProps {
  commands: CommandItem[];
  screen: Screen;
}

export function CommandPalette({ commands, screen }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [executing, setExecuting] = useState<string | null>(null);
  
  // Filter commands by context
  const filteredCommands = commands.filter(cmd => 
    cmd.context === 'global' || cmd.context === screen
  );
  
  const { recentCommands, otherCommands, addRecent } = useCommandPalette(filteredCommands, screen);

  // Cmd+K / Ctrl+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    const openPalette = () => {
      setOpen(true);
    };

    document.addEventListener('keydown', down);
    window.addEventListener('open-command-palette', openPalette);
    return () => {
      document.removeEventListener('keydown', down);
      window.removeEventListener('open-command-palette', openPalette);
    };
  }, []);

  const handleSelect = async (cmd: CommandItem) => {
    try {
      setExecuting(cmd.id);
      await Promise.resolve(cmd.action());
      addRecent(cmd.id);
      setOpen(false);
    } catch (error) {
      console.error('Command execution failed:', error);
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
        className="
          fixed inset-0
          bg-black/60
          backdrop-blur-sm
          animate-in fade-in
          duration-200
        " 
        onClick={() => setOpen(false)}
      />
      
      {/* Palette */}
      <div className="
        fixed inset-0
        flex items-start justify-center
        pt-[20vh] px-4
        pointer-events-none
      ">
        <div className="
          w-full max-w-2xl
          bg-white/5
          backdrop-blur-xl
          border border-white/10
          rounded-2xl
          shadow-[0_20px_60px_-20px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.05)]
          overflow-hidden
          pointer-events-auto
          animate-in slide-in-from-top-4 fade-in zoom-in-95
          duration-300
        ">
          <Command className="command-root">
            <Command.Input 
              placeholder="Type a command or search..." 
              className="
                w-full px-6 py-4
                bg-transparent
                border-0 border-b border-white/10
                text-white text-base
                placeholder-text-tertiary
                outline-none
                focus:border-accent/30
                transition-colors duration-200
              "
            />
            <Command.List className="max-h-[400px] overflow-y-auto p-2">
              <Command.Empty className="
                px-4 py-12
                text-center
                text-text-secondary text-sm
              ">
                <div className="w-8 h-8 mx-auto mb-3 opacity-50">🔍</div>
                <p>No results found.</p>
              </Command.Empty>
              
              {/* Recent Commands */}
              {recentCommands.length > 0 && (
                <Command.Group className="px-2 py-2">
                  <div className="
                    px-2 py-2 mb-2
                    text-xs font-semibold
                    text-text-tertiary
                    uppercase tracking-wider
                    flex items-center gap-2
                  ">
                    <div className="h-px flex-1 bg-white/10" />
                    <span>Recent</span>
                    <div className="h-px flex-1 bg-white/10" />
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
              <Command.Group className="px-2 py-2">
                {recentCommands.length > 0 && (
                  <div className="
                    px-2 py-2 mb-2
                    text-xs font-semibold
                    text-text-tertiary
                    uppercase tracking-wider
                    flex items-center gap-2
                  ">
                    <div className="h-px flex-1 bg-white/10" />
                    <span>Commands</span>
                    <div className="h-px flex-1 bg-white/10" />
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
        group
        relative
        flex items-center gap-3
        px-4 py-3
        rounded-xl
        cursor-pointer
        transition-all duration-[var(--duration-fast)]
        hover:bg-white/10
        hover:scale-[1.02]
        hover:shadow-[0_0_20px_rgba(255,153,0,0.1)]
        active:scale-[0.98]
        aria-selected:bg-accent/10
        aria-selected:border aria-selected:border-accent/30
        aria-selected:shadow-[0_0_24px_rgba(255,153,0,0.2)]
        aria-selected:scale-[1.02]
        ${isExecuting ? 'opacity-50 cursor-wait' : ''}
      `}
    >
      {/* Icon with animation */}
      <Icon className={`
        w-5 h-5
        text-text-secondary
        group-hover:text-accent
        group-aria-selected:text-accent
        transition-all duration-[var(--duration-fast)]
        group-hover:scale-110
        ${isExecuting ? 'animate-pulse' : ''}
      `} />
      
      {/* Label */}
      <span className="
        flex-1
        text-sm font-medium
        text-text-primary
        group-aria-selected:text-accent
      ">
        {command.label}
      </span>
      
      {/* Shortcut */}
      {command.shortcut && (
        <kbd className="
          px-2 py-1
          text-xs font-mono
          text-text-tertiary
          bg-white/5
          border border-white/10
          rounded-md
          group-aria-selected:text-accent
          group-aria-selected:border-accent/30
          transition-colors duration-[var(--duration-fast)]
        ">
          {command.shortcut}
        </kbd>
      )}
      
      {/* Loading overlay */}
      {isExecuting && (
        <div className="
          absolute inset-0
          flex items-center justify-center
          bg-black/20 backdrop-blur-sm
          rounded-xl
        ">
          <Loader2 className="w-5 h-5 text-accent animate-spin" />
        </div>
      )}
    </Command.Item>
  );
}
