# Notes: edits.json永続化修正

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-11 07:11] SPEC作成完了 📋

**Q-SPECインタビュー結果**:
- タイムスタンプ調整確定時にサムネイル再生成が必要
- 未確定の状態は永続化しない
- Export to PPTには確定済みのみ反映

**実装方針**:
- Phase 1: `applyAdjustment`修正（サムネイル再生成 + edits.json保存）
- Phase 2: `process_session_frames`修正（edits.jsonマージ）

次のステップ: Phase 1実装開始

### [2025-11-11 07:12] Phase 1実装完了 ✅

**実装内容**:
- `applyAdjustment`を`async`関数に変更
- `extract_single_frame`でサムネイル再生成
- 新しいサムネイルでフレーム更新
- `saveEdits`で`edits.json`保存
- エラーハンドリング追加

**変更ファイル**:
- `poc-tauri/src/components/pages/TimelineCanvas.tsx`

次のステップ: Phase 1動作確認

### [2025-11-11 07:15] Phase 2実装完了 ✅

**実装内容**:
- `edits.json`読み込み処理追加
- マージロジック実装:
  - `clicks.json`フレーム → `deleted: false`のもののみ
  - `adjusted_timestamp`適用
  - 手動追加フレーム（`original_timestamp: null`）追加
- タイムスタンプでソート
- エラーハンドリング（サムネイル不在時は警告ログ）

**変更ファイル**:
- `poc-tauri/src-tauri/src/commands/video.rs`

**技術的判断**:
- 手動追加フレームのサムネイルパス: `thumb_frame_{adjusted_timestamp}.png`
- サムネイル不在時はスキップ（警告ログ出力）

次のステップ: Phase 2動作確認（アプリ再起動テスト）

### [2025-11-11 07:20] バグ修正: original_timestamp保持 🐛

**問題**:
- `applyAdjustment`で`originalTimestamp`をクリアした後に`edits.json`保存
- すべてのフレームが`original_timestamp: null`になっていた
- 手動追加フレームと区別できない

**解決策**:
- `originalTimestamp`をクリア前に保持
- `edits.json`保存時に元の値を使用

**対応**:
- 既存の壊れた`edits.json`を削除
- アプリ再起動で正しい`edits.json`が再生成される

次のステップ: 動作確認（再）

### [2025-11-11 07:34] サムネイルパスフォーマット修正 🐛

**問題**:
- タイムスタンプ調整後のサムネイルが表示されない（?マーク）
- `adjusted_timestamp: 0.895768928527832` → `thumb_frame_0.895768928527832.png`を探していた
- 実際のファイル名: `thumb_frame_0.896.png`（小数点3桁）

**解決策**:
- `process_session_frames`でサムネイルパスを`{:.3}`フォーマット
- VideoProcessorと同じフォーマットに統一

### [2025-11-11 07:35] フレーム削除バグ修正 🐛

**問題**:
- 1フレーム削除すると2フレーム消える
- `handleDeleteFrame`で削除フレームの`original_timestamp`を保持していなかった

**解決策**:
- 削除フレームの`original_timestamp`と`adjusted_timestamp`を保持
- `deleted: true`フラグのみ設定

### [2025-11-11 07:43] Frame Listソート修正 🐛

**問題**:
- タイムスタンプ調整中にFrame Listの順序が変わる
- ユーザー体験が悪い

**解決策**:
- 調整中（`originalTimestamp`存在）: 元のタイムスタンプでソート
- 確定後（`originalTimestamp`なし）: 新しいタイムスタンプでソート
- 調整中は順序が変わらない

### [2025-11-11 07:46] 統合テスト完了 ✅

**テスト内容**:
- ✅ 手動フレーム追加（Command Palette）
- ✅ タイムスタンプ調整 + Apply
- ✅ フレーム削除
- ✅ アプリ再起動後の復元
- ✅ サムネイル更新
- ✅ Frame Listソート

**結果**: すべて正常動作

次のステップ: report.md作成 & SPECクローズ

---
**Created**: 2025-11-11
