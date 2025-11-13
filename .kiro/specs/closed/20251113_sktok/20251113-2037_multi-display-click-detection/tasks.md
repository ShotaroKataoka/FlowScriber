# Tasks: マルチディスプレイ対応クリック検知

## Phase 1: データ構造の拡張 ✅

### Task 1: ClickEvent 拡張 ✅
- [x] `src-tauri/src/models/click.rs` 更新
- [x] 後方互換性テスト

### Task 2: Session 拡張 ✅
- [x] `src-tauri/src/models/session.rs` 更新
- [x] 後方互換性テスト

## Phase 2: ディスプレイ検知の実装 ✅

### Task 3: Swift Bridge 実装 ✅
- [x] `src-tauri/src/swift/DisplayManagerBridge.swift` 拡張
- [x] `src-tauri/build.rs` 確認

### Task 4: DisplayDetector 実装 ✅
- [x] `src-tauri/src/core/display_detector.rs` 作成
- [x] `src-tauri/src/core/mod.rs` 更新

### Task 5: ClickDetector 拡張 ✅
- [x] `src-tauri/src/core/click_detector.rs` 更新

## Phase 3: 録画フローの統合 ✅

### Task 6: SessionManager 拡張 ✅
- [x] `src-tauri/src/core/session_manager.rs` 更新
- [x] session.json 保存

### Task 7: 録画開始フローのテスト
- [ ] 単一ディスプレイでの録画
- [ ] マルチディスプレイでの録画
- [ ] clicks.json の確認

## Phase 4: フレーム生成の制御 ✅

### Task 8: Settings 拡張 ✅
- [x] Settings 構造体に `include_external_clicks` 追加
- [x] Settings UI 追加

### Task 9: VideoProcessor 拡張 ✅
- [x] `src-tauri/src/commands/video.rs` 更新
- [x] フィルタリングロジック実装
- [x] Tauri Store から設定読み込み

### Task 10: フレーム生成のテスト
- [ ] 録画ディスプレイ内クリックのみ
- [ ] 録画ディスプレイ外クリック
- [ ] include_external_clicks の ON/OFF 切り替え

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
