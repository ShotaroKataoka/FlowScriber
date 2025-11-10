# Design: 処理待ちUI実装

**Related SPECs**: 20251110-1252_hotfix-recording-file-wait, 20251108-1404_migration-master-plan

## Architecture

### 修正箇所

```
poc-tauri/src/
├── components/pages/RecordingScreen.tsx
│   └── 停止ボタン押下後のローディング状態追加
└── components/pages/TimelineCanvas.tsx
    └── Frame Listエリアにローディング表示追加
```

## Implementation Details

### 1. RecordingScreen - 録画停止時のローディング

**Location**: `poc-tauri/src/components/pages/RecordingScreen.tsx`

**State追加**:
```tsx
const [isStopping, setIsStopping] = useState(false);
```

**handleStop修正**:
```tsx
const handleStop = async () => {
  try {
    setIsStopping(true);
    const id = await stopSession();
    onStop(id);
  } catch (err) {
    console.error('Failed to stop recording:', err);
    setIsStopping(false); // エラー時は元に戻す
  }
};
```

**UI修正**:
```tsx
{isStopping ? (
  <div className="text-center">
    <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
    <p className="text-text-secondary">録画を保存しています...</p>
  </div>
) : (
  <Button onClick={handleStop} className="w-full">
    <Square className="w-5 h-5 inline mr-2" />
    停止
  </Button>
)}
```

### 2. TimelineCanvas - フレーム読み込み時のローディング

**Location**: `poc-tauri/src/components/pages/TimelineCanvas.tsx`

**useFramesから取得**:
```tsx
const { frames, videoPath, isLoading, error, loadFrames } = useFrames(sessionId);
```

**Frame Listエリア修正**:
```tsx
{/* Frame List */}
<div className="w-80 border-l border-white/10 flex flex-col">
  <div className="p-4 border-b border-white/10">
    <h3 className="text-sm font-medium text-text-secondary">
      選択済み ({frames.length})
    </h3>
  </div>
  
  <div className="flex-1 overflow-y-auto p-4 space-y-3">
    {isLoading ? (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-4" />
        <p className="text-text-secondary text-sm">フレームを読み込んでいます...</p>
      </div>
    ) : frames.length === 0 ? (
      <div className="text-center text-text-tertiary text-sm">
        フレームがありません
      </div>
    ) : (
      frames.map((frame, index) => (
        <FrameCard key={frame.id} frame={frame} ... />
      ))
    )}
  </div>
</div>
```

## Design Patterns

### Spinner Component（共通化の検討）

現時点では各コンポーネントにインライン実装。将来的に共通化する場合:

```tsx
// components/common/Spinner.tsx
interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}

export default function Spinner({ size = 'md', message }: SpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center">
      <div className={`${sizeClasses[size]} border-4 border-primary/30 border-t-primary rounded-full animate-spin`} />
      {message && <p className="text-text-secondary text-sm mt-4">{message}</p>}
    </div>
  );
}
```

**判断**: 現時点では2箇所のみなので、共通化は不要。3箇所以上になったら検討。

## Error Handling

### RecordingScreen

エラー時は`isStopping`を`false`に戻し、ユーザーが再試行できるようにする。

### TimelineCanvas

`useFrames`の`error`を表示:
```tsx
{error && (
  <div className="text-center text-status-error text-sm">
    エラー: {error}
  </div>
)}
```

---
**Created**: 2025-11-10
