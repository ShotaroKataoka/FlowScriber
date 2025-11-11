# Design: Remove Help Modal

## Architecture

### Component Changes

```
App.tsx
├─ Remove: showHelp state
├─ Remove: HelpModal component
└─ Add: onViewTutorial callback

SettingsModal.tsx
└─ Add: "View Tutorial" button

CommandPalette
└─ Remove: "Show Help" command (Cmd+/)
```

## Implementation

### 1. Remove Help Modal

**App.tsx**:
```typescript
// Remove
const [showHelp, setShowHelp] = useState(false);

// Remove
<HelpModal 
  isOpen={showHelp}
  onClose={() => setShowHelp(false)}
/>
```

**CommandPalette**:
```typescript
// Remove from commands
{
  id: 'help',
  label: 'Show Help',
  shortcut: 'Cmd+/',
  action: () => callbacks.onShowHelp?.(),
}
```

### 2. Add View Tutorial in Settings

**SettingsModal.tsx**:
```typescript
interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsSaved?: () => void;
  onViewTutorial?: () => void;  // New
}

// In UI
<button onClick={handleViewTutorial}>
  View Tutorial
</button>

const handleViewTutorial = () => {
  onClose();  // Close settings
  onViewTutorial?.();  // Trigger onboarding
};
```

**App.tsx**:
```typescript
const handleViewTutorial = () => {
  setShowSettings(false);
  setShowOnboarding(true);
};

<SettingsModal 
  onViewTutorial={handleViewTutorial}
/>
```

### 3. Onboarding Replay

No changes needed - Onboarding already supports replay via `showOnboarding` state.

## UI Design

### Settings Modal - New Section

```
┌─────────────────────────────────┐
│ Settings                    × │
├─────────────────────────────────┤
│                                 │
│ Storage                         │
│ ┌─────────────────────────┐   │
│ │ Save Location           │   │
│ └─────────────────────────┘   │
│                                 │
│ Help                            │
│ ┌─────────────────────────┐   │
│ │ View Tutorial           │   │
│ └─────────────────────────┘   │
│                                 │
└─────────────────────────────────┘
```

---
**Created**: 2025-11-11
