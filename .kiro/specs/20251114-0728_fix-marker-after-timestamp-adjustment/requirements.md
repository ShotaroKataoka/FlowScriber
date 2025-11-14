# Requirements: Fix Marker After Timestamp Adjustment

## Background & Context

### Problem
TimelineCanvasでフレームのタイミング調整（±0.1s）を行った後、PowerPointにエクスポートすると、調整したフレームのマーカー（図形）が表示されない。

### Root Cause
現在のマーカー検索ロジックは `adjusted_timestamp` を使用してクリックを検索している。タイミング調整により、元のクリック位置から離れると、許容範囲（100ms）外になりマッチしなくなる。

**例**:
```
Click: 5.0秒
Frame (元): 5.05秒 → 差50ms → Marker表示 ✅
Frame (調整後): 5.15秒 → 差150ms → 許容範囲外 → Marker非表示 ❌
```

### Current Data Structure

**clicks.json**:
```json
{
  "relative_time": 1.623,
  "x": 950.0,
  "y": 559.0
}
```

**edits.json**:
```json
{
  "frame_id": "frame-0",
  "original_timestamp": 1.623,    // 元のタイムスタンプ
  "adjusted_timestamp": 1.923,    // 調整後のタイムスタンプ
  "deleted": false
}
```

## Objectives

タイミング調整後もマーカーが正しく表示されるようにする。

## Scope

### In Scope
- `pptx_generator.rs` の `generate_slides` 関数修正
- マーカー検索時に `original_timestamp` を使用

### Out of Scope
- データ構造の変更（既に `original_timestamp` が存在）
- 許容範囲の変更
- UI側の修正

## Detailed Requirements

### Marker Search Logic

**現在**:
```rust
let search_timestamp = frame.adjusted_timestamp;
```

**変更後**:
```rust
let search_timestamp = frame.original_timestamp.unwrap_or(frame.adjusted_timestamp);
```

**理由**:
- `original_timestamp` が存在する場合（通常のフレーム）: 元の位置でクリックを検索
- `original_timestamp` が `None` の場合（手動追加フレーム）: `adjusted_timestamp` を使用

### Success Criteria

1. タイミング調整前のフレーム: マーカーが表示される ✅
2. タイミング調整後のフレーム: マーカーが表示される ✅
3. 手動追加フレーム: マーカーが表示されない（クリックがないため） ✅

---
**Created**: 2025-11-14
