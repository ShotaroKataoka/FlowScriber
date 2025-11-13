# Design: マルチディスプレイ対応クリック検知

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Recording Flow                           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  SessionManager::start_session_with_settings()              │
│  - recording_display_id を保存                               │
│  - recording_display_width/height を保存                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  ClickDetector::start_recording()                           │
│  - グローバルマウスフック開始                                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  Mouse Click Event                                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  DisplayDetector::get_display_at_point(x, y)                │
│  - macOS NSScreen API でディスプレイ特定                     │
│  - ディスプレイ内相対座標を計算                               │
│  - ディスプレイID, width, height を返す                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  ClickEvent 生成                                             │
│  - display_id, display_width, display_height 含む            │
│  - x, y はディスプレイ相対座標                                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  clicks.json に保存                                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  VideoProcessor::generate_frames()                          │
│  - click.display_id == session.recording_display_id 判定    │
│  - 設定に応じてフィルタリング                                 │
└─────────────────────────────────────────────────────────────┘
```

## Component Design

### 1. DisplayDetector (新規)

**責務**: マウス座標からディスプレイ情報を取得

**Location**: `src-tauri/src/core/display_detector.rs`

**Interface**:
```rust
pub struct DisplayInfo {
    pub id: String,
    pub width: u32,
    pub height: u32,
    pub x: f64,  // ディスプレイ内相対座標
    pub y: f64,  // ディスプレイ内相対座標
}

pub struct DisplayDetector;

impl DisplayDetector {
    /// グローバル座標からディスプレイ情報を取得
    pub fn get_display_at_point(global_x: f64, global_y: f64) -> Result<DisplayInfo>;
}
```

**実装方針**:
- macOS: NSScreen API 使用
- Rust から Swift bridge 経由で呼び出し
- DisplayManagerBridge.swift に追加

### 2. ClickEvent (拡張)

**Location**: `src-tauri/src/models/click.rs`

**変更内容**:
```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClickEvent {
    pub timestamp: u64,
    pub relative_time: f64,
    pub x: f64,
    pub y: f64,
    
    // 新規フィールド
    #[serde(default = "default_display_id")]
    pub display_id: String,
    
    #[serde(default = "default_display_width")]
    pub display_width: u32,
    
    #[serde(default = "default_display_height")]
    pub display_height: u32,
}

fn default_display_id() -> String { "1".to_string() }
fn default_display_width() -> u32 { 1920 }
fn default_display_height() -> u32 { 1080 }
```

**後方互換性**:
- `#[serde(default)]` で既存JSONも読み込み可能
- デフォルト値で補完

### 3. Session (拡張)

**Location**: `src-tauri/src/models/session.rs`

**変更内容**:
```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Session {
    // 既存フィールド...
    
    // 新規フィールド
    #[serde(default = "default_display_id")]
    pub recording_display_id: String,
    
    #[serde(default = "default_display_width")]
    pub recording_display_width: u32,
    
    #[serde(default = "default_display_height")]
    pub recording_display_height: u32,
}
```

### 4. ClickDetector (拡張)

**Location**: `src-tauri/src/core/click_detector.rs`

**変更内容**:
```rust
// マウスフックのハンドラー内
let handler = move |event: &MouseEvent| {
    if !*is_recording_inner.lock().unwrap() {
        return;
    }

    if let MouseEvent::Press(MouseButton::Left) = event {
        let mouse_temp = Mouse::new();
        let position = match mouse_temp.get_position() {
            Ok(pos) => pos,
            Err(_) => return,
        };

        // ディスプレイ情報を取得（新規）
        let display_info = match DisplayDetector::get_display_at_point(
            position.0 as f64,
            position.1 as f64
        ) {
            Ok(info) => info,
            Err(_) => return,  // ディスプレイ特定失敗時はスキップ
        };

        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_millis() as u64;

        let start_time = recording_start_time_inner.lock().unwrap().unwrap_or(0.0);
        let current_time = timestamp as f64 / 1000.0;
        let relative_time = current_time - start_time;

        // ディスプレイ相対座標を使用
        let click = ClickEvent {
            timestamp,
            relative_time,
            x: display_info.x,
            y: display_info.y,
            display_id: display_info.id,
            display_width: display_info.width,
            display_height: display_info.height,
        };
        
        clicks_inner.lock().unwrap().push(click);

        // Emit event to frontend
        let click_count = clicks_inner.lock().unwrap().len();
        if let Some(handle) = &app_handle_inner {
            let _ = handle.emit("click-detected", serde_json::json!({
                "click_count": click_count
            }));
        }
    }
};
```

### 5. SessionManager (拡張)

**Location**: `src-tauri/src/core/session_manager.rs`

**変更内容**:
```rust
pub fn start_session_with_settings(
    &mut self,
    settings: RecordingSettings,
) -> Result<String> {
    // 既存のロジック...
    
    // 録画ディスプレイ情報を取得
    let display_id = settings.display_id.clone().unwrap_or_else(|| "1".to_string());
    let displays = DisplayManager::list_displays()?;
    let recording_display = displays.iter()
        .find(|d| d.id == display_id)
        .ok_or_else(|| anyhow::anyhow!("Display not found"))?;
    
    // Session に保存
    let session = Session {
        // 既存フィールド...
        recording_display_id: recording_display.id.clone(),
        recording_display_width: recording_display.width,
        recording_display_height: recording_display.height,
    };
    
    // session.json に保存
    self.save_session(&session)?;
    
    Ok(session_id)
}
```

### 6. VideoProcessor (拡張)

**Location**: `src-tauri/src/core/video_processor.rs`

**変更内容**:
```rust
pub fn generate_frames_from_clicks(
    &self,
    session: &Session,
    clicks: &[ClickEvent],
    settings: &ProcessingSettings,
) -> Result<Vec<Frame>> {
    let mut frames = Vec::new();
    
    for click in clicks {
        // ディスプレイ外クリックのフィルタリング
        if click.display_id != session.recording_display_id {
            if !settings.include_external_clicks {
                continue;  // スキップ
            }
            // include_external_clicks = true の場合は続行
        }
        
        // フレーム生成
        let frame = self.extract_frame_at_time(
            &session.video_path,
            click.relative_time,
        )?;
        
        frames.push(frame);
    }
    
    Ok(frames)
}
```

### 7. Settings (拡張)

**新規設定項目**:
```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProcessingSettings {
    // 既存設定...
    
    #[serde(default)]
    pub include_external_clicks: bool,  // デフォルト: false
}
```

**UI**:
- Settings画面に追加
- チェックボックス: "録画ディスプレイ外のクリックもフレーム生成する"

## Swift Bridge Design

### DisplayManagerBridge.swift (拡張)

**新規関数**:
```swift
@_cdecl("swift_get_display_at_point")
public func swift_get_display_at_point(
    x: Double,
    y: Double,
    callback: @escaping @convention(c) (UnsafePointer<CChar>?) -> Void
) {
    let point = NSPoint(x: x, y: y)
    
    guard let screen = NSScreen.screens.first(where: { screen in
        NSMouseInRect(point, screen.frame, false)
    }) else {
        "{}".withCString { ptr in callback(ptr) }
        return
    }
    
    let deviceDesc = screen.deviceDescription
    let screenNumber = deviceDesc[NSDeviceDescriptionKey("NSScreenNumber")] as? CGDirectDisplayID ?? 0
    
    let relativeX = x - screen.frame.origin.x
    let relativeY = y - screen.frame.origin.y
    
    let result = [
        "id": String(screenNumber),
        "width": Int(screen.frame.width),
        "height": Int(screen.frame.height),
        "x": relativeX,
        "y": relativeY
    ] as [String : Any]
    
    if let jsonData = try? JSONSerialization.data(withJSONObject: result),
       let jsonString = String(data: jsonData, encoding: .utf8) {
        jsonString.withCString { ptr in callback(ptr) }
    } else {
        "{}".withCString { ptr in callback(ptr) }
    }
}
```

## Data Flow

### Recording Phase

```
User clicks → Mouse Hook → DisplayDetector
                              ↓
                    get_display_at_point(x, y)
                              ↓
                    DisplayInfo { id, width, height, x, y }
                              ↓
                    ClickEvent (with display info)
                              ↓
                    clicks.json
```

### Processing Phase

```
clicks.json → VideoProcessor
                ↓
    for each click:
        if click.display_id != session.recording_display_id:
            if !include_external_clicks:
                skip
        generate_frame()
                ↓
    frames → PowerPoint
```

## Error Handling

### ディスプレイ特定失敗時

```rust
match DisplayDetector::get_display_at_point(x, y) {
    Ok(info) => {
        // 正常処理
    }
    Err(e) => {
        // ログ出力してスキップ
        eprintln!("Failed to detect display: {}", e);
        return;
    }
}
```

### 後方互換性

```rust
// 既存の clicks.json (display_id なし)
let click = ClickEvent {
    timestamp: 123456,
    relative_time: 1.5,
    x: 100.0,
    y: 200.0,
    // display_id, display_width, display_height は default 値で補完
};
```

## Testing Strategy

### Unit Tests

**DisplayDetector**:
- 単一ディスプレイでの座標変換
- マルチディスプレイでの座標変換
- ディスプレイ外座標のエラーハンドリング

**ClickEvent**:
- シリアライズ/デシリアライズ
- 後方互換性（既存JSONの読み込み）

**VideoProcessor**:
- ディスプレイ外クリックのフィルタリング
- include_external_clicks 設定の動作

### Integration Tests

**Recording Flow**:
1. マルチディスプレイ環境で録画開始
2. 各ディスプレイでクリック
3. clicks.json に正しいディスプレイ情報が保存されるか確認

**Processing Flow**:
1. clicks.json 読み込み
2. ディスプレイ外クリックのフィルタリング
3. 正しいフレームが生成されるか確認

### Manual Tests

- 2ディスプレイ環境での録画
- ディスプレイ1で録画、ディスプレイ2でクリック
- include_external_clicks の ON/OFF 切り替え

---
**Created**: 2025-11-13
