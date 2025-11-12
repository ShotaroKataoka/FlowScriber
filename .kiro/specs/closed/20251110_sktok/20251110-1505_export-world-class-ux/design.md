# Design: Export - 世界トップクラスのUX実装

## Architecture

### Component Structure

```
TimelineCanvas
  ↓
Export Button (Header)
  ├─ Normal State: Download icon + "Export to PowerPoint"
  ├─ Loading State: Spinner + "Exporting..."
  ├─ Success State: Check icon + "Exported!" (3秒間)
  └─ Open File Button (Success時、3秒間表示)
```

## State Management

### Export States

```tsx
type ExportState = 'idle' | 'exporting' | 'success' | 'error';

const [exportState, setExportState] = useState<ExportState>('idle');
const [exportedPath, setExportedPath] = useState<string | null>(null);
```

### State Transitions

```
idle → exporting → success → idle (3秒後)
  ↓
  └─→ error → idle (toast表示後)
```

## Implementation Plan

### 1. Export Button States

**Normal State**:
```tsx
<Button onClick={handleExport}>
  <Download className="w-5 h-5 inline mr-2" />
  Export to PowerPoint
</Button>
```

**Loading State**:
```tsx
<Button disabled className="opacity-70">
  <Loader2 className="w-5 h-5 inline mr-2 animate-spin" />
  Exporting...
</Button>
```

**Success State**:
```tsx
<Button className="bg-green-500 hover:bg-green-600 animate-pulse-once">
  <Check className="w-5 h-5 inline mr-2" />
  Exported!
</Button>
```

### 2. Open File Button

**表示条件**:
- Export成功後、3秒間表示
- Exportボタンの隣に表示

**実装**:
```tsx
{exportedPath && (
  <Button 
    onClick={handleOpenFile}
    variant="secondary"
    className="animate-fade-in"
  >
    <FolderOpen className="w-5 h-5 inline mr-2" />
    Open File
  </Button>
)}
```

### 3. Animation

**Pulse Animation (1回のみ)**:
```css
@keyframes pulse-once {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

.animate-pulse-once {
  animation: pulse-once 0.5s ease-in-out 1;
}
```

**Fade In Animation**:
```css
@keyframes fade-in {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fade-in 0.2s ease-out;
}
```

### 4. Export Flow

```tsx
const handleExport = async () => {
  if (!sessionId) return;

  try {
    // 1. Set loading state
    setExportState('exporting');

    // 2. Export to PowerPoint
    const result = await exportToPowerPoint(sessionId);
    
    if (!result) {
      // User cancelled
      setExportState('idle');
      return;
    }

    // 3. Set success state
    setExportState('success');
    setExportedPath(result);
    setToast({ 
      message: 'PowerPoint exported successfully!', 
      type: 'success' 
    });

    // 4. Reset after 3 seconds
    setTimeout(() => {
      setExportState('idle');
      setExportedPath(null);
    }, 3000);

  } catch (err) {
    // 5. Set error state
    setExportState('error');
    const errorMessage = err instanceof Error ? err.message : String(err);
    setToast({ 
      message: `Failed to export: ${errorMessage}`, 
      type: 'error' 
    });
    
    // Reset after toast
    setTimeout(() => setExportState('idle'), 500);
  }
};
```

### 5. Open File Function

```tsx
// @ts-ignore
const { open } = window.__TAURI__.shell;

const handleOpenFile = async () => {
  if (!exportedPath) return;
  
  try {
    await open(exportedPath);
  } catch (err) {
    setToast({ 
      message: 'Failed to open file', 
      type: 'error' 
    });
  }
};
```

## UI Layout

### Header Layout

```
┌─────────────────────────────────────────────────────────┐
│ FlowScriber  Session: xxx...    [Export] [Open File]   │
└─────────────────────────────────────────────────────────┘
```

**States**:
- Normal: `[Export to PowerPoint]`
- Loading: `[⟳ Exporting...]` (disabled)
- Success: `[✓ Exported!]` `[Open File]` (3秒間)

## Error Handling

### Error Messages

```tsx
const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') {
    // Parse Rust error messages
    if (error.includes('Template not found')) {
      return 'Template file is missing. Please reinstall the app.';
    }
    if (error.includes('No frames to export')) {
      return 'No frames available. Please capture some frames first.';
    }
    if (error.includes('Permission denied')) {
      return 'Permission denied. Please check file permissions.';
    }
    return error;
  }
  return 'An unexpected error occurred';
};
```

## Accessibility

### Keyboard Support
- Export: `Cmd+E` (オプション)
- Open File: `Cmd+O` (オプション)

### Screen Reader
- ボタンのaria-label追加
- ローディング状態のaria-busy追加

```tsx
<Button 
  onClick={handleExport}
  disabled={exportState === 'exporting'}
  aria-label="Export to PowerPoint"
  aria-busy={exportState === 'exporting'}
>
  {/* ... */}
</Button>
```

## Performance

### Optimization
- Export処理は非同期（UIブロックなし）
- タイムアウトは適切にクリーンアップ
- メモリリーク防止

```tsx
useEffect(() => {
  return () => {
    // Cleanup timeouts
    if (successTimeoutRef.current) {
      clearTimeout(successTimeoutRef.current);
    }
  };
}, []);
```

---
**Created**: 2025-11-10
