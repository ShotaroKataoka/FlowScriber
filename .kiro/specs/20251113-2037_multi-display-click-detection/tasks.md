# Tasks: マルチディスプレイ対応クリック検知

## Phase 1: データ構造の拡張

### Task 1: ClickEvent 拡張
- [ ] `src-tauri/src/models/click.rs` 更新
  - [ ] `display_id: String` 追加
  - [ ] `display_width: u32` 追加
  - [ ] `display_height: u32` 追加
  - [ ] `#[serde(default)]` でデフォルト値設定
  - [ ] デフォルト値関数実装
- [ ] 後方互換性テスト
  - [ ] 既存 clicks.json の読み込み確認

### Task 2: Session 拡張
- [ ] `src-tauri/src/models/session.rs` 更新
  - [ ] `recording_display_id: String` 追加
  - [ ] `recording_display_width: u32` 追加
  - [ ] `recording_display_height: u32` 追加
  - [ ] `#[serde(default)]` でデフォルト値設定
- [ ] 後方互換性テスト
  - [ ] 既存 session.json の読み込み確認

## Phase 2: ディスプレイ検知の実装

### Task 3: Swift Bridge 実装
- [ ] `src-tauri/src/swift/DisplayManagerBridge.swift` 拡張
  - [ ] `swift_get_display_at_point` 関数実装
  - [ ] NSScreen API でディスプレイ特定
  - [ ] ディスプレイ相対座標計算
  - [ ] JSON レスポンス生成
- [ ] `src-tauri/build.rs` 確認
  - [ ] DisplayManagerBridge.swift が既にビルドに含まれているか確認

### Task 4: DisplayDetector 実装
- [ ] `src-tauri/src/core/display_detector.rs` 作成
  - [ ] `DisplayInfo` 構造体定義
  - [ ] `DisplayDetector` 構造体定義
  - [ ] `get_display_at_point` 実装
  - [ ] Swift bridge 呼び出し
  - [ ] エラーハンドリング
- [ ] `src-tauri/src/core/mod.rs` 更新
  - [ ] `pub mod display_detector;` 追加
  - [ ] `pub use display_detector::*;` 追加

### Task 5: ClickDetector 拡張
- [ ] `src-tauri/src/core/click_detector.rs` 更新
  - [ ] DisplayDetector import
  - [ ] マウスフックハンドラー内で `get_display_at_point` 呼び出し
  - [ ] ディスプレイ情報を ClickEvent に含める
  - [ ] エラーハンドリング（ディスプレイ特定失敗時）

## Phase 3: 録画フローの統合

### Task 6: SessionManager 拡張
- [ ] `src-tauri/src/core/session_manager.rs` 更新
  - [ ] `start_session_with_settings` 内で録画ディスプレイ情報取得
  - [ ] DisplayManager::list_displays() 呼び出し
  - [ ] 選択されたディスプレイの情報を Session に保存
  - [ ] session.json に保存

### Task 7: 録画開始フローのテスト
- [ ] 単一ディスプレイでの録画
  - [ ] session.json に正しいディスプレイ情報が保存されるか
- [ ] マルチディスプレイでの録画
  - [ ] 選択したディスプレイの情報が保存されるか
- [ ] clicks.json の確認
  - [ ] クリック時のディスプレイ情報が正しく記録されるか

## Phase 4: フレーム生成の制御

### Task 8: Settings 拡張
- [ ] Settings 構造体に `include_external_clicks` 追加
  - [ ] デフォルト値: false
  - [ ] Store に保存
- [ ] Settings UI 追加
  - [ ] チェックボックス: "録画ディスプレイ外のクリックもフレーム生成する"
  - [ ] 設定の保存/読み込み

### Task 9: VideoProcessor 拡張
- [ ] `src-tauri/src/core/video_processor.rs` 更新
  - [ ] `generate_frames_from_clicks` 内でフィルタリング追加
  - [ ] `click.display_id == session.recording_display_id` 判定
  - [ ] `include_external_clicks` 設定に応じた処理
  - [ ] ログ出力（スキップされたクリック数）

### Task 10: フレーム生成のテスト
- [ ] 録画ディスプレイ内クリックのみ
  - [ ] 正しくフレーム生成されるか
- [ ] 録画ディスプレイ外クリック
  - [ ] include_external_clicks = false でスキップされるか
  - [ ] include_external_clicks = true でフレーム生成されるか

## Phase 5: PowerPoint 図形位置の修正

### Task 11: PPTXGenerator 確認 ✅
- [x] `src-tauri/src/core/pptx_generator.rs` 確認
  - [x] 現在の座標計算ロジックを確認
  - [x] ディスプレイ相対座標を使用しているか確認
  - [x] **結論: 座標計算ロジックは変更不要**

**発見**:
- コードのコメントは正しい（"original image" = 録画ディスプレイ）
- 現在は画面全体の絶対座標を使用（実装が間違っている）
- ClickEvent の座標がディスプレイ相対になれば、自動的に正しく動作
- pptx_generator.rs の変更は不要

### Task 12: PowerPoint エクスポートのテスト
- [ ] 単一ディスプレイでのエクスポート
  - [ ] 図形位置が正しいか
- [ ] マルチディスプレイでのエクスポート
  - [ ] 録画ディスプレイ内クリックの図形位置が正しいか

## Testing Tasks

### Task 13: Unit Tests
- [ ] DisplayDetector のテスト
  - [ ] 単一ディスプレイでの座標変換
  - [ ] マルチディスプレイでの座標変換
  - [ ] エラーハンドリング
- [ ] ClickEvent のテスト
  - [ ] シリアライズ/デシリアライズ
  - [ ] 後方互換性
- [ ] VideoProcessor のテスト
  - [ ] フィルタリングロジック

### Task 14: Integration Tests
- [ ] Recording Flow
  - [ ] マルチディスプレイ環境での録画
  - [ ] clicks.json の検証
- [ ] Processing Flow
  - [ ] フレーム生成のフィルタリング
  - [ ] 設定の動作確認

### Task 15: Manual Tests
- [ ] 2ディスプレイ環境でのテスト
  - [ ] ディスプレイ1で録画、ディスプレイ2でクリック
  - [ ] clicks.json の確認
  - [ ] フレーム生成の確認
- [ ] 設定の切り替えテスト
  - [ ] include_external_clicks の ON/OFF

## Documentation Tasks

### Task 16: ドキュメント更新
- [ ] Glossary 更新
  - [ ] DisplayDetector 追加
  - [ ] DisplayInfo 追加
  - [ ] include_external_clicks 設定追加
- [ ] notes.md に実装の気づきを記録

## Completion Checklist

- [ ] 全てのタスクが完了
- [ ] マルチディスプレイ環境で正常に動作
- [ ] 録画ディスプレイ外クリックが正しくフィルタリングされる
- [ ] 後方互換性が保たれている（既存データが読み込める）
- [ ] PowerPoint 図形位置が正確
- [ ] 設定が正しく動作
- [ ] テストが全て通過
- [ ] ドキュメント更新完了

---
**Created**: 2025-11-13
