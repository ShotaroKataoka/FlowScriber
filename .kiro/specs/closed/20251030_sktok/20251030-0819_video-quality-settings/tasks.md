# Tasks: 録画品質設定機能

## Phase 1: ConfigManager拡張

- [x] get_video_quality()メソッド追加
- [x] set_video_quality()メソッド追加
- [x] デフォルト値: "standard"

## Phase 2: SettingsDialog拡張

- [x] Video Qualityセクション追加
- [x] ラジオボタン追加
  - [x] Standard (recommended)
  - [x] High Quality
- [x] 説明文追加
- [x] 保存処理にvideo_quality追加

## Phase 3: ScreenRecorder改修

- [x] ConfigManager統合
- [x] 品質設定取得
- [x] コーデックをH.264 (avc1)に変更
- [x] FPS設定
  - [x] Standard: 30fps
  - [x] High Quality: 60fps
- [x] エラーハンドリング（H.264利用不可時）

## Phase 4: 統合テスト

- [x] Standard設定で録画
- [x] High Quality設定で録画
- [x] スクリーンショット品質確認
- [x] ファイルサイズ確認
- [x] PowerPoint生成確認
