# FlowScriber Design Philosophy

## Core Philosophy

**Simplicity-First with Lightweight Layering**

FlowScriberは小〜中規模のデスクトップアプリケーションです。過度な抽象化を避け、シンプルで理解しやすいコードを優先します。必要最小限のレイヤー分離で、変更に強く、テストしやすい設計を目指します。

---

## Why Simplicity-First?

### プロジェクトの特性

**規模**: 小〜中規模
- 単一デスクトップアプリ
- 機能は明確で限定的（録画→編集→出力）
- 1-2人での開発

**複雑性**: 低〜中
- ドメインロジック: シンプル
- 技術的複雑性: 中程度（システムAPI、動画処理）
- ビジネスロジック: 少ない

**変更頻度**: 低〜中
- コア機能は安定
- 将来的にAI機能追加の可能性

### 不採用の設計パターンと理由

❌ **Clean Architecture**: オーバーエンジニアリング
- 小規模プロジェクトには重すぎる
- 抽象化レイヤーが多すぎる（Entity, UseCase, Gateway, Presenter...）
- 開発速度が落ちる

❌ **DDD (Domain-Driven Design)**: 不要
- ドメインロジックが複雑ではない
- エンティティ、集約、リポジトリパターンは過剰
- ユビキタス言語の必要性が低い

❌ **Hexagonal Architecture**: 過剰
- ポート/アダプターパターンは不要
- 外部システム連携が少ない
- 抽象化のコストが高い

---

## Architecture: 3-Layer Simplicity

### レイヤー構成

```
src-tauri/src/
├── core/           # Core Layer: ドメインロジック
│   ├── mod.rs
│   ├── recorder.rs    # 録画ロジック
│   ├── processor.rs   # 動画処理ロジック
│   └── session.rs     # セッション管理
│
├── commands/       # Bridge Layer: Tauriコマンド
│   ├── mod.rs
│   ├── recording.rs   # 録画コマンド
│   └── processing.rs  # 処理コマンド
│
├── models/         # Data Layer: データ構造
│   ├── mod.rs
│   ├── session.rs
│   └── event.rs
│
└── utils/          # Utility Layer: 共通処理
    ├── mod.rs
    └── file.rs
```

### レイヤーの責務

#### Core Layer (ドメインロジック)
**責務**: ビジネスロジックの実装

**特徴**:
- Tauri非依存（純粋なRust）
- テストしやすい
- 再利用可能

**例**:
```rust
// src/core/recorder.rs
pub struct Recorder {
    state: RecordingState,
}

impl Recorder {
    pub fn start(&mut self) -> Result<SessionId, RecordingError> {
        // 録画ロジック（Tauri非依存）
    }
    
    pub fn stop(&mut self) -> Result<(), RecordingError> {
        // 停止ロジック
    }
}
```

#### Bridge Layer (Tauriコマンド)
**責務**: UIとCoreの橋渡し

**特徴**:
- Tauri依存
- 薄く保つ（ロジックは最小限）
- エラーハンドリングとデータ変換のみ

**例**:
```rust
// src/commands/recording.rs
use tauri::State;

#[tauri::command]
pub async fn start_recording(
    state: State<'_, AppState>
) -> Result<String, String> {
    let mut recorder = state.recorder.lock().unwrap();
    recorder.start()
        .map(|id| id.to_string())
        .map_err(|e| e.to_string())
}
```

#### Data Layer (データ構造)
**責務**: データモデルの定義

**特徴**:
- シンプルなstruct/enum
- Serialize/Deserialize対応
- ビジネスロジックは含まない

**例**:
```rust
// src/models/session.rs
use serde::{Serialize, Deserialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Session {
    pub id: SessionId,
    pub video_path: PathBuf,
    pub events: Vec<ClickEvent>,
    pub created_at: Timestamp,
}
```

#### Utility Layer (共通処理)
**責務**: 汎用的なヘルパー関数

**特徴**:
- レイヤー非依存
- 純粋関数
- テストしやすい

**例**:
```rust
// src/utils/file.rs
pub fn ensure_directory(path: &Path) -> Result<(), std::io::Error> {
    if !path.exists() {
        fs::create_dir_all(path)?;
    }
    Ok(())
}
```

---

## Design Principles

### 1. YAGNI (You Aren't Gonna Need It)
**今必要なものだけ実装する**

```rust
// ✅ Good: 今必要な機能のみ
pub struct Session {
    pub id: SessionId,
    pub video_path: PathBuf,
    pub events: Vec<ClickEvent>,
}

// ❌ Bad: 将来使うかもしれない機能
pub struct Session {
    pub id: SessionId,
    pub video_path: PathBuf,
    pub events: Vec<ClickEvent>,
    pub metadata: HashMap<String, String>,  // 不要
    pub tags: Vec<String>,                   // 不要
    pub cache: Option<Cache>,                // 不要
}
```

### 2. KISS (Keep It Simple, Stupid)
**最もシンプルな解決策を選ぶ**

```rust
// ✅ Good: シンプルな実装
pub fn extract_frame(video_path: &Path, timestamp: u64) -> Result<Image> {
    let frame = ffmpeg::extract_frame(video_path, timestamp)?;
    Ok(frame)
}

// ❌ Bad: 不要な抽象化
pub trait FrameExtractor {
    fn extract(&self, video: &Video, time: Timestamp) -> Result<Frame>;
}

pub struct FFmpegExtractor {
    strategy: Box<dyn ExtractionStrategy>,
}
```

### 3. 関心の分離
**各レイヤーは明確な責務を持つ**

```rust
// ✅ Good: 責務が明確
// Core: ビジネスロジック
impl Recorder {
    pub fn start(&mut self) -> Result<SessionId> { ... }
}

// Commands: UIとの橋渡し
#[tauri::command]
pub fn start_recording(state: State<AppState>) -> Result<String, String> {
    state.recorder.lock().unwrap().start()
        .map(|id| id.to_string())
        .map_err(|e| e.to_string())
}

// ❌ Bad: 責務が混在
#[tauri::command]
pub fn start_recording(state: State<AppState>) -> Result<String, String> {
    // ビジネスロジックがCommandsに混在
    let session_id = generate_id();
    let video_path = create_video_path(&session_id);
    start_screen_recording(&video_path)?;
    // ...
}
```

### 4. 依存の方向
**依存は一方向に保つ**

```
Commands → Core → Models
   ↓         ↓
 Utils ← ← ← ←
```

**ルール**:
- Commands は Core に依存できる（OK）
- Core は Commands に依存できない（NG）
- Core は Models に依存できる（OK）
- Models は Core に依存できない（NG）

### 5. テスタビリティ
**Coreは純粋なRustで、テストしやすく保つ**

```rust
// ✅ Good: Tauri非依存でテストしやすい
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_recorder_start() {
        let mut recorder = Recorder::new();
        let result = recorder.start();
        assert!(result.is_ok());
    }
}

// ❌ Bad: Tauri依存でテストしにくい
#[tauri::command]
pub fn start_recording(state: State<AppState>) -> Result<String> {
    // Tauriのモックが必要
}
```

---

## Implementation Guidelines

### 関数から始める
**クラスより関数を優先**

```rust
// ✅ Good: シンプルな関数から始める
pub fn extract_frames(
    video_path: &Path,
    timestamps: &[u64]
) -> Result<Vec<Image>> {
    timestamps.iter()
        .map(|&ts| extract_frame(video_path, ts))
        .collect()
}

// 状態が必要になったらstructを導入
pub struct FrameExtractor {
    video_path: PathBuf,
    cache: HashMap<u64, Image>,
}

impl FrameExtractor {
    pub fn extract(&mut self, timestamp: u64) -> Result<Image> {
        if let Some(cached) = self.cache.get(&timestamp) {
            return Ok(cached.clone());
        }
        // ...
    }
}
```

### シンプルなデータ構造
**struct/enumで十分**

```rust
// ✅ Good: シンプルなstruct
#[derive(Debug, Clone)]
pub struct ClickEvent {
    pub timestamp: u64,
    pub x: i32,
    pub y: i32,
}

// ✅ Good: enumで状態を表現
pub enum RecordingState {
    Idle,
    Recording { start_time: u64 },
    Paused { elapsed: Duration },
}

// ❌ Bad: 過度な抽象化
pub trait Event {
    fn timestamp(&self) -> u64;
    fn event_type(&self) -> EventType;
}

pub struct ClickEvent {
    timestamp: u64,
    position: Position,
}

impl Event for ClickEvent { ... }
```

### インラインバリデーション
**使う場所でバリデーション**

```rust
// ✅ Good: シンプルなインラインバリデーション
pub fn create_session(name: &str) -> Result<Session, ValidationError> {
    if name.is_empty() {
        return Err(ValidationError::EmptyName);
    }
    if name.len() > 255 {
        return Err(ValidationError::NameTooLong);
    }
    
    Ok(Session {
        id: SessionId::new(),
        name: name.to_string(),
        created_at: now(),
    })
}

// 複雑なバリデーションや再利用が必要になったら分離
pub fn validate_session_name(name: &str) -> Result<(), ValidationError> {
    // 複雑なバリデーションロジック
}
```

---

## When to Add Complexity

### リファクタリングのタイミング

**複雑化が必要なサイン**:
- ファイルが大きくなりすぎた（> 500行）
- ロジックの場所が分かりにくい
- 重複コードが多い
- テストが書きにくい

**段階的な進化**:

```rust
// Step 1: シンプルな関数
pub fn process_video(path: &Path) -> Result<Vec<Frame>> {
    // 全ロジックを1箇所に
}

// Step 2: 関数を分割
pub fn load_video(path: &Path) -> Result<Video> { ... }
pub fn extract_frames(video: &Video) -> Result<Vec<Frame>> { ... }
pub fn process_video(path: &Path) -> Result<Vec<Frame>> {
    let video = load_video(path)?;
    extract_frames(&video)
}

// Step 3: 状態が必要になったらstructを導入
pub struct VideoProcessor {
    cache: HashMap<PathBuf, Video>,
}

impl VideoProcessor {
    pub fn process(&mut self, path: &Path) -> Result<Vec<Frame>> {
        let video = self.load_or_cache(path)?;
        self.extract_frames(&video)
    }
}

// Step 4: 境界が明確になったらレイヤー分離
// - Core: VideoProcessor
// - Commands: process_video_command
// - Models: Video, Frame
```

---

## Testing Strategy

### ビジネスロジックをテスト
**実装詳細ではなく、振る舞いをテスト**

```rust
// ✅ Good: 振る舞いをテスト
#[test]
fn test_recording_workflow() {
    let mut recorder = Recorder::new();
    
    // 録画開始
    let session_id = recorder.start().unwrap();
    assert!(recorder.is_recording());
    
    // 録画停止
    recorder.stop().unwrap();
    assert!(!recorder.is_recording());
}

// ❌ Bad: 実装詳細をテスト
#[test]
fn test_recorder_internal_state() {
    let recorder = Recorder::new();
    assert_eq!(recorder._state, RecordingState::Idle);  // 内部状態
}
```

### テストはシンプルに
**読みやすく、保守しやすく**

```rust
// ✅ Good: シンプルで明確
#[test]
fn test_extract_frame() {
    let video_path = Path::new("test.mp4");
    let frame = extract_frame(video_path, 1000).unwrap();
    assert!(frame.width > 0);
    assert!(frame.height > 0);
}

// ❌ Bad: 過度なセットアップ
#[test]
fn test_extract_frame() {
    let factory = VideoFactory::new();
    let video = factory.create_test_video();
    let extractor = FrameExtractor::new(video);
    let strategy = DefaultExtractionStrategy::new();
    extractor.set_strategy(strategy);
    // テストが複雑すぎる
}
```

---

## Common Patterns

### エラーハンドリング
**thiserror + anyhow**

```rust
use thiserror::Error;
use anyhow::{Context, Result};

// カスタムエラー定義
#[derive(Error, Debug)]
pub enum RecordingError {
    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),
    
    #[error("Already recording")]
    AlreadyRecording,
}

// コンテキスト付きエラー伝播
pub fn save_session(session: &Session) -> Result<()> {
    fs::write(&session.path, &session.data)
        .context(format!("Failed to save session: {:?}", session.path))?;
    Ok(())
}
```

### ログ
**tracing for structured logging**

```rust
use tracing::{info, warn, error};

pub fn process_session(session: &Session) -> Result<()> {
    info!(session_id = %session.id, "Processing session");
    
    match process_data(&session.data) {
        Ok(result) => {
            info!(duration_ms = result.duration, "Processing complete");
            Ok(())
        }
        Err(e) => {
            error!(error = %e, "Processing failed");
            Err(e)
        }
    }
}
```

---

## Benefits

### 開発速度
- 素早い開発
- 少ないコード量
- 迅速なイテレーション

### 明確性
- 理解しやすい
- 新しい開発者のオンボーディングが容易
- 認知的負荷が低い

### 柔軟性
- 変更しやすい
- 必要に応じてリファクタリング
- 早すぎる最適化を避ける

---

## Key Principles Summary

1. **Start Simple** - 必要になるまで複雑化しない
2. **YAGNI** - 今必要なものだけ実装
3. **KISS** - 最もシンプルな解決策を選ぶ
4. **3-Layer Separation** - Core, Commands, Utils
5. **One-Way Dependencies** - Commands → Core, Core ↛ Commands
6. **Test Behavior** - 実装詳細ではなく振る舞いをテスト
7. **Refactor When You Feel Pain** - 痛みを感じたらリファクタリング

---
**Last Updated**: 2025-11-08
