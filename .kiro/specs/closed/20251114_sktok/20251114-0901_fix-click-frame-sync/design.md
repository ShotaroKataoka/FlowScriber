# Design: クリックタイミングと動画フレームの同期ズレ修正
**Related SPECs**: fix-click-frame-sync

## Architecture Overview

```
Rust (SessionManager)                Swift (ScreenRecorder)
─────────────────────                ──────────────────────
start_with_settings()
  ├─ recording_start_time = now()
  │
  ├─ recorder.start_with_settings()
  │   └─ swift_recorder_create_with_start_time(
  │         path, fps, bitrate, start_time  ← 追加
  │      )
  │       └─ ScreenRecorder.init(rustStartTime)
  │           └─ StreamOutput.rustStartTime = rustStartTime
  │
  └─ click_detector.start_recording(start_time)

[録画中]
                                     StreamOutput.stream()
                                       ├─ currentTime = Date().now
                                       ├─ if first frame:
                                       │    delay = currentTime - rustStartTime
                                       │    frameTimestamps.append(delay)  ← 遅延記録
                                       └─ else:
                                            relativeTime = currentTime - firstFrameTime
                                            frameTimestamps.append(relativeTime)

stop()
  ├─ recorder.stop()
  │   └─ saveFrameTimestamps()  ← frame_timestamps.json保存
  │
  ├─ clicks = click_detector.stop_recording()
  │
  ├─ frame_timestamps = load_frame_timestamps()  ← 追加
  ├─ if frame_timestamps.len() > 0:
  │    offset = frame_timestamps[0]  ← 録画開始遅延
  │    for click in clicks:
  │      click.relative_time -= offset  ← 補正
  │
  └─ save_clicks(clicks)
```

## Component Design

### 1. Swift側の変更

#### 1.1 FFI関数の拡張

**ファイル**: `src-tauri/src/swift/ScreenRecorderBridge.swift`

```swift
// 変更前
@_cdecl("swift_recorder_create_with_display")
func swiftRecorderCreateWithDisplay(
    outputPath: UnsafePointer<CChar>,
    width: Int32,
    height: Int32,
    fps: Int32,
    bitrate: Int32,
    displayId: UnsafePointer<CChar>?
) -> UnsafeMutableRawPointer?

// 変更後
@_cdecl("swift_recorder_create_with_display")
func swiftRecorderCreateWithDisplay(
    outputPath: UnsafePointer<CChar>,
    width: Int32,
    height: Int32,
    fps: Int32,
    bitrate: Int32,
    displayId: UnsafePointer<CChar>?,
    startTime: Double  // 追加: Rust側の録画開始時刻（UNIX timestamp）
) -> UnsafeMutableRawPointer?
```

**理由**: Rust側の録画開始命令時刻をSwift側に渡すため

#### 1.2 ScreenRecorderの変更

**ファイル**: `src-tauri/src/swift/ScreenRecorder.swift`

```swift
class ScreenRecorder {
    private let rustStartTime: Double  // 追加
    
    init(outputPath: String, width: Int, height: Int, fps: Int, bitrate: Int, 
         displayId: String?, rustStartTime: Double) throws {  // 追加
        self.rustStartTime = rustStartTime
        // ... 既存の初期化処理
        
        streamOutput = StreamOutput(videoInput: videoInput, rustStartTime: rustStartTime)  // 変更
    }
}
```

#### 1.3 StreamOutputの変更

**ファイル**: `src-tauri/src/swift/ScreenRecorder.swift`

```swift
private class StreamOutput: NSObject, SCStreamOutput {
    let videoInput: AVAssetWriterInput
    var sessionStarted = false
    var firstSampleTime: CMTime = .zero
    var lastSampleBuffer: CMSampleBuffer?
    var lastAdjustedTime: CMTime = .zero
    
    var frameTimestamps: [Double] = []
    let rustStartTime: Double  // 変更: Rust側の録画開始時刻
    var firstFrameTime: Double = 0.0  // 追加: 最初のフレーム受信時刻
    
    init(videoInput: AVAssetWriterInput, rustStartTime: Double) {  // 変更
        self.videoInput = videoInput
        self.rustStartTime = rustStartTime
    }
    
    func stream(_ stream: SCStream, didOutputSampleBuffer sampleBuffer: CMSampleBuffer, 
                of type: SCStreamOutputType) {
        guard sessionStarted, sampleBuffer.isValid else { return }
        // ... バリデーション処理
        
        let currentTime = Date().timeIntervalSince1970
        
        if firstFrameTime == 0.0 {
            // 最初のフレーム: 録画開始遅延を記録
            firstFrameTime = currentTime
            let delay = currentTime - rustStartTime
            frameTimestamps.append(delay)
            print("Recording start delay: \(delay)s")
        } else {
            // 2フレーム目以降: 最初のフレームからの相対時刻
            let relativeTime = currentTime - firstFrameTime
            frameTimestamps.append(relativeTime)
        }
        
        // ... 既存のフレーム処理
    }
}
```

**重要なポイント**:
- `frameTimestamps[0]`: 録画開始遅延（例: 0.2秒）
- `frameTimestamps[1]`: 2フレーム目の相対時刻（例: 0.016秒）
- `frameTimestamps[n]`: nフレーム目の相対時刻

### 2. Rust側の変更

#### 2.1 FFI関数の呼び出し変更

**ファイル**: `src-tauri/src/core/recorder_macos.rs`

```rust
extern "C" {
    fn swift_recorder_create_with_display(
        output_path: *const i8,
        width: i32,
        height: i32,
        fps: i32,
        bitrate: i32,
        display_id: *const i8,
        start_time: f64  // 追加
    ) -> *mut c_void;
}

impl ScreenRecorder for MacOSRecorder {
    fn start_with_settings_and_display(
        &mut self, 
        frame_rate: u32, 
        quality: &str, 
        display_id: Option<String>
    ) -> Result<()> {
        // ... 既存の処理
        
        // 録画開始時刻を取得
        let start_time = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs_f64();
        
        unsafe {
            self.swift_handle = swift_recorder_create_with_display(
                path_cstr.as_ptr(),
                0,
                0,
                frame_rate as i32,
                bitrate,
                display_id_ptr,
                start_time  // 追加
            );
            // ... エラーハンドリング
        }
        
        // ... 既存の処理
    }
}
```

#### 2.2 SessionManagerの変更

**ファイル**: `src-tauri/src/core/session_manager.rs`

```rust
impl SessionManager {
    pub fn stop(&mut self) -> Result<SessionResult> {
        let session_id = self.current_session.take()
            .ok_or_else(|| anyhow::anyhow!("No active session"))?;

        // Stop recording
        let recording_result = self.recorder.stop()?;

        // Stop click recording
        let mut clicks = self.click_detector.stop_recording()?;

        let session_path = self.base_dir.join(&session_id.0);
        let video_path = session_path.join("recording.mp4");

        // Filter clicks by video duration
        let video_duration_sec = recording_result.duration_ms as f64 / 1000.0;
        clicks.retain(|click| click.relative_time <= video_duration_sec);

        // ✅ 追加: frame_timestamps.jsonを読み込んでクリックを補正
        let flowscriber_dir = session_path.join("flowscriber");
        let frame_timestamps_path = flowscriber_dir.join("frame_timestamps.json");
        
        if frame_timestamps_path.exists() {
            match self.adjust_click_timestamps(&mut clicks, &frame_timestamps_path) {
                Ok(offset) => {
                    println!("Adjusted click timestamps by offset: {}s", offset);
                }
                Err(e) => {
                    eprintln!("Warning: Failed to adjust click timestamps: {}", e);
                    // 補正失敗は警告のみ（後方互換性）
                }
            }
        } else {
            eprintln!("Warning: frame_timestamps.json not found, skipping timestamp adjustment");
        }

        // Save clicks to flowscriber subdirectory
        let clicks_path = flowscriber_dir.join("clicks.json");
        let json = serde_json::to_string_pretty(&clicks)?;
        std::fs::write(&clicks_path, json)?;

        // ... 既存の処理
    }

    /// クリックタイムスタンプを補正
    fn adjust_click_timestamps(
        &self,
        clicks: &mut [Click],
        frame_timestamps_path: &Path
    ) -> Result<f64> {
        // frame_timestamps.jsonを読み込み
        let json = std::fs::read_to_string(frame_timestamps_path)
            .context("Failed to read frame_timestamps.json")?;
        
        let frame_timestamps: Vec<f64> = serde_json::from_str(&json)
            .context("Failed to parse frame_timestamps.json")?;
        
        if frame_timestamps.is_empty() {
            anyhow::bail!("frame_timestamps.json is empty");
        }
        
        // 最初のフレーム時刻 = 録画開始遅延
        let offset = frame_timestamps[0];
        
        // 異常値チェック
        if offset < 0.0 || offset > 1.0 {
            eprintln!("Warning: Unusual recording start delay: {}s", offset);
        }
        
        // 全クリックのrelative_timeを補正
        for click in clicks.iter_mut() {
            click.relative_time -= offset;
            
            // 負の値にならないようにクランプ
            if click.relative_time < 0.0 {
                eprintln!("Warning: Click timestamp became negative after adjustment, clamping to 0.0");
                click.relative_time = 0.0;
            }
        }
        
        Ok(offset)
    }
}
```

## Data Flow

### 録画開始時

```
1. Rust: recording_start_time = 1731544095.777 (例)
2. Rust → Swift: swift_recorder_create_with_display(..., 1731544095.777)
3. Swift: rustStartTime = 1731544095.777 を保存
```

### 最初のフレーム受信時

```
1. Swift: currentTime = 1731544095.977 (例)
2. Swift: delay = 1731544095.977 - 1731544095.777 = 0.2s
3. Swift: frameTimestamps.append(0.2)
```

### クリック発生時

```
1. User: クリック at T=1.0s (Rust基準)
2. Rust: clicks.json に relative_time=1.0 を記録
```

### 録画停止時

```
1. Swift: frame_timestamps.json を保存
   [0.2, 0.016, 0.033, 0.05, ...]
   
2. Rust: frame_timestamps.json を読み込み
   offset = 0.2
   
3. Rust: クリックを補正
   click.relative_time = 1.0 - 0.2 = 0.8
   
4. Rust: 補正済み clicks.json を保存
```

### フレーム抽出時

```
1. Rust: extract_frame(video_path, 0.8)
2. Swift: 動画の0.8秒地点のフレームを抽出
3. 結果: クリックタイミングと一致したフレーム
```

## Error Handling

### ケース1: frame_timestamps.jsonが存在しない

```rust
if !frame_timestamps_path.exists() {
    eprintln!("Warning: frame_timestamps.json not found, skipping timestamp adjustment");
    // 補正をスキップ（後方互換性）
}
```

**理由**: 既存のセッションでエラーにならないようにする

### ケース2: frame_timestamps.jsonが空

```rust
if frame_timestamps.is_empty() {
    anyhow::bail!("frame_timestamps.json is empty");
}
```

**理由**: 空の場合は録画失敗として扱う

### ケース3: 遅延が異常値

```rust
if offset < 0.0 || offset > 1.0 {
    eprintln!("Warning: Unusual recording start delay: {}s", offset);
}
// 補正は実行
```

**理由**: 警告は出すが、補正は実行する

### ケース4: 補正後にrelative_timeが負になる

```rust
if click.relative_time < 0.0 {
    eprintln!("Warning: Click timestamp became negative after adjustment, clamping to 0.0");
    click.relative_time = 0.0;
}
```

**理由**: 録画開始前のクリックは0秒地点として扱う

## Testing Strategy

### 単体テスト

1. `adjust_click_timestamps`のテスト
   - 正常ケース: offset=0.2, clicks=[1.0, 2.0] → [0.8, 1.8]
   - 負の値ケース: offset=0.5, clicks=[0.3] → [0.0]
   - 空配列ケース: エラー

### 統合テスト

1. 録画→停止→clicks.json確認
   - frame_timestamps.json[0]の値を確認
   - clicks.jsonのrelative_timeが補正されているか確認

### 手動テスト

1. 録画中にクリック
2. 停止後、frame_timestamps.jsonとclicks.jsonを確認
3. エクスポートしてPowerPointでマーカー位置を確認

## Performance Considerations

- `frame_timestamps.json`の読み込み: O(n) where n = フレーム数
- クリック補正: O(m) where m = クリック数
- 通常のセッション（3分、60fps）: 約10,800フレーム、数十クリック
- パフォーマンス影響: 無視できるレベル（< 10ms）

## Backward Compatibility

- 既存のセッション（`frame_timestamps.json`がない）: 補正をスキップ、警告のみ
- 既存のコード: FFI関数のシグネチャ変更のみ、他は影響なし
- データ形式: clicks.jsonの形式は変更なし

---
**Created**: 2025-11-14
