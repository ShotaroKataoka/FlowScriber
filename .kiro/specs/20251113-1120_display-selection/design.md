# Design: マルチディスプレイ対応 - Visual Display Picker

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                      Frontend (React)                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  EmptyState                                              │
│    ├─ DisplaySelector (Button)                          │
│    └─ DisplayPickerModal                                │
│         ├─ DisplayCard (Preview + Info)                 │
│         └─ useDisplays() hook                           │
│                                                          │
└────────────────────┬────────────────────────────────────┘
                     │ Tauri Commands
                     │
┌────────────────────▼────────────────────────────────────┐
│                   Backend (Rust)                         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  commands/displays.rs                                    │
│    ├─ get_displays()                                    │
│    ├─ get_display_preview(display_id)                   │
│    └─ start_recording_with_display(display_id)          │
│                                                          │
│  core/display_manager.rs                                │
│    ├─ DisplayManager                                    │
│    ├─ list_displays() → Vec<Display>                    │
│    └─ capture_display_preview(display_id) → Image       │
│                                                          │
│  utils/screencapture.rs (macOS)                         │
│    └─ ScreenCaptureKit API wrapper                      │
│                                                          │
└─────────────────────────────────────────────────────────┘
                     │
                     │ macOS API
                     │
┌────────────────────▼────────────────────────────────────┐
│              macOS ScreenCaptureKit                      │
│    ├─ SCShareableContent.displays                       │
│    └─ SCScreenshotManager                               │
└─────────────────────────────────────────────────────────┘
```

## Data Models

### Display (Rust)

```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Display {
    pub id: String,           // Unique identifier
    pub name: String,         // "Display 1", "Display 2"
    pub width: u32,           // Resolution width
    pub height: u32,          // Resolution height
    pub is_main: bool,        // Main display flag
}
```

### Settings (TypeScript)

```typescript
// src/shared/utils/store.ts
export interface Settings {
  onboarding_completed: boolean;
  saveLocation: string;
  selectedDisplayId: string | null;  // NEW
}

export const defaultSettings: Settings = {
  onboarding_completed: false,
  saveLocation: '~/Movies/FlowScriber',
  selectedDisplayId: null,  // null = auto (main display)
};
```

## Backend Design

### 1. Display Manager (core/display_manager.rs)

**責務**: ディスプレイ情報の取得とプレビュー生成

```rust
pub struct DisplayManager {
    // macOS ScreenCaptureKit wrapper
}

impl DisplayManager {
    pub fn new() -> Self { ... }
    
    /// Get all available displays
    pub fn list_displays() -> Result<Vec<Display>, DisplayError> {
        // 1. SCShareableContent.displays を取得
        // 2. Display 構造体に変換
        // 3. メインディスプレイを判定
    }
    
    /// Capture display preview (low-res screenshot)
    pub fn capture_display_preview(
        &self, 
        display_id: &str
    ) -> Result<Vec<u8>, DisplayError> {
        // 1. SCScreenshotManager でスクリーンショット取得
        // 2. 160x90px にリサイズ
        // 3. PNG エンコード
        // 4. バイト配列で返す
    }
}
```

### 2. Tauri Commands (commands/displays.rs)

**責務**: Frontend との橋渡し

```rust
#[tauri::command]
pub async fn get_displays() -> Result<Vec<Display>, String> {
    DisplayManager::list_displays()
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_display_preview(
    display_id: String
) -> Result<Vec<u8>, String> {
    let manager = DisplayManager::new();
    manager.capture_display_preview(&display_id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn start_recording_with_display(
    display_id: String,
    state: State<'_, AppState>
) -> Result<String, String> {
    // 既存の start_recording に display_id パラメータを追加
    // SessionManager に display_id を渡す
}
```

### 3. Recording Integration

**既存の SessionManager を拡張**:

```rust
// core/session_manager.rs
impl SessionManager {
    pub fn start_with_display(
        &mut self,
        display_id: &str,
        fps: u32,
        quality: Quality
    ) -> Result<SessionId, RecordingError> {
        // 1. ScreenRecorder に display_id を渡す
        // 2. 指定されたディスプレイで録画開始
    }
}

// core/recorder.rs
impl ScreenRecorder {
    pub fn start_with_display(
        &mut self,
        display_id: &str,
        fps: u32,
        bitrate: u64
    ) -> Result<(), RecordingError> {
        // Swift の recorder に display_id を渡す
    }
}
```

## Frontend Design

### 1. Component Structure

```
EmptyState
  └─ DisplaySelector (new)
       ├─ DisplayButton (closed state)
       └─ DisplayPickerModal (expanded state)
            └─ DisplayCard[] (preview cards)
```

### 2. DisplaySelector Component

```typescript
// src/features/display-selection/components/DisplaySelector.tsx

interface DisplaySelectorProps {
  onDisplaySelected: (displayId: string) => void;
}

export function DisplaySelector({ onDisplaySelected }: DisplaySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { displays, selectedDisplay, selectDisplay } = useDisplays();
  
  // Single display: hide button
  if (displays.length <= 1) return null;
  
  return (
    <>
      <DisplayButton 
        display={selectedDisplay}
        onClick={() => setIsOpen(true)}
      />
      
      <DisplayPickerModal
        isOpen={isOpen}
        displays={displays}
        selectedId={selectedDisplay.id}
        onSelect={(id) => {
          selectDisplay(id);
          onDisplaySelected(id);
          setIsOpen(false);
        }}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
```

### 3. DisplayPickerModal Component

```typescript
// src/features/display-selection/components/DisplayPickerModal.tsx

interface DisplayPickerModalProps {
  isOpen: boolean;
  displays: Display[];
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function DisplayPickerModal({
  isOpen,
  displays,
  selectedId,
  onSelect,
  onClose
}: DisplayPickerModalProps) {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
          <h2>Which display?</h2>
          
          <div className="grid grid-cols-2 gap-4 mt-6">
            {displays.map((display, index) => (
              <DisplayCard
                key={display.id}
                display={display}
                isSelected={display.id === selectedId}
                onClick={() => onSelect(display.id)}
                delay={index * 30} // Stagger animation
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
```

### 4. DisplayCard Component

```typescript
// src/features/display-selection/components/DisplayCard.tsx

interface DisplayCardProps {
  display: Display;
  isSelected: boolean;
  onClick: () => void;
  delay: number;
}

export function DisplayCard({ 
  display, 
  isSelected, 
  onClick,
  delay 
}: DisplayCardProps) {
  const [preview, setPreview] = useState<string | null>(null);
  
  useEffect(() => {
    // Load preview image
    invoke<number[]>('get_display_preview', { displayId: display.id })
      .then(bytes => {
        const blob = new Blob([new Uint8Array(bytes)], { type: 'image/png' });
        setPreview(URL.createObjectURL(blob));
      });
  }, [display.id]);
  
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative rounded-lg overflow-hidden",
        "border-2 transition-all duration-200",
        isSelected ? "border-white" : "border-white/20",
        "hover:scale-105 hover:shadow-xl"
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Preview */}
      <div className="aspect-video bg-white/5">
        {preview ? (
          <img src={preview} alt={display.name} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="animate-spin" />
          </div>
        )}
      </div>
      
      {/* Info */}
      <div className="p-3 text-left">
        <div className="flex items-center gap-2">
          {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
          <span className="font-medium">{display.name}</span>
          {display.isMain && <span className="text-xs text-white/60">(Main)</span>}
        </div>
        <div className="text-xs text-white/60 mt-1">
          {display.width} x {display.height}
        </div>
      </div>
    </button>
  );
}
```

### 5. useDisplays Hook

```typescript
// src/features/display-selection/hooks/useDisplays.ts

export function useDisplays() {
  const [displays, setDisplays] = useState<Display[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  // Load displays on mount
  useEffect(() => {
    loadDisplays();
  }, []);
  
  const loadDisplays = async () => {
    // 1. Get displays from backend
    const displayList = await invoke<Display[]>('get_displays');
    setDisplays(displayList);
    
    // 2. Get saved selection
    const saved = await getSetting('selectedDisplayId');
    
    // 3. Validate and fallback
    const validId = validateDisplayId(saved, displayList);
    setSelectedId(validId);
  };
  
  const selectDisplay = async (id: string) => {
    setSelectedId(id);
    await setSetting('selectedDisplayId', id);
  };
  
  const selectedDisplay = displays.find(d => d.id === selectedId) || displays[0];
  
  return {
    displays,
    selectedDisplay,
    selectDisplay,
    reload: loadDisplays,
  };
}

function validateDisplayId(
  savedId: string | null, 
  displays: Display[]
): string {
  // 1. Saved ID exists?
  if (savedId && displays.find(d => d.id === savedId)) {
    return savedId;
  }
  
  // 2. Main display
  const main = displays.find(d => d.isMain);
  if (main) return main.id;
  
  // 3. First display
  return displays[0]?.id || '';
}
```

## Integration with EmptyState

```typescript
// src/features/empty-state/components/EmptyState.tsx

export function EmptyState({ onStartRecording }: EmptyStateProps) {
  const { selectedDisplay } = useDisplays();
  
  const handleStartRecording = async () => {
    // Start recording with selected display
    await invoke('start_recording_with_display', {
      displayId: selectedDisplay.id
    });
    onStartRecording();
  };
  
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <DisplaySelector 
        onDisplaySelected={(id) => {
          // Display selected, ready to record
        }}
      />
      
      <button onClick={handleStartRecording}>
        ● Start Recording
      </button>
    </div>
  );
}
```

## Animation Specifications

### Modal Open
```css
/* Overlay */
animation: fade-in 200ms ease-out;

/* Modal */
animation: fade-in 300ms ease-out, scale-in 300ms ease-out;
transform: scale(0.95) → scale(1);

/* Cards */
animation: fade-in 300ms ease-out;
animation-delay: 0ms, 30ms, 60ms, ... (stagger)
```

### Hover
```css
transition: transform 200ms ease-out, box-shadow 200ms ease-out;
transform: scale(1.05);
box-shadow: 0 20px 60px rgba(0,0,0,0.3);
```

## Error Handling

### No Displays Found
```typescript
if (displays.length === 0) {
  // Show error message
  return <ErrorState message="No displays detected" />;
}
```

### Display Disconnected During Recording
```rust
// Recording continues with the display that was selected at start
// No error, no interruption
```

### Preview Load Failed
```typescript
// Show placeholder image or icon
<Monitor className="w-12 h-12 text-white/40" />
```

## Performance Considerations

### Preview Loading
- Lazy load: Only when modal opens
- Cache: Store in memory during modal session
- Cleanup: Release on modal close

### Display Detection
- On mount: Initial load
- On EmptyState show: Refresh
- Not during recording: Avoid unnecessary checks

---
**Created**: 2025-11-13
