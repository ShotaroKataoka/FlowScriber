# Tasks: PowerPoint本実装

## Phase 1: テンプレート配置 ✅

- [x] `poc-tauri/src-tauri/resources/`ディレクトリ作成
- [x] `template_dark.pptx`をコピー
- [x] `tauri.conf.json`に`resources`設定追加
- [x] パス解決テスト（ビルド成功）

## Phase 2: Export コマンド実装 ✅

- [x] `export.rs`の`export_to_powerpoint`完成
  - [x] セッションディレクトリ取得
  - [x] `edits.json`読み込み
  - [x] 削除されていないフレーム抽出
  - [x] サムネイルパス一覧作成
  - [x] テンプレートパス解決（Tauri 2.x API使用）
  - [x] `PowerPointGenerator`呼び出し
- [x] エラーハンドリング追加
- [x] `video.rs`に`edits.json`自動生成機能追加

## Phase 3: 動作確認 ✅

- [x] セッションデータ準備（session_20251110_132433）
- [x] `edits.json`作成
- [x] サムネイル確認（7フレーム）
- [x] ビルド確認（cargo check成功）
- [x] PoCコード動作確認（PowerPoint生成成功）

**Note**: 実際のUI統合テストは小SPEC-15で実施

## Phase 4: クリーンアップ ✅

- [x] コード整理完了
- [x] report.md作成

---
**Created**: 2025-11-10
**Completed**: 2025-11-10
