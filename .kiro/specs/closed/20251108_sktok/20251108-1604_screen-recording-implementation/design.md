# Design: 画面録画完全実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-4)

## Architecture

### Layer Structure

```
src-tauri/src/
├── core/
│   └── recorder.rs        # 録画ロジック（新規作成）
├── commands/
│   └── recording.rs       # 録画コマンド（新規作成）
├── models/
│   └── recording.rs       # 録画データ構造（新規作成）
└── lib.rs                 # モジュール登録
```

### Dependency Flow

```
Commands (recording.rs)
    ↓
Core (recorder.rs)
    ↓
Models (recording.rs)
    ↓
scap crate
```

## Component Design

### 1. Models Layer

**File**: `src/models/recording.rs`

```rust
use serde::{Serialize, Deserialize};
use std::path::PathBuf;

/// 録画状態
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum RecordingState {
    Idle,
    Recording { start_time: u64 },
}

/// 録画結果
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecordingResult {
    pub file_path: PathBuf,
    pub duration_ms: u64,
}
```

**設計判断**:
- シンプルなenum/structで状態を表現
- Serialize/Deserialize: フロントエンドとの通信用
- 最小限のフィールドのみ（YAGNI原則）

### 2. Core Layer

**File**: `src/core/recorder.rs`

```rust
use crate::models::recording::{RecordingState, RecordingResult};
use anyhow::{Context, Result};
use std::path::PathBuf;

pub struct ScreenRecorder {
    state: RecordingState,
    output_dir: PathBuf,
}

impl ScreenRecorder {
    pub fn new(output_dir: PathBuf) -> Self {
        Self {
            state: RecordingState::Idle,
            output_dir,
        }
    }

    pub fn start(&mut self) -> Result<()> {
        // scap crateで録画開始
        // 状態をRecordingに変更
    }

    pub fn stop(&mut self) -> Result<RecordingResult> {
        // 録画停止
        // MP4ファイル保存
        // 状態をIdleに変更
    }

    pub fn is_recording(&self) -> bool {
        matches!(self.state, RecordingState::Recording { .. })
    }
}
```

**設計判断**:
- Tauri非依存（純粋なRust）
- テストしやすい構造
- 状態管理をstructで保持

### 3. Commands Layer

**File**: `src/commands/recording.rs`

```rust
use tauri::State;
use std::sync::Mutex;
use crate::core::recorder::ScreenRecorder;

pub struct AppState {
    pub recorder: Mutex<ScreenRecorder>,
}

#[tauri::command]
pub async fn start_recording(
    state: State<'_, AppState>
) -> Result<String, String> {
    let mut recorder = state.recorder.lock().unwrap();
    recorder.start()
        .map(|_| "Recording started".to_string())
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn stop_recording(
    state: State<'_, AppState>
) -> Result<String, String> {
    let mut recorder = state.recorder.lock().unwrap();
    recorder.stop()
        .map(|result| format!("Saved to: {:?}", result.file_path))
        .map_err(|e| e.to_string())
}
```

**設計判断**:
- 薄いブリッジレイヤー
- エラーハンドリングとデータ変換のみ
- ロジックはCoreに委譲

## Implementation Details

### 1. Xcodeインストール

**手順**:
1. App Storeから"Xcode"を検索
2. インストール（約12GB、時間がかかる）
3. 初回起動でCommand Line Toolsをインストール
4. ターミナルで確認: `xcode-select -p`

### 2. scap crateの使用

**Cargo.toml**:
```toml
[dependencies]
scap = "0.1.0-beta.1"
anyhow = "2.0"
chrono = "0.4"  # ファイル名のタイムスタンプ用
```

**基本的な使用方法**:
```rust
use scap::{capturer::Capturer, frame::Frame};

// キャプチャラー作成
let mut capturer = Capturer::new()?;

// 録画開始
capturer.start_capture()?;

// フレーム取得ループ
while let Ok(frame) = capturer.get_next_frame() {
    // フレームをMP4に書き込み
}

// 録画停止
capturer.stop_capture()?;
```

### 3. MP4エンコーディング

**方針**: scap crateのフレームをMP4に変換

**オプション**:
1. **ffmpeg-next crate**: Rustバインディング
2. **mp4 crate**: 純粋なRust実装

**選定**: ffmpeg-next（実績があり、高品質）

**Cargo.toml**:
```toml
[dependencies]
ffmpeg-next = "7.0"
```

### 4. ファイル保存

**ディレクトリ構造**:
```
flowscriber/
└── recordings/
    ├── recording_20251108_160000.mp4
    └── recording_20251108_160500.mp4
```

**ファイル名生成**:
```rust
use chrono::Local;

fn generate_filename() -> String {
    let now = Local::now();
    format!("recording_{}.mp4", now.format("%Y%m%d_%H%M%S"))
}
```

## Error Handling

### エラー種類

```rust
use thiserror::Error;

#[derive(Error, Debug)]
pub enum RecordingError {
    #[error("Already recording")]
    AlreadyRecording,
    
    #[error("Not recording")]
    NotRecording,
    
    #[error("Capture error: {0}")]
    CaptureError(String),
    
    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),
}
```

### エラーハンドリング戦略

- Core Layer: `Result<T, RecordingError>`を返す
- Commands Layer: エラーを`String`に変換してフロントエンドに返す
- ログ: `tracing`でエラーを記録

## Testing Strategy

### Unit Tests

**Core Layer**:
```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_recorder_initial_state() {
        let recorder = ScreenRecorder::new(PathBuf::from("./test"));
        assert!(!recorder.is_recording());
    }

    #[test]
    fn test_start_recording() {
        let mut recorder = ScreenRecorder::new(PathBuf::from("./test"));
        let result = recorder.start();
        assert!(result.is_ok());
        assert!(recorder.is_recording());
    }
}
```

### Manual Testing

1. 録画開始コマンド実行
2. 数秒待機
3. 録画停止コマンド実行
4. `recordings/`ディレクトリにMP4ファイルが存在することを確認
5. MP4ファイルを再生して内容を確認

## Performance Considerations

### 最適化ポイント

- **フレームレート**: 30fps（デフォルト）
- **解像度**: システムのネイティブ解像度
- **エンコーディング**: H.264（バランス重視）

### リソース管理

- 録画中のメモリ使用量: 監視のみ（最適化は後続SPECで）
- CPU使用率: 監視のみ

## Migration Path

### 既存コードへの影響

**影響なし**: 新規機能のため、既存のPython版には影響しない

### 次のステップ（小SPEC-5）への準備

- `ScreenRecorder`の設計を他機能（クリック検知、マイク録音）と統合しやすい形にする
- 状態管理の一貫性を保つ

## Risks & Mitigation

### リスク1: Xcodeインストールの失敗

**対策**: 
- 公式ドキュメントに従う
- インストール後に`xcode-select -p`で確認

### リスク2: scap crateの動作不良

**対策**:
- PoC時の調査結果を参照
- 問題発生時はGitHub Issuesを確認
- 最悪の場合、代替ライブラリ（screencapturekit-rs）を検討

### リスク3: MP4エンコーディングの失敗

**対策**:
- ffmpeg-nextの実績を信頼
- エラーハンドリングを適切に実装
- ログで詳細を記録

---
**Created**: 2025-11-08
