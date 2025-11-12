# Requirements: 録画ファイル待機処理の追加

**Related SPECs**: 20251108-1404_migration-master-plan

## Background & Context

### User Problems

録画停止直後にTimelineCanvasに遷移すると、以下のエラーが発生していた:

```
Failed to load frames: "Video file not found: /Users/sktok/Movies/FlowScriber/session_20251110_124603/recording.mp4"
```

### Related Issues

- 録画停止時にffmpegプロセスは終了するが、ファイルの書き込みが完了していない
- フロントエンドが即座に`process_session_frames`を呼び出すため、ファイルが見つからない
- ユーザーはエラーメッセージを見て混乱する

## Objectives

録画停止後、確実に`recording.mp4`が作成されてから処理を進めるようにする。

## Scope

### In Scope

- Rust側: ファイル作成待機処理の実装
- Rust側: デバッグログの追加
- フロントエンド: 処理待ちUI（未実装）

### Out of Scope

- ffmpegの録画処理自体の変更
- エラーハンドリングの全体的な見直し

## Detailed Requirements

### 1. ファイル作成待機処理

**背景**: ffmpegプロセスが終了しても、OSがファイルをディスクに書き込むまで時間がかかる場合がある。

**要件**:
- ffmpeg停止後、`recording.mp4`の存在を確認
- ファイルサイズが0より大きいことを確認
- 最大3秒間待機（100msごとにポーリング）
- タイムアウト時はエラーを返す

### 2. デバッグログ

**背景**: 問題発生時の原因特定を容易にする。

**要件**:
- ffmpeg停止プロセスの各ステップをログ出力
- stdin送信の成否
- プロセス終了ステータス
- ファイル作成の確認結果

### 3. 処理待ちUI（未実装）

**背景**: 録画停止からTimelineCanvas表示まで数秒かかる場合がある。

**要件**:
- 録画停止ボタン押下後、ローディング表示
- 「録画を保存しています...」などのメッセージ
- 処理完了後、自動的にTimelineCanvasに遷移

---
**Created**: 2025-11-10
