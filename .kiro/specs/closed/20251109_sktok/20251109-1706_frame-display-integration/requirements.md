# Requirements: フレーム表示統合

**Related SPECs**: 
- 20251108-1404_migration-master-plan (Phase 3 - 小SPEC-12)

## Background & Context

### Current Status
**バックエンド（Rust/Tauri）**: ✅ 完了
- VideoProcessor（フレーム抽出）実装済み
- process_session_frames コマンド実装済み
- ファイルパス修正済み（`~/Movies/FlowScriber/`, `.flowscriber/`）

**フロントエンド（React/TypeScript）**: ✅ 実装済み
- TimelineCanvas（世界トップクラスデザイン）
- useFrames実装済み
- sessionId受け渡し修正済み（2025-11-09 17:10）

**統合状態**: 🔄 テスト待ち
- 録画開始/停止: ✅ 動作（小SPEC-11完了）
- セッション状態: ✅ 動作（小SPEC-11完了）
- フレーム表示: ❌ 未確認

### User Problems
sessionId受け渡しを修正したが、フレームが表示されるか未確認。

## Objectives

小SPEC-12（フレーム表示統合）を完了する。

## Scope

### In Scope
- フレーム表示テスト
- サムネイル画像表示確認
- 最近傍フレームハイライト確認
- デバッグ（必要に応じて）

### Out of Scope
- 動画プレビュー（小SPEC-13）
- フレーム編集機能（小SPEC-14）
- Export機能（小SPEC-15）
- プロジェクト管理（小SPEC-16）

## Detailed Requirements

### R1: フレーム表示

**背景**: sessionId受け渡し修正済み

**要件**:
- useFramesがsessionIdを受け取る
- process_session_framesを呼び出す
- フレーム一覧を表示
- サムネイル画像を表示

**実装**: ✅ 完了、テスト待ち

### R2: 最近傍フレームハイライト

**背景**: UIは実装済み

**要件**:
- シークバーの現在時刻に最も近いフレームをハイライト
- オレンジ枠で表示

**実装**: ✅ UI実装済み、動作確認待ち

## Success Criteria

- [ ] フレームがUIに表示される
- [ ] サムネイル画像が表示される
- [ ] 最近傍フレームハイライトが動作

## Technical Constraints

### 修正済み
- ✅ sessionId受け渡し（App.tsx → TimelineCanvas）
- ✅ ファイルパス（video.rs）
- ✅ ビルド成功

---
**Created**: 2025-11-09
**Updated**: 2025-11-09
