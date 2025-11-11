# Design: Settings Integration

**Related SPECs**: settings-integration

## Design Concept

**"Settings → Recording Pipeline"**

設定値をフロントエンドからRustに渡し、ffmpegコマンドに反映させる。

## Architecture

```
Frontend (TypeScript)          Backend (Rust)
┌─────────────────┐           ┌──────────────────┐
│ Settings Modal  │           │ start_recording  │
│  - frameRate    │──────────▶│  - frameRate     │
│  - quality      │           │  - quality       │
│  - saveLocation │           │  - saveLocation  │
└─────────────────┘           └──────────────────┘
        │                              │
        │                              ▼
        │                     ┌──────────────────┐
        │                     │ ffmpeg command   │
        │                     │  -r {frameRate}  │
        │                     │  -crf {quality}  │
        │                     │  -o {location}   │
        │                     └──────────────────┘
        ▼
┌─────────────────┐
│ Tauri Store     │
│ settings.json   │
└─────────────────┘
```

## Implementation Approach

### Option 1: 設定を引数として渡す（推奨）

**Frontend**:
```typescript
// RecordingScreen.tsx
const handleStartRecording = async () => {
  const settings = await loadSettings();
  
  await invoke('start_recording', {
    frameRate: settings.frameRate,
    quality: settings.quality,
    saveLocation: settings.saveLocation,
  });
};
```

**Backend**:
```rust
#[tauri::command]
async fn start_recording(
    frame_rate: u32,
    quality: String,
    save_location: String,
    state: State<'_, AppState>
) -> Result<String, String> {
    // Use settings in ffmpeg command
}
```

**利点**:
- シンプル
- Rust側でStoreを読む必要がない
- テストしやすい

### Option 2: Rust側でStoreを読む

**Backend**:
```rust
use tauri_plugin_store::StoreExt;

#[tauri::command]
async fn start_recording(
    app: AppHandle,
    state: State<'_, AppState>
) -> Result<String, String> {
    let store = app.store("settings.json")?;
    let frame_rate: u32 = store.get("frameRate").unwrap_or(60);
    // ...
}
```

**欠点**:
- 複雑
- Storeの読み込みエラー処理が必要

## Detailed Design

### 1. Frontend Changes

#### RecordingScreen.tsx
```typescript
import { loadSettings } from '../utils/store';

const handleStartRecording = async () => {
  try {
    const settings = await loadSettings();
    
    const sessionId = await invoke<string>('start_recording', {
      frameRate: settings.frameRate,
      quality: settings.quality,
      saveLocation: settings.saveLocation,
    });
    
    // ...
  } catch (error) {
    console.error('Failed to start recording:', error);
  }
};
```

### 2. Backend Changes

#### lib.rs - Command Signature
```rust
#[tauri::command]
async fn start_recording(
    frame_rate: u32,
    quality: String,
    save_location: String,
    state: State<'_, AppState>
) -> Result<String, String> {
    // Expand ~ in save_location
    let expanded_path = expand_tilde(&save_location);
    
    // Create directory if not exists
    std::fs::create_dir_all(&expanded_path)
        .map_err(|e| format!("Failed to create directory: {}", e))?;
    
    // Start recording with settings
    let mut recorder = state.recorder.lock().unwrap();
    recorder.start_with_settings(frame_rate, &quality, &expanded_path)
        .map_err(|e| e.to_string())?;
    
    // ...
}
```

#### screen_recorder.rs - Quality Mapping
```rust
pub struct RecordingSettings {
    pub frame_rate: u32,
    pub crf: u32,
    pub preset: String,
}

impl RecordingSettings {
    pub fn from_quality(quality: &str, frame_rate: u32) -> Self {
        let (crf, preset) = match quality {
            "high" => (18, "slow"),
            "medium" => (23, "medium"),
            "low" => (28, "fast"),
            _ => (23, "medium"), // default
        };
        
        Self {
            frame_rate,
            crf,
            preset: preset.to_string(),
        }
    }
}

pub fn start_with_settings(
    &mut self,
    frame_rate: u32,
    quality: &str,
    output_dir: &Path
) -> Result<(), RecordingError> {
    let settings = RecordingSettings::from_quality(quality, frame_rate);
    
    let output_path = output_dir.join("recording.mp4");
    
    let mut cmd = Command::new("ffmpeg");
    cmd.args(&[
        "-f", "avfoundation",
        "-i", "1:0",
        "-r", &settings.frame_rate.to_string(),
        "-c:v", "libx264",
        "-crf", &settings.crf.to_string(),
        "-preset", &settings.preset,
        output_path.to_str().unwrap(),
    ]);
    
    // ...
}
```

### 3. Path Expansion

```rust
fn expand_tilde(path: &str) -> PathBuf {
    if path.starts_with("~/") {
        if let Some(home) = dirs::home_dir() {
            return home.join(&path[2..]);
        }
    }
    PathBuf::from(path)
}
```

## Testing Strategy

### Manual Testing
1. 設定を変更
2. 録画開始
3. 録画ファイルを確認
   - フレームレート: `ffprobe`で確認
   - 品質: ファイルサイズで確認
   - 保存先: ファイルの場所を確認

### Test Cases
- Frame Rate: 30fps, 60fps, 120fps
- Quality: High, Medium, Low
- Save Location: デフォルト, カスタム

---
**Created**: 2025-11-11
