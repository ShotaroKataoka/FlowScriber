# Design: 録画ファイル待機処理の追加

**Related SPECs**: 20251108-1404_migration-master-plan

## Architecture

### 修正箇所

```
poc-tauri/src-tauri/src/core/recorder.rs
└── ScreenRecorder::stop()
    ├── ffmpegプロセス停止
    ├── ファイル作成待機 ← 追加
    └── RecordingResult返却
```

## Implementation Details

### 1. ファイル作成待機処理

**Location**: `poc-tauri/src-tauri/src/core/recorder.rs`

**実装**:

```rust
// ファイルが作成されるまで待つ（最大3秒）
use std::time::Duration;
use std::thread;

for _ in 0..30 {
    if file_path.exists() && file_path.metadata()?.len() > 0 {
        break;
    }
    thread::sleep(Duration::from_millis(100));
}

if !file_path.exists() {
    anyhow::bail!("Recording file was not created: {:?}", file_path);
}
```

**ポイント**:
- 100msごとに30回チェック（合計3秒）
- ファイル存在 + サイズ > 0 を確認
- タイムアウト時はエラー

### 2. デバッグログ

**追加ログ**:
- `"Stopping ffmpeg process..."`
- `"Sending 'q' to ffmpeg stdin"`
- `"Warning: stdin not available"`
- `"ffmpeg exited with status: {:?}"`
- `"ffmpeg did not terminate, killing..."`

### 3. 終了確認の改善

**変更前**:
```rust
for _ in 0..50 {
    match child.try_wait() {
        Ok(Some(_)) => break,
        // ...
    }
}
let _ = child.kill();  // 常に実行
```

**変更後**:
```rust
let mut terminated = false;
for i in 0..50 {
    match child.try_wait() {
        Ok(Some(status)) => {
            terminated = true;
            break;
        }
        // ...
    }
}

if !terminated {
    let _ = child.kill();
    let _ = child.wait();
}
```

## Future Work

### 処理待ちUI（未実装）

**Location**: `poc-tauri/src/components/pages/RecordingScreen.tsx`

**設計案**:

```tsx
const [isStopping, setIsStopping] = useState(false);

const handleStop = async () => {
  try {
    setIsStopping(true);  // ローディング開始
    const id = await stopSession();
    onStop(id);
  } catch (err) {
    console.error('Failed to stop recording:', err);
  } finally {
    setIsStopping(false);
  }
};

// UI
{isStopping ? (
  <div className="text-center">
    <Spinner />
    <p>録画を保存しています...</p>
  </div>
) : (
  <Button onClick={handleStop}>停止</Button>
)}
```

---
**Created**: 2025-11-10
