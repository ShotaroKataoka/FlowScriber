# Tasks: 録画ファイル待機処理の追加

**Related SPECs**: 20251108-1404_migration-master-plan

## Implementation Checklist

### Phase 1: Rust側修正（完了）

- [x] ファイル作成待機処理の実装
  - [x] 100msごとに30回ポーリング
  - [x] ファイル存在 + サイズ確認
  - [x] タイムアウト時のエラー処理
- [x] デバッグログの追加
  - [x] ffmpeg停止プロセスのログ
  - [x] stdin送信のログ
  - [x] プロセス終了ステータスのログ
- [x] 終了確認の改善
  - [x] terminated フラグの追加
  - [x] 正常終了時はkillをスキップ
- [x] Rustビルド確認
- [x] 動作確認

### Phase 2: フロントエンド修正（完了）

- [x] RecordingScreenに処理待ちUIを追加
  - [x] isStopping stateの追加
  - [x] ローディングスピナーの表示
  - [x] 「録画を保存しています...」メッセージ
  - [x] 停止ボタンの無効化
- [x] TimelineCanvasにローディングUIを追加
  - [x] Frame Listエリアにローディング表示
  - [x] スケルトンローディング実装
  - [x] 動画パス即座設定
- [x] 動作確認
  - [x] 録画停止時のUI遷移
  - [x] TimelineCanvas表示時のローディング

**完了SPEC**: `.kiro/specs/closed/20251110_sktok/20251110-1300_loading-ui-implementation/`

## Notes

- Phase 1は完了し、動作確認済み
- Phase 2は別タスクとして実装予定

---
**Created**: 2025-11-10
