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
