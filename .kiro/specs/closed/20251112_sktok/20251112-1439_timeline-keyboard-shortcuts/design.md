# Design: TimelineCanvas Keyboard Shortcuts Implementation

## Architecture

### 影響範囲
- `src/components/pages/TimelineCanvas.tsx`: キーボードイベントハンドラ
- `src/components/CommandPalette/commands.ts`: コマンド定義

## Implementation Design

### 1. `C`キー実装

**場所**: `TimelineCanvas.tsx` の `handleKeyDown`

```typescript
case 'c':
case 'C':
  e.preventDefault();
  // Call existing capture frame callback
  if (commandCallbacks.onCaptureFrame) {
    commandCallbacks.onCaptureFrame();
  }
  break;
```

**既存コールバック利用**:
- `commandCallbacks.onCaptureFrame` は既に存在
- App.tsxで`handleCaptureFrame`に接続済み

### 2. `Delete`キー実装

**場所**: `TimelineCanvas.tsx` の `handleKeyDown`

**ロジック**:
1. 現在時刻に最も近いフレームを検索
2. そのフレームのIDを取得
3. 既存の削除コールバックを呼び出す

```typescript
case 'Delete':
case 'Backspace': // macOSでは Backspace も対応
  e.preventDefault();
  if (selectedFrames.length > 0) {
    // Find closest frame to current time
    let closestFrame = selectedFrames[0];
    let minDiff = Math.abs(closestFrame.timestamp - currentTime);
    
    for (const frame of selectedFrames) {
      const diff = Math.abs(frame.timestamp - currentTime);
      if (diff < minDiff) {
        minDiff = diff;
        closestFrame = frame;
      }
    }
    
    // Delete closest frame
    if (commandCallbacks.onDeleteFrame) {
      commandCallbacks.onDeleteFrame(closestFrame.id);
    }
  }
  break;
```

**既存コールバック利用**:
- `commandCallbacks.onDeleteFrame` は既に存在
- App.tsxで`handleDeleteFrame`に接続済み

### 3. コマンドパレット更新

**場所**: `src/components/CommandPalette/commands.ts`

**追加コマンド**:
```typescript
{
  id: 'rewind',
  label: 'Rewind 0.1s',
  icon: ArrowLeft,
  shortcut: '←',
  context: 'timeline',
  action: onRewind,
},
{
  id: 'forward',
  label: 'Forward 0.1s',
  icon: ArrowRight,
  shortcut: '→',
  context: 'timeline',
  action: onForward,
},
```

**必要な変更**:
- `ArrowLeft`, `ArrowRight` アイコンをインポート
- `onRewind`, `onForward` コールバックを追加（空実装でOK、実装は既にTimelineCanvasにある）

## Error Handling

### 入力フィールドフォーカス時
既存の実装と同様に無視:
```typescript
if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
  return;
}
```

### フレームが存在しない場合
- `selectedFrames.length === 0` の場合は何もしない
- コールバックが存在しない場合は何もしない

## Testing Strategy

### 手動テスト
1. TimelineCanvas画面で`C`キーを押してフレームが追加されることを確認
2. `Delete`キーを押してオレンジ枠のフレームが削除されることを確認
3. `←`/`→`キーで時刻が変わることを確認（既存機能）
4. コマンドパレット（⌘K）を開いて全てのショートカットが表示されることを確認
5. 入力フィールドフォーカス時にショートカットが無視されることを確認

---
**Created**: 2025-11-12
