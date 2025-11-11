# Design: Settings Integration

**Related SPECs**: settings-integration

## Design Concept

**"Settings → SessionManager → ScreenRecorder → Swift"**

設定値をフロントエンドからRustに渡し、Swift ScreenRecorderのAVFoundation設定に反映させる。

## Architecture

```
Frontend (TypeScript)          Backend (Rust)                    Native (Swift)
┌─────────────────┐           ┌──────────────────┐             ┌──────────────────┐
│ useSession      │           │ start_session    │             │ ScreenRecorder   │
│  - frameRate    │──────────▶│  - frameRate     │────────────▶│  - fps           │
│  - quality      │           │  - quality       │             │  - bitrate       │
└─────────────────┘           └──────────────────┘             └──────────────────┘
        │                              │                                │
        │                              ▼                                ▼
        │                     ┌──────────────────┐             ┌──────────────────┐
        │                     │ SessionManager   │             │ AVAssetWriter    │
        │                     │  - start_with_   │             │  - AVVideoAverage│
        │                     │    settings()    │             │    BitRateKey    │
        │                     └──────────────────┘             └──────────────────┘
        │                              │
        │                              ▼
        │                     ┌──────────────────┐
        │                     │ ScreenRecorder   │
        │                     │  - start_with_   │
        │                     │    settings()    │
        │                     └──────────────────┘
        ▼
┌─────────────────┐
│ Tauri Store     │
│ settings.json   │
└─────────────────┘
```

## Implementation Approach

**設定を引数として渡す**

設定値をフロントエンドからRustに明示的に渡し、各レイヤーで伝播させる。

**利点**:
- シンプル
- Rust側でStoreを読む必要がない
- テストしやすい
- 依存が明確

## Detailed Design

### 1. Frontend Changes

#### useSession.ts
```typescript
import { loadSettings } from '../utils/store';

const startSession = async () => {
  try {
    setError(null);
    const settings = await loadSettings();
    
    await invoke('start_session', {
      frameRate: settings.frameRate,
      quality: settings.quality,
    });
    
    setIsRecording(true);
  } catch (err) {
    setError(err as string);
    throw err;
  }
};
```

### 2. Backend Changes

#### commands/session.rs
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

#### core/session_manager.rs
```rust
pub fn start_with_settings(&mut self, frame_rate: u32, quality: &str) -> Result<SessionId> {
    if self.current_session.is_some() {
        return Err(anyhow::anyhow!("Session already started"));
    }

    let session_id = SessionId::new();
    let session_path = self.base_dir.join(&session_id.0);
    std::fs::create_dir_all(&session_path)?;

    let flowscriber_dir = session_path.join("flowscriber");
    std::fs::create_dir_all(&flowscriber_dir)?;

    let start_time = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs_f64();
    self.recording_start_time = Some(start_time);

    self.recorder.set_output_path(session_path.clone());
    
    // Pass settings to recorder
    self.recorder.start_with_settings(frame_rate, quality)?;
    
    self.click_detector.start_with_time(start_time)?;
    self.current_session = Some(session_id.clone());
    
    Ok(session_id)
}
```

#### core/recorder_macos.rs
```rust
extern "C" {
    fn swift_recorder_create(
        output_path: *const i8,
        width: i32,
        height: i32,
        fps: i32,
        bitrate: i32  // 追加
    ) -> *mut c_void;
    // ... other functions
}

impl MacOSRecorder {
    pub fn start_with_settings(&mut self, frame_rate: u32, quality: &str) -> Result<()> {
        if self.is_recording() {
            anyhow::bail!("Already recording");
        }

        std::fs::create_dir_all(&self.output_dir)
            .context("Failed to create output directory")?;

        let file_path = self.output_dir.join("recording.mp4");
        let path_cstr = CString::new(file_path.to_str().unwrap())
            .context("Failed to create CString")?;

        // Map quality to bitrate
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
                bitrate
            );
            
            if self.swift_handle.is_null() {
                anyhow::bail!("Failed to create Swift recorder");
            }

            if !swift_recorder_start(self.swift_handle) {
                swift_recorder_destroy(self.swift_handle);
                self.swift_handle = std::ptr::null_mut();
                anyhow::bail!("Failed to start recording");
            }
        }

        let start_time = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_millis() as u64;

        self.start_time = Some(start_time);
        self.current_file = Some(file_path);
        self.state = RecordingState::Recording { start_time };

        Ok(())
    }
}
```

#### core/recorder_trait.rs
```rust
pub trait ScreenRecorder: Send + Sync {
    fn new(output_dir: PathBuf) -> Self;
    fn set_output_path(&mut self, path: PathBuf);
    fn start(&mut self) -> Result<()>;
    fn start_with_settings(&mut self, frame_rate: u32, quality: &str) -> Result<()>;  // 追加
    fn stop(&mut self) -> Result<RecordingResult>;
    fn is_recording(&self) -> bool;
}
```

### 3. Swift Changes

#### swift/ScreenRecorderBridge.swift
```swift
@_cdecl("swift_recorder_create")
func swift_recorder_create(
    outputPath: UnsafePointer<CChar>,
    width: Int32,
    height: Int32,
    fps: Int32,
    bitrate: Int32  // 追加
) -> UnsafeMutableRawPointer? {
    let path = String(cString: outputPath)
    
    do {
        let recorder = try ScreenRecorder(
            outputPath: path,
            width: Int(width),
            height: Int(height),
            fps: Int(fps),
            bitrate: Int(bitrate)  // 追加
        )
        return Unmanaged.passRetained(recorder).toOpaque()
    } catch {
        print("Failed to create recorder: \(error)")
        return nil
    }
}
```

#### swift/ScreenRecorder.swift
```swift
class ScreenRecorder {
    private let assetWriter: AVAssetWriter
    private let videoInput: AVAssetWriterInput
    private var stream: SCStream?
    private let streamOutput: StreamOutput
    private var isRecording = false
    private let outputPath: String
    
    init(outputPath: String, width: Int, height: Int, fps: Int, bitrate: Int) throws {
        self.outputPath = outputPath
        let url = URL(fileURLWithPath: outputPath)
        
        assetWriter = try AVAssetWriter(url: url, fileType: .mp4)
        
        let videoSettings: [String: Any] = [
            AVVideoCodecKey: AVVideoCodecType.h264,
            AVVideoWidthKey: width,
            AVVideoHeightKey: height,
            AVVideoCompressionPropertiesKey: [
                AVVideoAverageBitRateKey: bitrate,  // 可変に変更
                AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel
            ]
        ]
        
        videoInput = AVAssetWriterInput(mediaType: .video, outputSettings: videoSettings)
        videoInput.expectsMediaDataInRealTime = true
        
        guard assetWriter.canAdd(videoInput) else {
            throw NSError(domain: "ScreenRecorder", code: 1, userInfo: [NSLocalizedDescriptionKey: "Cannot add video input"])
        }
        assetWriter.add(videoInput)
        
        streamOutput = StreamOutput(videoInput: videoInput)
    }
    
    // ... rest of the implementation
}
```

### 4. Save Location (起動時設定)

#### lib.rs
```rust
use tauri_plugin_store::StoreExt;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .setup(|app| {
            // Load save location from store
            let store = app.store("settings.json")?;
            let save_location: String = store
                .get("saveLocation")
                .and_then(|v| v.as_str().map(String::from))
                .unwrap_or_else(|| {
                    let home = dirs::home_dir().expect("Failed to get home directory");
                    home.join("Movies").join("FlowScriber")
                        .to_str()
                        .unwrap()
                        .to_string()
                });
            
            let output_dir = PathBuf::from(save_location);
            std::fs::create_dir_all(&output_dir)?;
            
            app.manage(AppState {
                session_manager: Mutex::new(SessionManager::new(output_dir)),
            });
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::session::start_session,
            commands::session::stop_session,
            commands::session::get_session_status,
            // ... other commands (古いコマンドは削除)
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

### 5. 古いコード削除

#### lib.rs
```rust
// 削除:
// - start_recording 関数
// - stop_recording 関数
// - get_click_count 関数
// - AppState の recorder, click_detector フィールド
// - invoke_handler から start_screen_recording, stop_screen_recording
```

#### commands/recording.rs
```rust
// ファイル全体を削除
```

#### commands/mod.rs
```rust
// 削除:
// pub mod recording;
```

## Testing Strategy

### Manual Testing

1. **Frame Rate確認**
   ```bash
   ffprobe recording.mp4 2>&1 | grep "fps"
   # 30fps, 60fps, 120fps を確認
   ```

2. **Quality確認**
   ```bash
   ffprobe recording.mp4 2>&1 | grep "bitrate"
   # High: ~10 Mbps
   # Medium: ~5 Mbps
   # Low: ~2 Mbps
   ```

3. **Save Location確認**
   - 設定で保存先を変更
   - アプリを再起動
   - 録画後、指定した場所にファイルが存在することを確認

### Test Cases

| Setting | Value | Expected Result |
|---------|-------|----------------|
| Frame Rate | 30 | 30 fps |
| Frame Rate | 60 | 60 fps |
| Frame Rate | 120 | 120 fps |
| Quality | High | ~10 Mbps |
| Quality | Medium | ~5 Mbps |
| Quality | Low | ~2 Mbps |
| Save Location | Default | ~/Movies/FlowScriber/ |
| Save Location | Custom | 指定したパス |

---
**Created**: 2025-11-11
