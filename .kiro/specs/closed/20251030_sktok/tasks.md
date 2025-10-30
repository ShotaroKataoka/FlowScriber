# Tasks: 動画プレビュー付き編集画面実装

## Phase 1: VideoPlayer基本実装

- [x] VideoCanvas実装
  - [x] cv2.VideoCaptureで動画読み込み
  - [x] フレームをPIL Imageに変換
  - [x] CTkLabelで表示
  - [x] アスペクト比維持リサイズ
- [x] 再生/一時停止機能
  - [x] play()メソッド
  - [x] pause()メソッド
  - [x] update_frame()ループ
- [x] シーク機能
  - [x] seek(frame_number)メソッド
  - [x] フレーム位置設定

## Phase 2: ControlBar実装

- [x] 再生/一時停止ボタン
  - [x] ▶/■アイコン切り替え
  - [x] クリックイベント
- [x] シークバー
  - [x] CTkSlider実装
  - [x] ドラッグでシーク
  - [x] 再生中の自動更新
- [x] 時刻表示
  - [x] 現在時刻/総時間表示
  - [x] MM:SS形式
- [x] 速度選択
  - [x] OptionMenu実装
  - [x] 0.5x, 1x, 1.5x, 2x
  - [x] 速度変更処理

## Phase 3: ScreenshotList改修

- [x] レイアウト変更
  - [x] 縦並びリスト
  - [x] スクロール対応
  - [x] 幅100%
- [x] ScreenshotItem実装
  - [x] サムネイル表示
  - [x] チェックボックス
  - [x] タイムスタンプ
  - [x] クリックイベント

## Phase 4: EditView統合

- [x] レイアウト変更
  - [x] 左右分割（60% / 40%）
  - [x] VideoPlayer配置
  - [x] ScreenshotList配置
- [x] サムネイルクリック→動画ジャンプ
  - [x] jump_to_timestamp()実装
  - [x] 動画一時停止
  - [x] シークバー更新

## Phase 5: 統合テスト

- [x] 動画再生テスト
- [x] シークバー操作テスト
- [x] 速度変更テスト
- [x] サムネイルクリックテスト
- [x] チェックボックステスト
- [x] PowerPoint生成テスト
