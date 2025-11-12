# Design: 動画処理実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-7)

## Architecture

### Layer Structure

```
src-tauri/src/
├── core/
│   ├── recorder.rs          # 更新（録画開始時刻記録）
│   ├── click_detector.rs    # 更新（相対時刻記録）
│   ├── session_manager.rs   # 更新（開始時刻管理）
│   └── video_processor.rs   # 新規作成
├── commands/
│   └── video.rs             # 新規作成
├── models/
│   ├── click.rs             # 更新（相対時刻追加）
│   └── frame.rs             # 新規作成
└── utils/
    └── ffmpeg.rs            # 新規作成（ffmpegヘルパー）
```

## Component Design

### 1. Models Layer

**File**: `src/models/click.rs` (更新)

```rust
use serde::{Serialize, Deserialize};

/// クリックイベント
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClickEvent {
    pub timestamp: u64,      // Unix timestamp (ミリ秒)
    pub relative_time: f64,  // 録画開始からの相対時刻（秒）- 新規追加
    pub x: f64,
    pub y: f64,
}
```

**File**: `src/models/frame.rs` (新規)

```rust
use serde::{Serialize, Deserialize};
use std::path::PathBuf;

/// フレーム情報
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FrameInfo {
    pub frame_number: usize,
    pub timestamp: f64,        // 動画内のタイムスタンプ（秒）
    pub thumbnail_path: PathBuf,
}
```

### 2. SessionManager更新

**File**: `src/core/session_manager.rs`

```rust
use std::time::{SystemTime, UNIX_EPOCH};

pub struct SessionManager {
    recorder: ScreenRecorder,
    click_detector: ClickDetector,
    current_session: Option<SessionId>,
    base_dir: PathBuf,
    recording_start_time: Option<f64>,  // 新規追加
}

impl SessionManager {
    pub fn start(&mut self) -> Result<SessionId> {
        // 録画開始時刻を記録
        let start_time = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs_f64();
        self.recording_start_time = Some(start_time);
        
        // 録画開始
        self.recorder.start()?;
        
        // クリック検知開始（開始時刻を渡す）
        self.click_detector.start_with_time(start_time)?;
        
        // ...
    }
    
    pub fn stop(&mut self) -> Result<SessionResult> {
        // 録画停止
        let recording_result = self.recorder.stop()?;
        
        // クリック検知停止
        let clicks = self.click_detector.stop()?;
        
        // クリックデータを保存（相対時刻を含む）
        let session_path = self.base_dir.join(&session_id.0);
        let clicks_path = session_path.join("clicks.json");
        let json = serde_json::to_string_pretty(&clicks)?;
        std::fs::write(&clicks_path, json)?;
        
        // ...
    }
}
```

### 3. ClickDetector更新

**File**: `src/core/click_detector.rs`

```rust
pub struct ClickDetector {
    clicks: Arc<Mutex<Vec<ClickEvent>>>,
    is_detecting: Arc<Mutex<bool>>,
    last_position: Arc<Mutex<(f64, f64)>>,
    recording_start_time: Arc<Mutex<Option<f64>>>,  // 新規追加
}

impl ClickDetector {
    pub fn start_with_time(&self, start_time: f64) -> Result<()> {
        let mut is_detecting = self.is_detecting.lock().unwrap();
        if *is_detecting {
            return Err(anyhow::anyhow!("Already detecting"));
        }
        *is_detecting = true;
        
        // 録画開始時刻を記録
        *self.recording_start_time.lock().unwrap() = Some(start_time);
        
        // Clear previous clicks
        self.clicks.lock().unwrap().clear();
        
        let clicks = Arc::clone(&self.clicks);
        let is_detecting = Arc::clone(&self.is_detecting);
        let last_position = Arc::clone(&self.last_position);
        let recording_start_time = Arc::clone(&self.recording_start_time);
        
        std::thread::spawn(move || {
            let callback = move |event: Event| {
                if !*is_detecting.lock().unwrap() {
                    return;
                }
                
                match event.event_type {
                    EventType::MouseMove { x, y } => {
                        *last_position.lock().unwrap() = (x, y);
                    }
                    EventType::ButtonPress(_) => {
                        let timestamp = SystemTime::now()
                            .duration_since(UNIX_EPOCH)
                            .unwrap()
                            .as_millis() as u64;
                        
                        // 相対時刻を計算
                        let start_time = recording_start_time.lock().unwrap().unwrap();
                        let current_time = timestamp as f64 / 1000.0;
                        let relative_time = current_time - start_time;
                        
                        let (x, y) = *last_position.lock().unwrap();
                        let click = ClickEvent {
                            timestamp,
                            relative_time,
                            x,
                            y,
                        };
                        clicks.lock().unwrap().push(click);
                    }
                    _ => {}
                }
            };
            
            if let Err(e) = listen(callback) {
                eprintln!("Error in click detection: {:?}", e);
            }
        });
        
        Ok(())
    }
}
```

### 4. VideoProcessor

**File**: `src/core/video_processor.rs`

```rust
use crate::models::{frame::FrameInfo, click::ClickEvent};
use anyhow::Result;
use std::path::{Path, PathBuf};

pub struct VideoProcessor {
    session_dir: PathBuf,
}

impl VideoProcessor {
    pub fn new(session_dir: PathBuf) -> Self {
        Self { session_dir }
    }
    
    /// フレーム抽出（相対時刻ベース）
    pub fn extract_frame(
        &self,
        video_path: &Path,
        relative_time: f64,
    ) -> Result<PathBuf> {
        let thumbnails_dir = self.session_dir.join("thumbnails");
        std::fs::create_dir_all(&thumbnails_dir)?;
        
        let output_path = thumbnails_dir.join(format!("frame_{:.3}.png", relative_time));
        
        // ffmpegで指定時刻のフレームを抽出
        let status = std::process::Command::new("ffmpeg")
            .args(&[
                "-ss", &relative_time.to_string(),  // シーク位置
                "-i", video_path.to_str().unwrap(),
                "-vframes", "1",
                "-y",  // 上書き
                output_path.to_str().unwrap(),
            ])
            .output()?;
        
        if !status.status.success() {
            return Err(anyhow::anyhow!("Failed to extract frame: {}", 
                String::from_utf8_lossy(&status.stderr)));
        }
        
        Ok(output_path)
    }
    
    /// サムネイル生成
    pub fn generate_thumbnail(
        &self,
        frame_path: &Path,
    ) -> Result<PathBuf> {
        let thumbnail_path = frame_path
            .parent()
            .unwrap()
            .join(format!("thumb_{}", frame_path.file_name().unwrap().to_str().unwrap()));
        
        // ffmpegでリサイズ
        let status = std::process::Command::new("ffmpeg")
            .args(&[
                "-i", frame_path.to_str().unwrap(),
                "-vf", "scale=160:90",
                "-y",
                thumbnail_path.to_str().unwrap(),
            ])
            .output()?;
        
        if !status.status.success() {
            return Err(anyhow::anyhow!("Failed to generate thumbnail"));
        }
        
        Ok(thumbnail_path)
    }
    
    /// クリックからフレーム情報を生成
    pub fn process_clicks(
        &self,
        video_path: &Path,
        clicks: &[ClickEvent],
    ) -> Result<Vec<FrameInfo>> {
        let mut frames = Vec::new();
        
        for (idx, click) in clicks.iter().enumerate() {
            // 相対時刻を使用してフレーム抽出
            let frame_path = self.extract_frame(video_path, click.relative_time)?;
            
            // サムネイル生成
            let thumbnail_path = self.generate_thumbnail(&frame_path)?;
            
            frames.push(FrameInfo {
                frame_number: idx,
                timestamp: click.relative_time,
                thumbnail_path,
            });
        }
        
        Ok(frames)
    }
}
```

### 5. Commands Layer

**File**: `src/commands/video.rs`

```rust
use tauri::State;
use crate::AppState;
use crate::models::frame::FrameInfo;
use crate::models::click::ClickEvent;
use crate::core::video_processor::VideoProcessor;
use std::path::PathBuf;

#[tauri::command]
pub async fn process_session_frames(
    session_id: String,
) -> Result<Vec<FrameInfo>, String> {
    // セッションディレクトリを取得
    let session_dir = PathBuf::from("../recordings").join(&session_id);
    
    // 動画パス
    let video_path = session_dir.join("video.mp4");
    
    // クリックデータを読み込み
    let clicks_path = session_dir.join("clicks.json");
    let clicks_json = std::fs::read_to_string(&clicks_path)
        .map_err(|e| e.to_string())?;
    let clicks: Vec<ClickEvent> = serde_json::from_str(&clicks_json)
        .map_err(|e| e.to_string())?;
    
    // フレーム処理
    let processor = VideoProcessor::new(session_dir);
    processor.process_clicks(&video_path, &clicks)
        .map_err(|e| e.to_string())
}
```

## Design Principles

### 1. 相対時刻アプローチ
- 録画開始時刻を記録
- クリックタイムスタンプから相対時刻を計算
- ffmpegの`-ss`オプションで指定時刻のフレームを抽出

### 2. フレームドロップの扱い
- **短期的**: 相対時刻で十分正確と仮定
- **検証**: 実際にフレームドロップが問題になるか確認
- **長期的**: 問題があればffmpeg進捗パースまたはscap移行

### 3. シンプルな実装
- 複雑な最近傍検索は不要
- ffmpegの`-ss`オプションが自動的に最近傍フレームを選択

## Future Improvements

### フレームドロップが問題になった場合
1. ffmpegの進捗出力をリアルタイムでパース
2. scap crateに移行してフレームキャプチャを直接制御

---
**Created**: 2025-11-08
**Updated**: 2025-11-08 (相対時刻アプローチに変更)
