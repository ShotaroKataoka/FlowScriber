# Tasks: 処理待ちUI実装

**Related SPECs**: 20251110-1252_hotfix-recording-file-wait, 20251108-1404_migration-master-plan

## Implementation Checklist

### Phase 1: RecordingScreen修正

- [x] `isStopping` stateの追加
- [x] `handleStop`の修正
  - [x] `setIsStopping(true)`を追加
  - [x] エラー時の`setIsStopping(false)`を追加
- [x] ローディングUI実装
  - [x] スピナーアニメーション
  - [x] 「録画を保存しています...」メッセージ
  - [x] 停止ボタンとの切り替え
- [x] 動作確認
  - [x] 録画停止時のローディング表示
  - [x] 画面遷移後の非表示
- [x] スピナー回転問題の修正

### Phase 2: TimelineCanvas修正

- [x] `useFrames`から`isLoading`を取得
- [x] Frame Listエリアの修正
  - [x] ローディング時の表示分岐
  - [x] スピナー + メッセージ
  - [x] フレーム0件時の表示
- [x] スケルトンローディング実装
  - [x] 3枚のスケルトンカード
  - [x] shimmerアニメーション
  - [x] stagger animation
- [x] 動作確認
  - [x] TimelineCanvas表示時のローディング
  - [x] フレーム読み込み完了後の表示
- [x] スピナー回転問題の修正

### Phase 3: 動画パス即座設定

- [x] `useFrames`で動画パスを即座に構築
- [x] フレーム処理を待たずに動画プレイヤー表示
- [x] 動作確認

### Phase 4: 統合テスト

- [x] 録画 → 停止 → TimelineCanvas の一連の流れ
- [x] ローディング表示のタイミング確認
- [x] 動画プレイヤーの即座表示確認

---
**Created**: 2025-11-10
