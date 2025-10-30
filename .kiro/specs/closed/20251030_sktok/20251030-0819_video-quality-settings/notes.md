# Notes: 録画品質設定機能開発ログ

## 2025-10-30 08:16 - 議論

### 背景
現在の録画設定は固定（mp4v, 30fps）で、画質が十分でない場合がある。
録画からスクショを作っているので、録画画質が上限になる。

### ユーザーフィードバック
全体的に画質を向上させたい。
録画からスクショを作っているので、録画画質が上限になる。

### 解決策の検討
1. コーデックをH.264に変更（簡単）
2. ffmpegを使った高品質録画（複雑）

→ まずH.264に変更

### 設定項目の検討
- Codec/FPS個別設定: 選択肢が多すぎて迷う
- 4段階プリセット: 選択肢が多すぎ
- **2択プリセット**: シンプルで使いやすい ✅

## 2025-10-30 08:19 - SPEC作成

### 要件
- Video Quality: Standard / High Quality
- Standard: H.264, 30fps（デフォルト）
- High Quality: H.264, 60fps
- Settings画面に追加

### 設計方針
- ConfigManager拡張: get_video_quality(), set_video_quality()
- SettingsDialog拡張: ラジオボタン追加
- ScreenRecorder改修: H.264コーデック、FPS設定

## 2025-10-30 08:20 - 実装完了

### 実装内容
- ConfigManager: get_video_quality(), set_video_quality()
- SettingsDialog: Video Qualityセクション、ラジオボタン
- ScreenRecorder: H.264コーデック、FPS設定（Standard: 30fps, High Quality: 60fps）
- エラーハンドリング: H.264利用不可時はmp4vにフォールバック

### 成果
- 録画品質が向上（mp4v → H.264）
- ユーザーが用途に応じて品質を選択可能
- スクリーンショットの画質が向上
