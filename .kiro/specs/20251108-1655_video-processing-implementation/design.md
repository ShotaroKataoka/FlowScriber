# Design: 動画処理実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-7)

## Architecture

### Layer Structure

```
src-tauri/src/
├── core/
│   ├── recorder.rs          # 更新（フレームタイムスタンプ記録）
│   ├── session_manager.rs   # 更新（タイムスタンプ保存）
│   └── video_processor.rs   # 新規作成
├── commands/
│   └── video.rs             # 新規作成
├── models/
│   └── frame.rs             # 新規作成
└── utils/
    └── ffmpeg.rs            # 新規作成（ffmpegヘルパー）
```

## Component Design

### 1. Models Layer

**File**: `src/models/frame.rs`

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

/// フレームタイムスタンプ（録画中に記録）
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FrameTimestamps {
    pub timestamps: Vec<f64>,  // Unix timestamp
}
```

### 2. Core Layer - ScreenRecorder更新

**File**: `src/core/recorder.rs`

**課題**: ffmpegコマンド方式では、各フレームのキャプチャタイミングを直接取得できない

**解決策**: 録画開始時刻とFPSから推定

```rust
pub struct ScreenRecorder {
    // 既存フィールド
    recording_process: Option<Child>,
    output_path: Option<PathBuf>,
    base_dir: PathBuf,
    
    // 新規フィールド
    start_time: Option<f64>,  // Unix timestamp
    fps: f64,                 // 30.0
}

impl ScreenRecorder {
    pub fn start(&mut self) -> Result<()> {
        // 録画開始時刻を記録
        self.start_time = Some(current_timestamp());
        
        // 既存の録画開始処理
        // ...
    }
    
    pub fn stop(&mut self) -> Result<RecordingResult> {
        // 既存の録画停止処理
        // ...
        
        // フレーム数を取得（ffprobeで動画を解析）
        let frame_count = get_frame_count(&video_path)?;
        
        // フレームタイムスタンプを生成
        let timestamps = self.generate_frame_timestamps(frame_count);
        
        Ok(RecordingResult {
            file_path: video_path,
            frame_timestamps: timestamps,
        })
    }
    
    fn generate_frame_timestamps(&self, frame_count: usize) -> Vec<f64> {
        let start = self.start_time.unwrap();
        (0..frame_count)
            .map(|i| start + (i as f64 / self.fps))
            .collect()
    }
}
```

### 3. Core Layer - VideoProcessor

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
    
    /// 最近傍フレーム検索
    pub fn find_nearest_frame(
        &self,
        click_timestamp: f64,
        frame_timestamps: &[f64],
    ) -> usize {
        frame_timestamps
            .iter()
            .enumerate()
            .min_by(|(_, a), (_, b)| {
                let diff_a = (click_timestamp - **a).abs();
                let diff_b = (click_timestamp - **b).abs();
                diff_a.partial_cmp(&diff_b).unwrap()
            })
            .map(|(idx, _)| idx)
            .unwrap_or(0)
    }
    
    /// フレーム抽出
    pub fn extract_frame(
        &self,
        video_path: &Path,
        frame_number: usize,
    ) -> Result<PathBuf> {
        let output_path = self.session_dir
            .join("thumbnails")
            .join(format!("frame_{:04}.png", frame_number));
        
        std::fs::create_dir_all(output_path.parent().unwrap())?;
        
        // ffmpegでフレーム抽出
        let status = std::process::Command::new("ffmpeg")
            .args(&[
                "-i", video_path.to_str().unwrap(),
                "-vf", &format!("select=eq(n\\,{})", frame_number),
                "-vframes", "1",
                output_path.to_str().unwrap(),
            ])
            .status()?;
        
        if !status.success() {
            return Err(anyhow::anyhow!("Failed to extract frame"));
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
                thumbnail_path.to_str().unwrap(),
            ])
            .status()?;
        
        if !status.success() {
            return Err(anyhow::anyhow!("Failed to generate thumbnail"));
        }
        
        Ok(thumbnail_path)
    }
    
    /// クリックからフレーム情報を生成
    pub fn process_clicks(
        &self,
        video_path: &Path,
        clicks: &[ClickEvent],
        frame_timestamps: &[f64],
    ) -> Result<Vec<FrameInfo>> {
        let mut frames = Vec::new();
        
        for click in clicks {
            // Unix timestampをミリ秒から秒に変換
            let click_ts = click.timestamp as f64 / 1000.0;
            
            // 最近傍フレームを検索
            let frame_number = self.find_nearest_frame(click_ts, frame_timestamps);
            
            // フレーム抽出
            let frame_path = self.extract_frame(video_path, frame_number)?;
            
            // サムネイル生成
            let thumbnail_path = self.generate_thumbnail(&frame_path)?;
            
            // 動画内のタイムスタンプ（秒）
            let video_timestamp = frame_number as f64 / 30.0; // TODO: FPS取得
            
            frames.push(FrameInfo {
                frame_number,
                timestamp: video_timestamp,
                thumbnail_path,
            });
        }
        
        Ok(frames)
    }
}
```

### 4. SessionManager更新

**File**: `src/core/session_manager.rs`

```rust
pub fn stop(&mut self) -> Result<SessionResult> {
    // 既存の停止処理
    let recording_result = self.recorder.stop()?;
    let clicks = self.click_detector.stop()?;
    
    // フレームタイムスタンプを保存
    let session_path = self.base_dir.join(&session_id.0);
    let timestamps_path = session_path.join("frame_timestamps.json");
    let json = serde_json::to_string_pretty(&recording_result.frame_timestamps)?;
    std::fs::write(&timestamps_path, json)?;
    
    // クリックデータを保存
    // ...
    
    // 動画ファイルを移動
    // ...
    
    Ok(SessionResult {
        session_id,
        video_path,
        clicks_path,
        timestamps_path,  // 新規
        audio_path: None,
        click_count: clicks.len(),
    })
}
```

### 5. Commands Layer

**File**: `src/commands/video.rs`

```rust
use tauri::State;
use crate::AppState;
use crate::models::frame::FrameInfo;
use std::path::PathBuf;

#[tauri::command]
pub async fn process_session_frames(
    state: State<'_, AppState>,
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
    
    // フレームタイムスタンプを読み込み
    let timestamps_path = session_dir.join("frame_timestamps.json");
    let timestamps_json = std::fs::read_to_string(&timestamps_path)
        .map_err(|e| e.to_string())?;
    let timestamps: Vec<f64> = serde_json::from_str(&timestamps_json)
        .map_err(|e| e.to_string())?;
    
    // フレーム処理
    let processor = VideoProcessor::new(session_dir);
    processor.process_clicks(&video_path, &clicks, &timestamps)
        .map_err(|e| e.to_string())
}
```

## Design Principles

### 1. Python実装の知見を活用
- フレームタイムスタンプを最初から記録
- 最近傍フレーム検索で100%正確なマッピング

### 2. ffmpegコマンド方式の制約
- 各フレームのキャプチャタイミングを直接取得できない
- 録画開始時刻 + FPS で推定
- ffprobeで実際のフレーム数を取得

### 3. シンプルな実装
- 線形探索（数万フレーム程度なので十分高速）
- 過度な最適化を避ける

## Future Improvements

### より正確なタイムスタンプ取得
- ffmpegの進捗出力をパースしてフレーム情報を取得
- または: scap crateに移行してフレームキャプチャを直接制御

---
**Created**: 2025-11-08
