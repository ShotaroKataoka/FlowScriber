# Tasks: 角丸矩形マーカーの追加

## Implementation Checklist

### Phase 1: Rust側の実装

- [x] **Task 1.1**: `MarkerShape` enum に `RoundedRectangle` variant を追加
  - File: `src-tauri/src/models/marker.rs`
  - 追加位置: `Circle`, `Rectangle` の後
  - 確認: `serde(rename_all = "lowercase")` により `"roundedrectangle"` になる

- [x] **Task 1.2**: `to_pptx_shape()` メソッドに `RoundedRectangle` のマッチアームを追加
  - File: `src-tauri/src/models/marker.rs`
  - 返り値: `"roundRect"`
  - 確認: PowerPointのプリセット図形名として正しい

- [x] **Task 1.3**: Rustコンパイル確認
  - Command: `cd src-tauri && cargo check`
  - 確認: エラーなくコンパイルが通る

---

### Phase 2: TypeScript側の型定義

- [x] **Task 2.1**: `MarkerShape` type に `'roundedrectangle'` を追加
  - File: `src/features/timeline/types/marker.ts`
  - 追加位置: `'circle' | 'rectangle'` の後
  - 確認: lowercase で Rust側と一致

- [ ] **Task 2.2**: TypeScriptコンパイル確認
  - Command: `npm run check` または `tsc --noEmit`
  - 確認: 型エラーがない

---

### Phase 3: UI実装

- [x] **Task 3.1**: 図形選択ボタンに角丸矩形を追加
  - File: `src/features/timeline/components/TimelineCanvas.tsx`
  - 位置: 行1417-1462（Shape選択セクション）
  - 実装内容:
    - 3つ目のボタンを追加
    - `onClick`: `setMarkerShape('roundedrectangle')`
    - プレビュー: `rounded-lg` クラスの角丸矩形
    - 選択状態: `markerShape === 'roundedrectangle'` で判定

- [x] **Task 3.2**: ツールバープレビューの条件分岐を更新
  - File: `src/features/timeline/components/TimelineCanvas.tsx`
  - 位置: 行1308-1318（Visual Preview）
  - 実装内容:
    - `borderRadius`: 3パターンに分岐（50% / 30% / 20%）
    - 表示名: 3パターンに分岐（Circle / Rounded / Rectangle）

- [ ] **Task 3.3**: UI動作確認
  - 確認項目:
    - 3つのボタンが均等に表示される
    - 各ボタンのプレビュー図形が正しい
    - 選択状態が視覚的に明確
    - ツールバーのプレビューが正しく更新される

---

### Phase 4: 統合テスト

- [ ] **Task 4.1**: 開発環境での動作確認
  - Command: `npm run tauri dev`
  - 確認項目:
    - アプリが正常に起動する
    - マーカー設定で角丸矩形を選択できる
    - 選択状態が保存される

- [ ] **Task 4.2**: edits.json の保存確認
  - 手順:
    1. 角丸矩形を選択
    2. `~/Movies/FlowScriber/{session_id}/flowscriber/edits.json` を確認
  - 期待値: `"shape": "roundedrectangle"`

- [ ] **Task 4.3**: PowerPointエクスポート確認
  - 手順:
    1. 角丸矩形マーカーを設定
    2. PowerPointをエクスポート
    3. PowerPointファイルを開く
  - 期待値: 角丸矩形が正しく表示される

- [ ] **Task 4.4**: 後方互換性確認
  - 確認項目:
    - 既存の円マーカーが正常動作
    - 既存の矩形マーカーが正常動作
    - 古いedits.json（角丸矩形なし）も読み込める

---

### Phase 5: コミット

- [ ] **Task 5.1**: 変更ファイルを確認
  - Command: `git status`
  - 期待ファイル:
    - `src-tauri/src/models/marker.rs`
    - `src/features/timeline/types/marker.ts`
    - `src/features/timeline/components/TimelineCanvas.tsx`

- [ ] **Task 5.2**: コミット
  - Command: `git add [変更ファイル]`
  - Commit message: `✨ feat(add-rounded-rectangle-marker): add rounded rectangle marker shape`
  - Body:
    ```
    SPEC: 20251113-2059_add-rounded-rectangle-marker
    
    - Add RoundedRectangle variant to MarkerShape enum
    - Add 'roundedrectangle' to TypeScript MarkerShape type
    - Add rounded rectangle button to shape selection UI
    - Update toolbar preview to support 3 shapes
    
    PowerPoint export now supports rounded rectangle markers
    using the 'roundRect' preset shape.
    ```

---

## Notes
- 実装は最小限に留める（YAGNI原則）
- 角丸半径の調整機能は今回は実装しない
- 既存のマーカー機能に影響を与えないよう注意

---
**Created**: 2025-11-13
