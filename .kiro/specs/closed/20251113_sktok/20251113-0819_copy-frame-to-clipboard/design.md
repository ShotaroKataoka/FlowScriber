# Design: Copy Frame to Clipboard
**Related SPECs**: copy-frame-to-clipboard

## Architecture

### Component Structure
```
TimelineCanvas
├── Video Preview
├── Timeline Seekbar
└── Controls
    ├── Play/Pause Button
    ├── Playback Speed
    ├── [NEW] Copy Frame Button
    └── Add Frame Button
```

### Data Flow
```
User clicks "Copy Frame"
  → captureCurrentFrame() (Frontend)
  → Canvas API: video → canvas → PNG Blob
  → Tauri Command: copy_frame_to_clipboard(base64_png)
  → Clipboard Plugin: write_image()
  → Success: Toast notification
```

## UI Design

### Copy Frame Button
**配置**: Add Frameボタンの左側

**デザイン**:
```tsx
<button className="
  group relative flex items-center gap-2.5
  px-5 py-2.5
  bg-white/10 hover:bg-white/15
  border border-white/20 hover:border-white/30
  text-white font-semibold rounded-xl
  shadow-sm hover:shadow-md
  transition-all duration-150
  hover:scale-105 active:scale-95
">
  <Clipboard className="w-4 h-4" />
  <span className="text-sm">Copy Frame</span>
</button>
```

## Technical Implementation

### Frontend (TypeScript)

**1. Frame Capture Function**
```typescript
const captureCurrentFrame = async (): Promise<string> => {
  if (!videoRef.current) throw new Error('Video not loaded');
  
  const video = videoRef.current;
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');
  
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  
  // Convert to base64 PNG
  return canvas.toDataURL('image/png').split(',')[1];
};
```

**2. Copy Handler**
```typescript
const handleCopyFrame = async () => {
  try {
    const base64Image = await captureCurrentFrame();
    await invoke('copy_frame_to_clipboard', { imageData: base64Image });
    // Show success toast
  } catch (error) {
    console.error('Failed to copy frame:', error);
    // Show error toast
  }
};
```

### Backend (Rust)

**1. Tauri Command**
```rust
use tauri::command;
use tauri_plugin_clipboard_manager::ClipboardExt;
use base64::{Engine as _, engine::general_purpose};

#[command]
pub async fn copy_frame_to_clipboard(
    app: tauri::AppHandle,
    image_data: String,
) -> Result<(), String> {
    // Decode base64 to bytes
    let image_bytes = general_purpose::STANDARD
        .decode(&image_data)
        .map_err(|e| format!("Failed to decode image: {}", e))?;
    
    // Write to clipboard
    app.clipboard()
        .write_image_binary(&image_bytes)
        .map_err(|e| format!("Failed to write to clipboard: {}", e))?;
    
    Ok(())
}
```

**2. Plugin Registration**
```rust
// src-tauri/src/lib.rs
fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .invoke_handler(tauri::generate_handler![
            copy_frame_to_clipboard,
            // ... other commands
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

### Configuration

**capabilities.json**
```json
{
  "permissions": [
    "clipboard-manager:allow-write-image"
  ]
}
```

**Cargo.toml**
```toml
[dependencies]
tauri-plugin-clipboard-manager = "2.0"
base64 = "0.22"
```

**package.json**
```json
{
  "dependencies": {
    "@tauri-apps/plugin-clipboard-manager": "^2.0.0"
  }
}
```

## Error Handling

### Frontend
- Video not loaded: Disable button
- Canvas error: Show error toast
- Tauri command error: Show error toast

### Backend
- Base64 decode error: Return error message
- Clipboard write error: Return error message

## Testing Strategy

### Manual Testing
1. 動画を再生
2. 任意の位置で一時停止
3. "Copy Frame"ボタンをクリック
4. 別のアプリ（Slack、Keynote等）に貼り付け
5. 正しいフレームが貼り付けられることを確認

### Edge Cases
- 動画未ロード時: ボタン無効化
- 動画読み込み中: ボタン無効化
- クリップボードアクセス拒否: エラー通知

---
**Created**: 2025-11-13
