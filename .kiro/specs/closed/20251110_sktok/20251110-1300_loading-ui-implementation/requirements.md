# Requirements: 処理待ちUI実装

**Related SPECs**: 20251110-1252_hotfix-recording-file-wait, 20251108-1404_migration-master-plan

## Background & Context

### User Problems

処理中の状態が不明確で、ユーザーが不安になる:
1. **録画停止時**: 停止ボタンを押してもすぐに画面遷移せず、何が起きているか分からない
2. **TimelineCanvas表示時**: フレーム読み込み中、Frame Listが空で何も表示されない

### Related Issues

- 録画停止後、ffmpegの終了とファイル作成に数秒かかる
- `process_session_frames`の実行に時間がかかる（動画の長さに依存）
- ユーザーは処理中なのか、エラーなのか判断できない

## Objectives

処理中の状態を明確に表示し、ユーザーに安心感を与える。

## Scope

### In Scope

1. **RecordingScreen**: 録画停止ボタン押下後のローディングUI
2. **TimelineCanvas**: 初回フレーム読み込み時のローディングUI（Frame Listエリア内）

### Out of Scope

- 手動フレーム追加時のローディング（処理時間が短いため不要）
- エラー時の詳細なフィードバック（別タスク）
- プログレスバー（現時点では不要）

## Detailed Requirements

### 1. RecordingScreen - 録画停止時のローディング

**表示タイミング**:
- 停止ボタン押下後、即座に表示
- `stopSession()`完了後、非表示（自動的に画面遷移）

**UI要件**:
- スピナー（回転アニメーション）
- メッセージ: 「録画を保存しています...」
- 停止ボタンを無効化（二重クリック防止）

**デザイン**:
- 既存のRecordingScreenのデザインに統一
- glass-card スタイル
- 控えめなアニメーション

### 2. TimelineCanvas - フレーム読み込み時のローディング

**表示タイミング**:
- TimelineCanvas表示時、`useFrames`の`isLoading`が`true`の間
- フレーム読み込み完了後、非表示

**UI要件**:
- Frame Listエリア内に表示
- スピナー + メッセージ: 「フレームを読み込んでいます...」
- 他のUI要素（Video Preview、Seekbar等）は通常通り表示

**デザイン**:
- Frame Listの高さに合わせて中央配置
- glass-card スタイル
- 既存のローディング表示と統一感

---
**Created**: 2025-11-10
