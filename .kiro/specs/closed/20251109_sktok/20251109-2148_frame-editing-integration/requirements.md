# Requirements: フレーム編集統合

**Related SPECs**: 
- 20251108-1404_migration-master-plan (Phase 3 - 小SPEC-14)
- 20251109-1812_timeline-features-integration (前提)

## Background & Context

### Current Status
**完了**:
- ✅ Frame表示（小SPEC-12）
- ✅ 動画プレビュー（小SPEC-13）
- ✅ Keyboard Navigation（小SPEC-13）

**未実装**:
- ❌ Timestamp Adjustment（タイムスタンプ調整）
- ❌ Frame Deletion（フレーム削除）
- ❌ Manual Frame Addition（手動フレーム追加）
- ❌ Edit Records（編集記録の永続化）

### User Problems
- フレームのタイミングを微調整できない
- 不要なフレームを削除できない
- 追加でフレームを挿入できない
- 編集内容が保存されない（セッション再読み込みで失われる）

## Objectives

フレーム編集機能を実装し、編集内容を永続化する。

## Scope

### In Scope
1. edits.json管理（保存/読み込み）
2. Timestamp Adjustment（±0.1秒ボタン）
3. Frame Deletion（Xボタン）
4. Manual Frame Addition（現在の時刻にフレーム追加）
5. Export統合（edits.jsonを適用）

### Out of Scope
- Frame選択/選択解除トグル（削除で代替）
- Undo/Redo機能（将来的に実装）
- Batch編集（複数フレーム一括操作）

## Detailed Requirements

### R1: edits.json管理

**背景**: 編集内容を永続化する必要がある

**データ構造**:
```rust
pub struct FrameEdit {
    pub frame_id: String,
    pub original_timestamp: Option<f64>,  // None = manual addition
    pub adjusted_timestamp: f64,
    pub deleted: bool,
}

pub struct SessionEdits {
    pub frames: Vec<FrameEdit>,
}
```

**ファイル配置**:
```
session_dir/flowscriber/edits.json
```

**機能**:
- edits.json保存: `save_edits(session_id, edits)`
- edits.json読み込み: `load_edits(session_id) -> SessionEdits`
- 初回ロード時: edits.jsonがなければclicks.jsonから生成

### R2: Timestamp Adjustment

**背景**: フレームのタイミングを微調整したい

**UI**:
- Frame Cardに±0.1秒ボタン追加
- 調整後のタイムスタンプを表示

**動作**:
1. ±ボタンクリック
2. adjusted_timestampを更新
3. edits.jsonに保存
4. UIを更新

**制約**:
- 最小値: 0秒
- 最大値: 動画の長さ

### R3: Frame Deletion

**背景**: 不要なフレームを削除したい

**UI**:
- Frame CardにXボタン追加

**動作**:
1. Xボタンクリック
2. deletedフラグをtrueに設定
3. edits.jsonに保存
4. Frame ListからFrameを削除

**制約**:
- 最低1フレームは残す

### R4: Manual Frame Addition

**背景**: 追加でフレームを挿入したい

**UI**:
- Playback Controlsに"Add Frame"ボタン追加

**動作**:
1. "Add Frame"ボタンクリック
2. 現在の時刻でサムネイル生成（バックエンド）
3. 新しいFrameEditを作成（original_timestamp = null）
4. edits.jsonに保存
5. Frame Listに追加

**制約**:
- 同じタイムスタンプに複数フレームは作成しない（0.1秒以内）

### R5: Export統合

**背景**: edits.jsonを適用したフレームをExportする

**動作**:
1. Export時にedits.jsonを読み込み
2. deletedフラグがtrueのフレームを除外
3. adjusted_timestampを使用してサムネイル取得
4. PowerPoint生成

## Success Criteria

- [ ] edits.jsonが保存/読み込みできる
- [ ] Timestamp Adjustmentが動作する
- [ ] Frame Deletionが動作する
- [ ] Manual Frame Additionが動作する
- [ ] Export時にedits.jsonが適用される
- [ ] セッション再読み込み時に編集内容が復元される

## Technical Constraints

### パフォーマンス
- edits.json保存: 各操作後に即座に保存
- サムネイル生成: 非同期処理

### データ整合性
- clicks.jsonは不変（録画時の真実）
- edits.jsonは可変（編集の記録）

---
**Created**: 2025-11-09
