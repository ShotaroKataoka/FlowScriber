# Design: 録画・検知・録音の統合

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-6)

## Architecture

### Layer Structure

```
src-tauri/src/
├── core/
│   ├── recorder.rs          # 既存
│   ├── click_detector.rs    # 既存
│   └── session_manager.rs   # 新規作成
├── commands/
│   ├── recording.rs         # 既存（残す）
│   └── session.rs           # 新規作成
├── models/
│   ├── recording.rs         # 既存
│   ├── click.rs             # 既存
│   └── session.rs           # 新規作成
└── lib.rs                   # 更新
```

### Dependency Flow

```
Commands (session.rs)
    ↓
Core (session_manager.rs)
    ↓
├─ ScreenRecorder
├─ ClickDetector
└─ AudioRecorder (tauri-plugin)
```

## Component Design

### 1. Models Layer

**File**: `src/models/session.rs`

```rust
use serde::{Serialize, Deserialize};
use std::path::PathBuf;

/// セッションID
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionId(pub String);

impl SessionId {
    pub fn new() -> Self {
        let timestamp = chrono::Local::now().format("%Y%m%d_%H%M%S");
        Self(format!("session_{}", timestamp))
    }
}

/// セッション結果
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionResult {
    pub session_id: SessionId,
    pub video_path: PathBuf,
    pub clicks_path: PathBuf,
    pub audio_path: Option<PathBuf>,
    pub click_count: usize,
}
```

### 2. Core Layer

**File**: `src/core/session_manager.rs`

```rust
use crate::core::{recorder::ScreenRecorder, click_detector::ClickDetector};
use crate::models::{session::{SessionId, SessionResult}, click::ClickEvent};
use anyhow::Result;
use std::path::PathBuf;

pub struct SessionManager {
    recorder: ScreenRecorder,
    click_detector: ClickDetector,
    current_session: Option<SessionId>,
    session_dir: PathBuf,
}

impl SessionManager {
    pub fn new(base_dir: PathBuf) -> Self {
        Self {
            recorder: ScreenRecorder::new(base_dir.clone()),
            click_detector: ClickDetector::new(),
            current_session: None,
            session_dir: base_dir,
        }
    }

    pub fn start(&mut self) -> Result<SessionId> {
        if self.current_session.is_some() {
            return Err(anyhow::anyhow!("Session already started"));
        }

        let session_id = SessionId::new();
        
        // Create session directory
        let session_path = self.session_dir.join(&session_id.0);
        std::fs::create_dir_all(&session_path)?;

        // Start recording
        self.recorder.start()?;
        
        // Start click detection
        self.click_detector.start()?;

        // TODO: Start audio recording (tauri-plugin)

        self.current_session = Some(session_id.clone());
        Ok(session_id)
    }

    pub fn stop(&mut self) -> Result<SessionResult> {
        let session_id = self.current_session.take()
            .ok_or_else(|| anyhow::anyhow!("No active session"))?;

        // Stop recording
        let recording_result = self.recorder.stop()?;

        // Stop click detection
        let clicks = self.click_detector.stop()?;

        // TODO: Stop audio recording

        // Save clicks to session directory
        let session_path = self.session_dir.join(&session_id.0);
        let clicks_path = session_path.join("clicks.json");
        let json = serde_json::to_string_pretty(&clicks)?;
        std::fs::write(&clicks_path, json)?;

        // Move video to session directory
        let video_path = session_path.join("video.mp4");
        std::fs::rename(&recording_result.file_path, &video_path)?;

        Ok(SessionResult {
            session_id,
            video_path,
            clicks_path,
            audio_path: None, // TODO
            click_count: clicks.len(),
        })
    }

    pub fn is_active(&self) -> bool {
        self.current_session.is_some()
    }

    pub fn get_session_id(&self) -> Option<SessionId> {
        self.current_session.clone()
    }
}
```

### 3. Commands Layer

**File**: `src/commands/session.rs`

```rust
use tauri::State;
use crate::AppState;
use crate::models::session::{SessionId, SessionResult};

#[tauri::command]
pub async fn start_session(
    state: State<'_, AppState>
) -> Result<SessionId, String> {
    let mut manager = state.session_manager.lock().unwrap();
    manager.start()
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn stop_session(
    state: State<'_, AppState>
) -> Result<SessionResult, String> {
    let mut manager = state.session_manager.lock().unwrap();
    manager.stop()
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_session_status(
    state: State<'_, AppState>
) -> Result<bool, String> {
    let manager = state.session_manager.lock().unwrap();
    Ok(manager.is_active())
}
```

### 4. AppState Update

**File**: `src/lib.rs`

```rust
pub struct AppState {
    pub session_manager: Mutex<SessionManager>,
    // Keep old ones for compatibility
    pub recorder: Mutex<ScreenRecorder>,
    pub click_detector: Mutex<ClickDetector>,
}
```

## Design Principles

### 1. 疎結合
- SessionManagerは各機能のインターフェースのみに依存
- 実装の差し替えが容易

### 2. 単一責任
- SessionManager: セッション管理のみ
- ScreenRecorder: 録画のみ
- ClickDetector: クリック検知のみ

### 3. エラーハンドリング
- 一部失敗時のロールバック（将来実装）
- 明確なエラーメッセージ

### 4. データの一貫性
- セッションIDで統一管理
- セッションディレクトリに全データを保存

## Migration Strategy

### 段階的移行
1. SessionManager実装
2. 新しいコマンド追加
3. 既存コマンドは残す（互換性）
4. UIは新しいコマンドを使用

### 後方互換性
- 既存の`start_recording`/`stop_recording`は残す
- テスト・デバッグ用に使用可能

## Future Extensions

### 容易に追加可能な機能
- キーボード検知
- ウィンドウフォーカス検知
- システムイベント記録

### 実装の差し替え
- クリック検知: rdev → 別ライブラリ
- 録画: ffmpeg → scap crate
- 録音: tauri-plugin → 別実装

---
**Created**: 2025-11-08
