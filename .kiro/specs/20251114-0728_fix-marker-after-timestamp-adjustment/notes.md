# Notes: Fix Marker After Timestamp Adjustment

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-14 07:28] SPEC Created

SPEC作成完了。

**問題**:
タイミング調整後のフレームでマーカーが表示されない

**原因分析**:
1. 現在のロジックは `adjusted_timestamp` でクリックを検索
2. タイミング調整により、元のクリック位置から離れる
3. 許容範囲（100ms）外になり、マッチしない

**データ構造確認**:
- `clicks.json`: `relative_time` のみ（IDなし）
- `edits.json`: `original_timestamp` と `adjusted_timestamp` の両方を持つ

**解決策**:
`original_timestamp` を優先的に使用することで、調整後も元のクリック位置で検索できる

**実装**:
1行の変更で解決可能：
```rust
let search_timestamp = frame.original_timestamp.unwrap_or(frame.adjusted_timestamp);
```

### [2025-11-14 07:29] Implementation Completed

修正完了。

**変更内容**:
```rust
// Before
if let Some(click) = Self::find_closest_click(clicks, frame.adjusted_timestamp) {

// After
let search_timestamp = frame.original_timestamp.unwrap_or(frame.adjusted_timestamp);
if let Some(click) = Self::find_closest_click(clicks, search_timestamp) {
```

**ロジック**:
- `original_timestamp` が存在する場合: 元の位置でクリックを検索
- `original_timestamp` が `None` の場合: `adjusted_timestamp` を使用（手動追加フレーム）

**影響範囲**:
- 1ファイル、2行の変更
- データ構造変更なし
- 後方互換性あり

### [2025-11-14 07:33] Additional Fix: Thumbnail Path

テスト中に別の問題を発見。

**問題**:
タイミング調整後、サムネイルファイルが見つからない

**原因**:
- サムネイルファイル名: `thumb_frame_2.076.png` (元のタイムスタンプ)
- エクスポート時の検索: `thumb_frame_2.176.png` (調整後のタイムスタンプ)

**修正**:
`export.rs` でもサムネイルパス生成時に `original_timestamp` を使用

```rust
// Before
f.adjusted_timestamp

// After
f.original_timestamp.unwrap_or(f.adjusted_timestamp)
```

**影響範囲**:
- `export.rs`: サムネイルパス生成ロジック
- `pptx_generator.rs`: マーカー検索ロジック（既に修正済み）

両方で `original_timestamp` を使用することで一貫性が保たれる。

---
**Created**: 2025-11-14

### [2025-11-14 07:43] Root Cause Fix: Initialize originalTimestamp

根本原因を発見し修正。

**問題**:
初期ロード時に `originalTimestamp` が設定されていなかった

**原因**:
`useFrames.ts` でフレームをロードする際、`originalTimestamp` を設定していなかった

**結果**:
- 調整していないフレーム: `original_timestamp: null`
- サムネイル検索: 失敗
- マーカー検索: 失敗

**修正**:
```typescript
// useFrames.ts
return {
  id: `frame-${index}`,
  timestamp: frame.timestamp,
  originalTimestamp: frame.timestamp,  // ← 追加
  thumbnail: getMediaUrl(sessionId, 'thumbnail', filename),
};
```

**仕様**:
- クリックから作成: `originalTimestamp = クリック時刻`
- Add Frameで追加: `originalTimestamp = 追加時の動画時刻`

どちらも `originalTimestamp` を持つが、Add Frameの場合はクリックとマッチしない（意図通り）。

**影響範囲**:
- `useFrames.ts`: 初期ロード時に `originalTimestamp` 設定
- `export.rs`: サムネイルパスで `original_timestamp` 使用（既に修正済み）
- `pptx_generator.rs`: マーカー検索で `original_timestamp` 使用（既に修正済み）

---
**Created**: 2025-11-14

### [2025-11-14 07:50] UI Fix: Add isAdjusting Flag

調整UIが常に表示される問題を修正。

**問題**:
全てのフレームに `originalTimestamp` を設定したため、調整UIが常に表示されるようになった

**原因**:
UI表示条件が `originalTimestamp !== undefined` だったため

**解決策**:
`isAdjusting` フラグを追加

**動作**:
- 調整開始: `isAdjusting = true`
- 確定/キャンセル: `isAdjusting = undefined`
- 初期ロード: `isAdjusting = undefined`（常に）

**UI表示条件**:
```typescript
frame.isAdjusting
  ? 'opacity-100 pointer-events-auto'
  : 'opacity-0 group-hover:opacity-100 ...'
```

**影響範囲**:
- `useFrames.ts`: Frame型に `isAdjusting` 追加
- `TimelineCanvas.tsx`: 調整開始/確定/キャンセル時にフラグ設定/クリア
- `TimelineCanvas.tsx`: UI表示条件を `isAdjusting` に変更

---
**Created**: 2025-11-14

### [2025-11-14 08:33] Root Cause Fix: Remove selectedFrames from useEffect

Apply後に `original_timestamp` が `null` になる問題を修正。

**問題**:
Apply時に正しく保存されるが、100ms後に再度保存が走り `null` で上書きされる

**原因**:
```typescript
useEffect(() => {
  saveMarkerSettings();
}, [markersEnabled, ..., selectedFrames]);  // ← selectedFrames が依存配列に
```

Apply時に `setSelectedFrames(updatedFrames)` を呼ぶと、`useEffect` が発火し、`saveMarkerSettings()` が実行される。

`saveMarkerSettings()` は `selectedFrames` を使って保存するため、`originalTimestamp: undefined` の状態が保存される。

**修正**:
依存配列から `selectedFrames` を削除

```typescript
useEffect(() => {
  saveMarkerSettings();
}, [markersEnabled, ..., markerSettingsLoaded]);  // selectedFrames 削除
```

**理由**:
マーカー設定の変更時のみ保存すれば良いので、`selectedFrames` は不要

**影響範囲**:
- `TimelineCanvas.tsx`: useEffect依存配列から `selectedFrames` 削除

---
**Created**: 2025-11-14

### [2025-11-14 08:47] Current Status: Marker Position Mismatch Investigation

**完了した修正**:
1. ✅ マーカー検索ロジック: `original_timestamp` を使用
2. ✅ 初期ロード時に `originalTimestamp` を設定
3. ✅ `isAdjusting` フラグで調整UI表示を制御
4. ✅ `saveMarkerSettings` の自動保存で `original_timestamp` が上書きされる問題を修正

**現在の問題**:
- マーカー位置がクリック位置とずれている
- ユーザーの観察: 「1つ前のクリック位置を使っているように見える」
- 可能性: 録画のラグ？クリックタイミングとスクリーンショットのタイミングのずれ？

**次のステップ**:
1. サムネイルを目視確認（0.855秒と0.955秒を比較）
2. クリック検出タイミングと録画タイミングの関係を調査
3. 録画開始時刻（`recording_start_time`）の設定タイミングを確認

**デバッグログ追加済み**:
- Apply時の `originalTimestamp` 保持確認
- edits.json保存時の値確認
- Rustコマンドで受け取った値確認
- クリックマッチング時の検索タイムスタンプ確認

---
**Created**: 2025-11-14
