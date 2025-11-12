# Report: edits.json永続化修正

**SPEC**: 20251111-0636_edits-json-persistence-fix  
**Related**: 20251111-0605_command-palette-implementation  
**Status**: ✅ Completed  
**Completed**: 2025-11-11

---

## 概要

Command Paletteから手動追加したフレームや、タイムスタンプ調整したフレームが、アプリ再起動時に消える問題を修正しました。

---

## 実装内容

### Phase 1: applyAdjustment修正（5分）

**問題**:
- タイムスタンプ調整確定時にサムネイル再生成していない
- `edits.json`に保存していない

**実装**:
- `applyAdjustment`を`async`関数に変更
- `extract_single_frame`でサムネイル再生成
- 新しいサムネイルでフレーム更新
- `saveEdits`で`edits.json`保存
- エラーハンドリング追加

**変更ファイル**:
- `poc-tauri/src/components/pages/TimelineCanvas.tsx`

### Phase 2: process_session_frames修正（30分）

**問題**:
- `process_session_frames`が`edits.json`を読み込んでいない
- `clicks.json`からのみフレームを生成している

**実装**:
- `edits.json`読み込み処理追加
- マージロジック実装:
  - `clicks.json`フレーム → `deleted: false`のもののみ
  - `adjusted_timestamp`適用
  - 手動追加フレーム（`frame-manual-*`）追加
- タイムスタンプでソート
- サムネイルパスフォーマット修正（`{:.3}`）
- エラーハンドリング追加

**変更ファイル**:
- `poc-tauri/src-tauri/src/commands/video.rs`

### Bug Fixes（30分）

**1. original_timestamp保持修正（applyAdjustment）**:
- 問題: `originalTimestamp`をクリアした後に`edits.json`保存
- 解決: クリア前に値を保持し、保存時に使用

**2. original_timestamp保持修正（handleDeleteFrame）**:
- 問題: 削除フレームの`original_timestamp`を保持していない
- 解決: 削除フレームの情報を保持して`deleted: true`で保存

**3. サムネイルパスフォーマット修正**:
- 問題: `thumb_frame_0.895768928527832.png`を探していた
- 解決: `{:.3}`フォーマットで`thumb_frame_0.896.png`に統一

**4. Frame Listソート修正**:
- 問題: タイムスタンプ調整中にFrame Listの順序が変わる
- 解決: 調整中は元のタイムスタンプでソート、確定後は新しいタイムスタンプでソート

---

## 技術的判断

### 1. 手動追加フレームの判定

**問題**: `original_timestamp: null`だけでは手動追加フレームを判定できない

**解決策**: `frame_id`が`frame-manual-*`で始まるものを手動追加フレームとして扱う

**理由**: 既存の実装で`frame-manual-{timestamp}`形式のIDが使われていた

### 2. サムネイルパスフォーマット

**問題**: `adjusted_timestamp`の精度が高すぎてファイル名と一致しない

**解決策**: VideoProcessorと同じ`{:.3}`フォーマット（小数点3桁）を使用

**理由**: 一貫性とファイル名の可読性

### 3. Frame Listソート

**問題**: タイムスタンプ調整中に順序が変わるとUXが悪い

**解決策**: 調整中は元のタイムスタンプでソート、確定後は新しいタイムスタンプでソート

**理由**: ユーザーが調整中に混乱しないようにする

---

## 動作確認

### 統合テスト

**テスト内容**:
1. ✅ 手動フレーム追加（Command Palette → "Capture Frame"）
2. ✅ タイムスタンプ調整（±0.1s → Apply）
3. ✅ フレーム削除（Xボタン）
4. ✅ アプリ再起動
5. ✅ すべての編集内容が復元される
6. ✅ サムネイルが正しく表示される
7. ✅ Frame Listが時系列順にソートされる

**結果**: すべて正常動作

---

## edits.json構造

### 正しい構造

```json
{
  "frames": [
    {
      "frame_id": "frame-0",
      "original_timestamp": 0.596,
      "adjusted_timestamp": 0.896,
      "deleted": false
    },
    {
      "frame_id": "frame-manual-1762813381388",
      "original_timestamp": null,
      "adjusted_timestamp": 1.5,
      "deleted": false
    },
    {
      "frame_id": "frame-1",
      "original_timestamp": 2.678,
      "adjusted_timestamp": 2.678,
      "deleted": true
    }
  ]
}
```

**フィールド説明**:
- `frame_id`: フレームID（`frame-{i}`または`frame-manual-{timestamp}`）
- `original_timestamp`: 元のタイムスタンプ（手動追加の場合は`null`）
- `adjusted_timestamp`: 調整後のタイムスタンプ
- `deleted`: 削除フラグ

---

## 所要時間

**想定**: 2時間  
**実績**: 約1.5時間

**内訳**:
- Phase 1（applyAdjustment修正）: 5分（想定30分）
- Phase 2（process_session_frames修正）: 30分（想定1時間）
- Bug Fixes: 30分
- Integration Testing: 10分（想定30分）

**効率化要因**:
- Q-SPECインタビューで要件が明確
- 既存コードの理解が深い
- 段階的な実装とテスト

---

## 影響範囲

### 変更ファイル

**TypeScript**:
- `poc-tauri/src/components/pages/TimelineCanvas.tsx`
  - `applyAdjustment`: サムネイル再生成 + edits.json保存
  - `handleDeleteFrame`: original_timestamp保持
  - Frame List: ソート修正

**Rust**:
- `poc-tauri/src-tauri/src/commands/video.rs`
  - `process_session_frames`: edits.jsonマージロジック

### 既存機能への影響

- ✅ タイムスタンプ調整: 正常動作
- ✅ フレーム削除: 正常動作
- ✅ 手動フレーム追加: 正常動作
- ✅ Export to PPT: 正常動作（想定）

---

## 次のステップ

**Phase 3の次の小SPEC**:
- 小SPEC-19: E2E統合テスト & Polish

**未実装機能**（Phase 4）:
- Search Projects機能
- Settings画面
- Help機能

---
**Created**: 2025-11-11  
**Completed**: 2025-11-11
