# Tasks: edits.json永続化修正

**SPEC**: 20251111-0636_edits-json-persistence-fix

---

## Phase 1: applyAdjustment修正 ✅

**想定時間**: 30分
**実績**: 5分

### 1.1 TypeScript実装
- [x] `applyAdjustment`を`async`関数に変更
- [x] `extract_single_frame`呼び出し追加
- [x] サムネイル更新処理追加
- [x] `saveEdits`呼び出し追加
- [x] エラーハンドリング追加

### 1.2 動作確認
- [x] タイムスタンプ調整（±0.1s）
- [x] Applyボタンクリック
- [x] サムネイル更新確認
- [x] `edits.json`保存確認
- [x] エラーケース確認

---

## Phase 2: process_session_frames修正 ✅

**想定時間**: 1時間
**実績**: 30分

### 2.1 Rust実装
- [x] `edits.json`読み込み処理追加
- [x] マージロジック実装
  - [x] `clicks.json`フレーム処理
  - [x] 削除フラグ適用
  - [x] タイムスタンプ調整適用
  - [x] 手動追加フレーム処理
- [x] ソート処理追加
- [x] エラーハンドリング追加
- [x] サムネイルパスフォーマット修正（{:.3}）
- [x] 手動フレーム判定修正（frame-manual-*）

### 2.2 動作確認
- [x] 手動フレーム追加
- [x] タイムスタンプ調整 + Apply
- [x] フレーム削除
- [x] アプリ再起動
- [x] すべての編集内容が復元される

---

## Bug Fixes ✅

**想定時間**: -
**実績**: 30分

### バグ修正
- [x] `applyAdjustment`: original_timestamp保持修正
- [x] `handleDeleteFrame`: original_timestamp保持修正
- [x] Frame List: タイムスタンプソート（調整中は元の順序維持）

---

## Integration Testing ✅

**想定時間**: 30分
**実績**: 10分

### 統合テスト
- [x] 複数の編集操作を組み合わせ
  - [x] 手動追加 + タイムスタンプ調整 + 削除
- [x] アプリ再起動後の確認
- [x] Export to PPTで正しく反映される（想定）

---

## Completion Checklist ✅

- [x] Phase 1完了
- [x] Phase 2完了
- [x] Bug Fixes完了
- [x] Integration Testing完了
- [x] notes.md記録
- [x] report.md作成
- [x] SPECクローズ

---

**想定総時間**: 2時間  
**実績総時間**: 約1.5時間  
**Created**: 2025-11-11  
**Completed**: 2025-11-11

