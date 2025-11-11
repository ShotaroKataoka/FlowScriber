# Requirements: Settings Integration

**Related SPECs**: settings-integration

## Background & Context

### User Problems

Settings Modalで設定を変更できますが、実際の録画処理に反映されていません。
- Frame Rate設定 → Swift ScreenRecorderに未反映
- Quality設定 → AVFoundationの品質設定に未反映
- Save Location設定 → 録画ファイル保存先に未反映

### Related Issues

- ユーザーが設定を変更しても効果がない
- 設定UIが「飾り」になっている
- 世界水準のアプリとして不完全
- 古い未使用コード（`start_recording`/`stop_recording`）が残っている

### Current Implementation

**実際に使用されているフロー**:
```
Frontend (useSession) 
  → start_session 
  → SessionManager::start() 
  → ScreenRecorder::start() 
  → swift_recorder_create(1920, 1080, 30) ← 固定値
```

**未使用の古いコード**:
- `start_recording` / `stop_recording` (lib.rs)
- `start_screen_recording` / `stop_screen_recording` (commands/recording.rs)

## Objectives

1. 設定値を実際の録画処理に反映させる
2. 未使用の古いコードを削除してコードベースをクリーンに保つ

## Scope

### In Scope

1. **Frame Rate統合**
   - Tauri Storeから設定を読み込み
   - Swift `ScreenRecorder`の`fps`パラメータに反映

2. **Quality統合**
   - Tauri Storeから設定を読み込み
   - AVFoundationの`AVVideoAverageBitRateKey`に反映
   - High: 10 Mbps
   - Medium: 5 Mbps (現在のデフォルト)
   - Low: 2 Mbps

3. **Save Location統合**
   - Tauri Storeから設定を読み込み
   - `SessionManager`の`base_dir`に反映
   - デフォルト: `~/Movies/FlowScriber`
   - 起動時に1回だけ読み込み

4. **古いコード削除**
   - `lib.rs`: `start_recording`, `stop_recording`, `get_click_count`
   - `commands/recording.rs`: ファイル全体
   - `AppState`: `recorder`, `click_detector`フィールド

### Out of Scope

- 新しい設定項目の追加
- 設定UIの変更
- リアルタイムプレビュー
- 録画中の設定変更

## Detailed Requirements

### 1. Frontend: 設定を引数として渡す

**変更箇所**: `useSession.ts`

```typescript
const startSession = async () => {
  const settings = await loadSettings();
  await invoke('start_session', {
    frameRate: settings.frameRate,
    quality: settings.quality,
  });
};
```

### 2. Backend: 設定を受け取る

**変更箇所**: `commands/session.rs`

```rust
#[tauri::command]
pub async fn start_session(
    frame_rate: u32,
    quality: String,
    state: State<'_, AppState>
) -> Result<SessionId, String> {
    let mut manager = state.session_manager.lock().unwrap();
    manager.start_with_settings(frame_rate, &quality)
        .map_err(|e| e.to_string())
}
```

### 3. SessionManager: 設定をScreenRecorderに渡す

**変更箇所**: `core/session_manager.rs`

```rust
pub fn start_with_settings(&mut self, frame_rate: u32, quality: &str) -> Result<SessionId> {
    // ... session setup ...
    self.recorder.start_with_settings(frame_rate, quality)?;
    // ...
}
```

### 4. ScreenRecorder: 設定をSwiftに渡す

**変更箇所**: `core/recorder_macos.rs`

```rust
pub fn start_with_settings(&mut self, frame_rate: u32, quality: &str) -> Result<()> {
    let bitrate = match quality {
        "high" => 10_000_000,
        "medium" => 5_000_000,
        "low" => 2_000_000,
        _ => 5_000_000,
    };
    
    unsafe {
        self.swift_handle = swift_recorder_create(
            path_cstr.as_ptr(),
            1920,
            1080,
            frame_rate as i32,
            bitrate as i32
        );
    }
}
```

### 5. Swift: bitrateパラメータを追加

**変更箇所**: `swift/ScreenRecorder.swift`, `swift/ScreenRecorderBridge.swift`

```swift
init(outputPath: String, width: Int, height: Int, fps: Int, bitrate: Int) throws {
    let videoSettings: [String: Any] = [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: width,
        AVVideoHeightKey: height,
        AVVideoCompressionPropertiesKey: [
            AVVideoAverageBitRateKey: bitrate,  // 可変に
            AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel
        ]
    ]
}
```

### 6. Save Location: 起動時に読み込み

**変更箇所**: `lib.rs`

```rust
pub fn run() {
    // Load settings from store
    let output_dir = load_save_location_or_default();
    std::fs::create_dir_all(&output_dir).unwrap();
    
    tauri::Builder::default()
        // ...
        .manage(AppState {
            session_manager: Mutex::new(SessionManager::new(output_dir)),
        })
}
```

**注意**: Save Locationは起動時のみ読み込み。変更には再起動が必要。

### 7. 古いコード削除

**削除対象**:
- `lib.rs`: `start_recording`, `stop_recording`, `get_click_count`関数
- `commands/recording.rs`: ファイル全体
- `AppState`: `recorder`, `click_detector`フィールド
- `lib.rs`の`invoke_handler`から古いコマンドを削除

## Design Principles

### シンプルな実装
- 設定は引数として明示的に渡す
- 未使用コードは削除

### エラーハンドリング
- 設定が読み込めない場合はデフォルト値を使用
- ユーザーにエラーを通知

---
**Created**: 2025-11-11
