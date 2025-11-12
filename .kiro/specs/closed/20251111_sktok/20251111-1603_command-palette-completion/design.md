# Design: Command Palette Completion

**Related SPECs**: command-palette-completion

## Design Concept

**"Glass Command Center with Magnetic Feedback"**

世界標準のコマンドパレット（Linear, Raycast）を参考に、FlowScriberのデザイン言語で実装。

## Component Design

### 1. Palette Container

```tsx
<div className="
  w-full max-w-2xl
  bg-white/5
  backdrop-blur-xl
  border border-white/10
  rounded-2xl
  shadow-[0_20px_60px_-20px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.05)]
  overflow-hidden
  animate-in slide-in-from-top-4 fade-in
  duration-300
">
```

### 2. Input Field

```tsx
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
```

### 3. Command Item

```tsx
<Command.Item
  className="
    group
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
  "
>
  {/* Icon with animation */}
  <Icon className="
    w-5 h-5
    text-text-secondary
    group-hover:text-accent
    group-aria-selected:text-accent
    transition-all duration-[var(--duration-fast)]
    group-hover:scale-110
  " />
  
  {/* Label */}
  <span className="
    flex-1
    text-sm font-medium
    text-text-primary
    group-aria-selected:text-accent
  ">
    {label}
  </span>
  
  {/* Shortcut */}
  {shortcut && (
    <kbd className="
      px-2 py-1
      text-xs font-mono
      text-text-tertiary
      bg-white/5
      border border-white/10
      rounded-md
      group-aria-selected:text-accent
      group-aria-selected:border-accent/30
    ">
      {shortcut}
    </kbd>
  )}
</Command.Item>
```

### 4. Section Headers

```tsx
<div className="
  px-4 py-2
  text-xs font-semibold
  text-text-tertiary
  uppercase tracking-wider
  flex items-center gap-2
">
  <div className="h-px flex-1 bg-white/10" />
  <span>Recent</span>
  <div className="h-px flex-1 bg-white/10" />
</div>
```

### 5. Empty State

```tsx
<Command.Empty className="
  px-4 py-12
  text-center
  text-text-secondary text-sm
">
  <Search className="w-8 h-8 mx-auto mb-3 opacity-50" />
  <p>No results found.</p>
</Command.Empty>
```

### 6. Loading State (Executing)

```tsx
{isExecuting && (
  <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm rounded-xl">
    <Loader2 className="w-5 h-5 text-accent animate-spin" />
  </div>
)}
```

## Feature Implementation

### Search Projects

```tsx
// commands.ts
{
  id: 'search',
  label: 'Search Projects...',
  icon: Search,
  context: 'global',
  action: () => {
    // Trigger search in EmptyState
    // Navigate to empty state if not there
    // Focus search input
  },
}
```

### Settings

```tsx
{
  id: 'settings',
  label: 'Settings',
  icon: Settings,
  shortcut: '⌘,',
  context: 'global',
  action: () => {
    // Open settings dialog
    setShowSettings(true);
  },
}
```

### Help

```tsx
{
  id: 'help',
  label: 'Help & Shortcuts',
  icon: HelpCircle,
  shortcut: '⌘/',
  context: 'global',
  action: () => {
    // Show help modal with shortcuts
    setShowHelp(true);
  },
}
```

## Context Filtering

```tsx
const filteredCommands = commands.filter(cmd => 
  cmd.context === 'global' || cmd.context === screen
);
```

## Keyboard Navigation

- `Cmd/Ctrl + K`: Toggle palette
- `↑/↓`: Navigate commands
- `Enter`: Execute selected command
- `Esc`: Close palette

## Animations

### Palette Entry
```css
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
```

### Command Hover
- Scale: 1.02
- Glow: 0_0_20px_rgba(255,153,0,0.1)
- Icon scale: 1.1

---
**Created**: 2025-11-11
