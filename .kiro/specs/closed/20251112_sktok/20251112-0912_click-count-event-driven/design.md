# Design: クリックカウントのEvent-driven実装

## Overview

pollingベースのクリックカウント取得をTauriイベントベースに変更し、リアルタイム性とクリーンアップの確実性を向上させる。

## Architecture

### Current (Polling)
```
Frontend (RecordingScreen)
  ↓ Poll every 500ms
  ↓ getStatus()
Backend (SessionManager)
  ↓ get_click_count()
ClickDetector
```

**問題**:
- 500ms遅延
- クリーンアップ不完全（複数のpollerが残る）
- 非効率

### New (Event-driven)
```
ClickDetector
  ↓ Click detected
  ↓ emit("click-detected", { click_count })
SessionManager
  ↓ Forward event
Backend Commands
  ↓ Tauri Event
Frontend (RecordingScreen)
  ↓ Event listener
  ↓ Update state
```

**利点**:
- リアルタイム（遅延なし）
- クリーンアップ確実（unlisten）
- 効率的

## Implementation Details

### 1. Tauri Event Emission (Backend)

**Location**: `click_detector.rs`

**変更点**:
- `ClickDetector`に`AppHandle`を保持
- クリック検知時に`emit()`でイベント発火

**イベント仕様**:
- Event name: `"click-detected"`
- Payload: `{ "click_count": number }`

**実装**:
```rust
use tauri::{AppHandle, Manager};

pub struct ClickDetector {
    clicks: Arc<Mutex<Vec<ClickEvent>>>,
    is_detecting: Arc<Mutex<bool>>,
    recording_start_time: Arc<Mutex<Option<f64>>>,
    app_handle: Option<AppHandle>, // 追加
}

impl ClickDetector {
    pub fn new() -> Self {
        Self {
            clicks: Arc::new(Mutex::new(Vec::new())),
            is_detecting: Arc::new(Mutex::new(false)),
            recording_start_time: Arc::new(Mutex::new(None)),
            app_handle: None,
        }
    }

    pub fn set_app_handle(&mut self, handle: AppHandle) {
        self.app_handle = Some(handle);
    }

    // start_with_time内のcallbackで:
    let click_count = clicks_inner.lock().unwrap().len();
    if let Some(handle) = &app_handle_inner {
        let _ = handle.emit("click-detected", serde_json::json!({
            "click_count": click_count
        }));
    }
}
```

### 2. SessionManager Integration

**Location**: `session_manager.rs`

**変更点**:
- `SessionManager::new()`で`AppHandle`を受け取る
- `ClickDetector`に`AppHandle`を設定

**実装**:
```rust
impl SessionManager {
    pub fn new(base_dir: PathBuf, app_handle: AppHandle) -> Self {
        let mut click_detector = ClickDetector::new();
        click_detector.set_app_handle(app_handle);
        
        Self {
            recorder: ScreenRecorder::new(base_dir.clone()),
            click_detector,
            current_session: None,
            base_dir,
            recording_start_time: None,
        }
    }
}
```

### 3. Frontend Event Listener

**Location**: `RecordingScreen.tsx`

**変更点**:
- pollingを削除
- Tauriイベントリスナーを追加

**実装**:
```tsx
import { listen } from '@tauri-apps/api/event';

useEffect(() => {
  let unlisten: (() => void) | undefined;

  const setupListener = async () => {
    unlisten = await listen<{ click_count: number }>(
      'click-detected',
      (event) => {
        setClickCount(event.payload.click_count);
      }
    );
  };

  setupListener();

  return () => {
    if (unlisten) {
      unlisten();
    }
  };
}, []);
```

### 4. Cleanup

**削除するコード**:
```tsx
// RecordingScreen.tsx
useEffect(() => {
  const statusPoller = setInterval(async () => {
    const status = await getStatus();
    if (status) {
      setClickCount(status.click_count);
    }
  }, 500);

  return () => {
    clearInterval(statusPoller);
  };
}, [getStatus]);
```

## Data Flow

### Click Detection Flow
```
1. User clicks mouse
2. mouce library detects click
3. ClickDetector callback triggered
4. Click added to Vec<ClickEvent>
5. app_handle.emit("click-detected", { click_count })
6. Tauri forwards event to frontend
7. Frontend listener receives event
8. setClickCount(event.payload.click_count)
9. UI updates
```

### Cleanup Flow
```
1. Component unmounts
2. useEffect cleanup runs
3. unlisten() called
4. Event listener removed
5. No memory leak
```

## Testing Strategy

### Manual Testing
1. 初回撮影: クリックカウントが正常に増える
2. 停止 → 2回目撮影: クリックカウントが正常（1クリック = 1増加）
3. 停止 → 3回目撮影: クリックカウントが正常

### Verification Points
- [ ] クリックがリアルタイムに反映される
- [ ] 2回目以降の撮影でクリックが重複しない
- [ ] コンソールにエラーが出ない
- [ ] メモリリークがない

## Migration Plan

1. Rustバックエンド変更
   - `ClickDetector`に`AppHandle`追加
   - イベント発火実装
   - `SessionManager`の初期化変更

2. フロントエンド変更
   - イベントリスナー追加
   - polling削除

3. テスト
   - 動作確認
   - バグ修正

## Risks & Mitigations

**Risk**: `AppHandle`の取得方法が不明
**Mitigation**: Tauriドキュメント参照、既存コードから学ぶ

**Risk**: イベント名の衝突
**Mitigation**: 明確な命名（`click-detected`）

**Risk**: イベントの順序保証
**Mitigation**: Tauriは順序を保証するため問題なし

---
**Created**: 2025-11-12
