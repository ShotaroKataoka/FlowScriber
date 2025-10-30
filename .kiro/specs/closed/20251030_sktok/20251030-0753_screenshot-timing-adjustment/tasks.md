# Tasks: スクリーンショットタイミング調整機能

## Phase 1: ConfigManager実装

- [x] ConfigManager作成
  - [x] config.json読み込み
  - [x] get_click_offset()
  - [x] set_click_offset()
  - [x] save_config()

## Phase 2: 設定画面実装

- [x] SettingsDialog作成
  - [x] モーダルダイアログ
  - [x] Click Offsetスライダー
  - [x] 現在値表示
  - [x] 説明文
  - [x] 保存ボタン
- [x] メイン画面に設定ボタン追加
  - [x] ⚙️ Settingsボタン
  - [x] クリックでSettingsDialog表示

## Phase 3: グローバルオフセット適用

- [x] RecordView改修
  - [x] ConfigManager統合
  - [x] 録画停止時にオフセット適用
  - [x] 調整後のタイムスタンプでフレーム抽出

## Phase 4: Screenshot拡張

- [x] Screenshotモデル拡張
  - [x] original_timestampフィールド追加
  - [x] シリアライズ/デシリアライズ対応

## Phase 5: 個別調整UI実装

- [x] ScreenshotItem改修
  - [x] ◀▶ボタン追加
  - [x] adjust()メソッド実装
  - [x] format_timestamp()実装
  - [x] タイムスタンプ表示更新
  - [x] ✓ Applyボタン追加
  - [x] プレビュー時に動画再生位置変更
  - [x] Apply時のみフレーム抽出・保存

## Phase 6: SelectView改修

- [x] on_adjust()メソッド実装
  - [x] フレーム再抽出
  - [x] session.json保存
  - [x] サムネイル更新
- [x] reload_thumbnail()改修
  - [x] レイアウト崩れ修正

## Phase 7: エラーハンドリング

- [x] タイムスタンプ範囲チェック
- [x] フレーム抽出失敗時の処理

## Phase 8: 統合テスト

- [x] グローバルオフセット動作確認
- [x] 設定画面で変更確認
- [x] 個別調整動作確認
- [x] プレビュー機能確認
- [x] Apply機能確認
- [x] Export画面で確認
- [x] PowerPoint生成で確認
