# Design: Command Palette実装（Cmd+K）

**Related**: 20251111-0605_command-palette-implementation

## Architecture

### Component Structure

```
src/components/
└── CommandPalette/
    ├── CommandPalette.tsx          # メインコンポーネント
    ├── useCommandPalette.ts        # ロジック・状態管理
    ├── commands.ts                 # コマンド定義
    └── styles.css                  # カスタムスタイル
```

### Data Flow

```
User Input (Cmd+K)
    ↓
CommandPalette Component
    ↓
useCommandPalette Hook
    ├─ 状態検知（screen）
    ├─ コマンドフィルタリング
    └─ 最近使ったコマンド管理
    ↓
Command Execution
    ├─ Navigation（画面遷移）
    ├─ Action（録画開始/停止等）
    └─ State Update（状態更新）
```

---

## Phase 1: 基本実装

### 1.1 cmdk導入

**インストール**:
```bash
npm install cmdk
```

**基本構造**:
```tsx
// src/components/CommandPalette/CommandPalette.tsx
import { Command } from 'cmdk';
import { useEffect, useState } from 'react';

export function CommandPalette() {
  const [open, setOpen] = useState(false);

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

  return (
    <Command.Dialog 
      open={open} 
      onOpenChange={setOpen}
      className="command-palette"
    >
      <Command.Input 
        placeholder="Type a command or search..." 
        className="command-input"
      />
      <Command.List className="command-list">
        <Command.Empty>No results found.</Command.Empty>
        
        <Command.Group heading="Actions">
          <Command.Item onSelect={() => console.log('Start Recording')}>
            Start Recording
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
```

### 1.2 Glassmorphismスタイル

**TailwindCSS v4**:
```tsx
<Command.Dialog 
  className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]"
  overlayClassName="fixed inset-0 bg-black/50 backdrop-blur-sm"
>
  <div className="
    w-full max-w-2xl
    bg-white/5 backdrop-blur-xl
    border border-white/10
    rounded-2xl
    shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_10px_40px_-10px_rgba(0,0,0,0.4),0_20px_60px_-20px_rgba(0,0,0,0.3)]
  ">
    {/* Content */}
  </div>
</Command.Dialog>
```

### 1.3 基本コマンド実装

**コマンド定義**:
```tsx
// src/components/CommandPalette/commands.ts
export interface CommandItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  action: () => void;
  context?: 'global' | 'empty' | 'recording' | 'timeline';
}

export const commands: CommandItem[] = [
  {
    id: 'search',
    label: 'Search Projects...',
    icon: SearchIcon,
    action: () => console.log('Search'),
    context: 'global',
  },
  {
    id: 'start',
    label: 'Start New Recording',
    icon: CircleIcon,
    shortcut: '⌘N',
    action: () => console.log('Start'),
    context: 'empty',
  },
  // ...
];
```

---

## Phase 2: コンテキスト対応

### 2.1 状態管理

**useCommandPalette Hook**:
```tsx
// src/components/CommandPalette/useCommandPalette.ts
import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';

type Screen = 'empty' | 'recording' | 'timeline';

export function useCommandPalette() {
  const location = useLocation();
  
  // 現在の画面を検知
  const screen: Screen = useMemo(() => {
    if (location.pathname === '/') return 'empty';
    if (location.pathname === '/recording') return 'recording';
    if (location.pathname === '/timeline') return 'timeline';
    return 'empty';
  }, [location.pathname]);

  // コンテキストに応じたコマンドをフィルタリング
  const filteredCommands = useMemo(() => {
    return commands.filter(cmd => 
      cmd.context === 'global' || cmd.context === screen
    );
  }, [screen]);

  return { screen, commands: filteredCommands };
}
```

### 2.2 アイコン・ショートカット

**Lucide React**:
```bash
npm install lucide-react
```

**実装**:
```tsx
import { Play, Square, Download, Search, Settings } from 'lucide-react';

<Command.Item 
  key={cmd.id}
  onSelect={cmd.action}
  className="flex items-center px-4 py-3 cursor-pointer"
>
  {cmd.icon && <cmd.icon className="w-4 h-4 mr-3 text-gray-400" />}
  <span className="flex-1">{cmd.label}</span>
  {cmd.shortcut && (
    <kbd className="ml-auto text-xs text-gray-400 font-mono">
      {cmd.shortcut}
    </kbd>
  )}
</Command.Item>
```

### 2.3 グループ分け

**実装**:
```tsx
<Command.List>
  <Command.Empty>No results found.</Command.Empty>
  
  {/* Recent Commands */}
  {recentCommands.length > 0 && (
    <Command.Group heading="Recent">
      {recentCommands.map(cmd => (
        <CommandItemComponent key={cmd.id} command={cmd} />
      ))}
    </Command.Group>
  )}
  
  {/* Actions */}
  <Command.Group heading="Actions">
    {actionCommands.map(cmd => (
      <CommandItemComponent key={cmd.id} command={cmd} />
    ))}
  </Command.Group>
  
  {/* Navigation */}
  <Command.Group heading="Navigation">
    {navCommands.map(cmd => (
      <CommandItemComponent key={cmd.id} command={cmd} />
    ))}
  </Command.Group>
</Command.List>
```

---

## Phase 3: UX強化

### 3.1 最近使ったコマンド

**LocalStorage管理**:
```tsx
const RECENT_COMMANDS_KEY = 'flowscriber_recent_commands';
const MAX_RECENT = 5;

function useRecentCommands() {
  const [recent, setRecent] = useState<string[]>(() => {
    const stored = localStorage.getItem(RECENT_COMMANDS_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  const addRecent = (commandId: string) => {
    setRecent(prev => {
      const filtered = prev.filter(id => id !== commandId);
      const updated = [commandId, ...filtered].slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_COMMANDS_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  return { recent, addRecent };
}
```

### 3.2 Microinteractions

**ホバー・選択アニメーション**:
```css
/* src/components/CommandPalette/styles.css */
[cmdk-item] {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, background-color;
}

[cmdk-item]:hover {
  background: rgba(255, 255, 255, 0.05);
  transform: scale(1.02);
}

[cmdk-item][aria-selected="true"] {
  background: rgba(255, 107, 0, 0.1);
  box-shadow: 
    0 0 0 1px rgba(255, 107, 0, 0.2),
    0 0 20px rgba(255, 107, 0, 0.1);
}

/* 実行時のパルス */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

[cmdk-item].executing {
  animation: pulse 0.5s ease-in-out;
}
```

### 3.3 エラーハンドリング

**実装**:
```tsx
const handleCommand = async (cmd: CommandItem) => {
  try {
    setExecuting(cmd.id);
    await cmd.action();
    addRecent(cmd.id);
    setOpen(false);
  } catch (error) {
    console.error('Command execution failed:', error);
    // Toast notification
    toast.error(`Failed to execute: ${cmd.label}`);
  } finally {
    setExecuting(null);
  }
};
```

---

## Design Specifications

### Colors

**Background**:
- Dialog overlay: `rgba(0, 0, 0, 0.5)` + `backdrop-blur-sm`
- Palette: `rgba(255, 255, 255, 0.05)` + `backdrop-blur-xl`

**Text**:
- Primary: `#FFFFFF`
- Secondary: `#A0A0A0`
- Shortcut: `#666666`

**Accent**:
- Selected: `rgba(255, 107, 0, 0.1)` (AWS Orange)
- Border: `rgba(255, 107, 0, 0.2)`
- Glow: `rgba(255, 107, 0, 0.1)`

### Typography

**Input**:
- Font: Inter
- Size: 16px
- Weight: 400
- Line height: 24px

**Command Label**:
- Font: Inter
- Size: 14px
- Weight: 500
- Line height: 20px

**Shortcut**:
- Font: SF Mono / Menlo
- Size: 12px
- Weight: 400

### Spacing

**Palette**:
- Width: 640px (max-w-2xl)
- Padding: 16px
- Border radius: 16px

**Command Item**:
- Padding: 12px 16px
- Gap: 12px (icon-label)
- Height: 48px

### Shadows

**Multi-layer**:
```css
box-shadow: 
  0 0 0 1px rgba(255, 255, 255, 0.05),
  0 10px 40px -10px rgba(0, 0, 0, 0.4),
  0 20px 60px -20px rgba(0, 0, 0, 0.3);
```

---

## Accessibility

### Keyboard Navigation
- `Cmd+K` / `Ctrl+K`: Open/Close
- `Esc`: Close
- `↑` / `↓`: Navigate items
- `Enter`: Execute command
- `Tab`: Focus input

### ARIA Attributes
- `role="dialog"`
- `aria-label="Command Palette"`
- `aria-selected` for items
- `aria-live="polite"` for results

### Focus Management
- Auto-focus input on open
- Trap focus within dialog
- Restore focus on close

---

## Performance

### Optimization
- Virtual scrolling for large command lists (react-window)
- Debounced search (50ms)
- Memoized command filtering
- GPU-accelerated animations (transform, opacity)

### Metrics
- Time to Interactive: < 100ms
- Search latency: < 50ms
- Animation: 60fps

---
**Created**: 2025-11-11
