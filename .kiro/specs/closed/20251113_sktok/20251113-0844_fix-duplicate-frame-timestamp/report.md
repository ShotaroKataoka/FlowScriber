# Report: Fix Duplicate Frame Timestamp

## Summary
フレーム調整で発生する重複タイムスタンプの問題を修正しました。キーボードナビゲーションが重複フレームで無限ループする問題と、重複フレームの確定を防止する機能を実装しました。

## Problems Solved

### 1. Keyboard Navigation Infinite Loop
**Problem**: 同じタイムスタンプのフレームが2つあると、↓キーで次のフレームに移動できなくなる

**Root Cause**: キーボードナビゲーションが「タイムスタンプベース」で動作していたため、同じタイムスタンプのフレームで無限ループ

**Solution**: 
- `currentFrameId` stateを追加して現在選択中のフレームを追跡
- ↓↑キーを「配列インデックスベース」に変更
- Auto-scroll useEffectが`currentFrameId`を上書きしないように修正

### 2. Duplicate Timestamp Prevention
**Problem**: フレーム調整で重複タイムスタンプが作成できてしまう

**Solution**:
- 確定ボタン（Check）押下時に重複チェック
- 重複がある場合はエラートースト表示
- 調整中（±0.1sボタン）は自由に動かせる（UX重視）

## Implementation Details

### Keyboard Navigation
```typescript
// currentFrameId state追加
const [currentFrameId, setCurrentFrameId] = useState<string | null>(null);

// ArrowDown: 配列インデックスで次のフレームを選択
const currentIndex = sortedFrames.findIndex(f => f.id === currentFrameId);
if (currentIndex < sortedFrames.length - 1) {
  const nextFrame = sortedFrames[currentIndex + 1];
  setCurrentFrameId(nextFrame.id);
  setCurrentTime(nextFrame.timestamp);
}
```

### Duplicate Prevention
```typescript
// applyAdjustment: 確定時に重複チェック
const isDuplicate = selectedFrames.some(f => 
  f.id !== frameId && 
  f.originalTimestamp === undefined && // 確定済みフレームのみチェック
  Math.abs(f.timestamp - frame.timestamp) < 0.01
);

if (isDuplicate) {
  setToast({ 
    message: 'Cannot confirm: Another frame exists at this timestamp', 
    type: 'error' 
  });
  return;
}
```

## Key Learnings

### State Management
- `setCurrentTime`がuseEffectをトリガーし、`currentFrameId`を上書きする問題
- 解決: Auto-scroll useEffectで`currentFrameId`を条件付きで更新

### UX Design
- 調整中は自由に動かせるべき（リアルタイムバリデーションは不要）
- 確定時にバリデーションすることで、柔軟性と安全性を両立

### Array vs Timestamp
- タイムスタンプベースのナビゲーションは重複で破綻
- 配列インデックスベースの方が確実で直感的

## Results
- ✅ 重複フレームでもキーボードナビゲーション可能
- ✅ 確定時に重複を防止
- ✅ 調整中は自由に動かせる
- ✅ Orange borderが正しく表示される

---
**Completed**: 2025-11-13
**User**: sktok
