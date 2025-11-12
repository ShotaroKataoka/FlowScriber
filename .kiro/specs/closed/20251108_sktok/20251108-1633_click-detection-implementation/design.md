# Design: クリック検知完全実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-5)

## Architecture

### Layer Structure

```
src-tauri/src/
├── core/
│   ├── recorder.rs        # 既存
│   └── click_detector.rs  # 新規作成
├── commands/
│   ├── recording.rs       # 既存
│   └── clicks.rs          # 新規作成（必要に応じて）
├── models/
│   ├── recording.rs       # 既存
│   └── click.rs           # 新規作成
└── lib.rs                 # 更新
```

### Dependency Flow

```
Commands (recording.rs)
    ↓
Core (click_detector.rs)
    ↓
Models (click.rs)
    ↓
rdev crate
```

## Component Design

### 1. Models Layer

**File**: `src/models/click.rs`

```rust
use serde::{Serialize, Deserialize};

/// クリックイベント
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClickEvent {
    pub timestamp: u64,  // ミリ秒
    pub x: f64,
    pub y: f64,
}
```

**設計判断**:
- シンプルなstruct
- Serialize/Deserialize: JSON保存用
- f64: rdevの座標型に合わせる

### 2. Core Layer

**File**: `src/core/click_detector.rs`

```rust
use crate::models::click::ClickEvent;
use anyhow::{Context, Result};
use std::sync::{Arc, Mutex};
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

pub struct ClickDetector {
    clicks: Arc<Mutex<Vec<ClickEvent>>>,
    output_dir: PathBuf,
    is_detecting: Arc<Mutex<bool>>,
}

impl ClickDetector {
    pub fn new(output_dir: PathBuf) -> Self {
        Self {
            clicks: Arc::new(Mutex::new(Vec::new())),
            output_dir,
            is_detecting: Arc::new(Mutex::new(false)),
        }
    }

    pub fn start(&mut self) -> Result<()> {
        // 既に検知中の場合はエラー
        let mut is_detecting = self.is_detecting.lock().unwrap();
        if *is_detecting {
            anyhow::bail!("Already detecting");
        }
        *is_detecting = true;

        // クリックリストをクリア
        self.clicks.lock().unwrap().clear();

        // rdevスレッドを起動
        let clicks = Arc::clone(&self.clicks);
        let is_detecting_clone = Arc::clone(&self.is_detecting);
        
        std::thread::spawn(move || {
            let mut last_position = (0.0, 0.0);
            
            let callback = move |event: rdev::Event| {
                // 検知中でない場合は何もしない
                if !*is_detecting_clone.lock().unwrap() {
                    return;
                }
                
                match event.event_type {
                    rdev::EventType::MouseMove { x, y } => {
                        last_position = (x, y);
                    }
                    rdev::EventType::ButtonPress(_) => {
                        let timestamp = SystemTime::now()
                            .duration_since(UNIX_EPOCH)
                            .unwrap()
                            .as_millis() as u64;
                        
                        let click = ClickEvent {
                            timestamp,
                            x: last_position.0,
                            y: last_position.1,
                        };
                        
                        clicks.lock().unwrap().push(click);
                    }
                    _ => {}
                }
            };
            
            // listen()はブロッキング（停止不可）
            if let Err(error) = rdev::listen(callback) {
                eprintln!("Error: {:?}", error);
            }
        });

        Ok(())
    }

    pub fn stop(&mut self) -> Result<PathBuf> {
        // 検知中でない場合はエラー
        let mut is_detecting = self.is_detecting.lock().unwrap();
        if !*is_detecting {
            anyhow::bail!("Not detecting");
        }
        *is_detecting = false;

        // クリックデータを取得
        let clicks = self.clicks.lock().unwrap().clone();

        // JSONファイルに保存
        let filename = self.generate_filename();
        let file_path = self.output_dir.join(&filename);
        
        let json = serde_json::to_string_pretty(&clicks)
            .context("Failed to serialize clicks")?;
        
        std::fs::write(&file_path, json)
            .context("Failed to write clicks file")?;

        Ok(file_path)
    }

    pub fn get_click_count(&self) -> usize {
        self.clicks.lock().unwrap().len()
    }

    fn generate_filename(&self) -> String {
        let now = chrono::Local::now();
        format!("clicks_{}.json", now.format("%Y%m%d_%H%M%S"))
    }
}
```

**設計判断**:
- Arc<Mutex<>>: スレッド間でデータ共有
- is_detecting: フラグで検知状態を管理（スレッドは停止しない）
- スレッド放置: rdev::listen()は停止不可なので、スレッドを放置
- アプリ終了時に自動的にスレッドも終了

### 3. Commands Layer

**既存のrecording.rsに統合**

クリック検知は録画と一緒に使用するため、別のコマンドファイルは不要。

## Implementation Details

### 1. rdev crateの追加

**Cargo.toml**:
```toml
[dependencies]
rdev = "0.5"
serde_json = "1.0"
```

### 2. スレッド管理の方針

**問題**: rdevの`listen()`は停止不可

**解決策**: スレッドを放置
- `is_detecting`フラグで検知のON/OFFを制御
- スレッド自体は停止しない
- アプリ終了時にOSが自動的にスレッドをクリーンアップ

**メリット**:
- 実装がシンプル
- クラッシュしない
- 実用上の問題なし

**デメリット**:
- スレッドが残る（ただしアプリ終了で消える）
- 完璧ではない（YAGNI原則で許容）

### 3. JSON保存

**ディレクトリ構造**:
```
poc-tauri/
└── recordings/
    ├── recording_20251108_160000.mp4
    └── clicks_20251108_160000.json
```

**JSONフォーマット**:
```json
[
  {
    "timestamp": 1699459200000,
    "x": 123.45,
    "y": 678.90
  }
]
```

## Error Handling

### エラー種類

```rust
use thiserror::Error;

#[derive(Error, Debug)]
pub enum ClickDetectionError {
    #[error("Already detecting")]
    AlreadyDetecting,
    
    #[error("Not detecting")]
    NotDetecting,
    
    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),
}
```

## Testing Strategy

### Manual Tests

1. クリック検知開始
2. 画面上で数回クリック
3. クリック検知停止
4. `recordings/`にJSONファイルが存在することを確認
5. JSONファイルの内容を確認

## Performance Considerations

### 最適化ポイント

- **クリック検知**: rdevのネイティブ実装（高速）
- **メモリ使用量**: クリック数に比例（通常は問題なし）
- **CPU使用率**: rdevのイベントループ（低負荷）

## Migration Path

### 既存コードへの影響

**影響**: 最小限
- 新規モジュール追加のみ
- 既存のrecorder.rsには影響なし

### 次のステップ（小SPEC-6）への準備

- ClickDetectorとScreenRecorderを統合
- 同時に開始/停止できるようにする

## Risks & Mitigation

### リスク1: スレッドが停止しない

**対策**: 
- is_detectingフラグで検知を無効化
- アプリ終了時にOSが自動的にクリーンアップ
- 実用上の問題なし

### リスク2: クリック検知の精度

**対策**:
- PoC時に動作確認済み
- rdevは実績のあるライブラリ

### リスク3: アクセシビリティ権限

**対策**:
- macOSでは初回起動時に権限要求
- ユーザーに権限付与を促す

---
**Created**: 2025-11-08
