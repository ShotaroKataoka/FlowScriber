# Tasks: クリック位置強調機能

## Phase 1: ConfigManager拡張

- [x] デフォルト設定にhighlight追加
- [x] get_highlight_settings()実装
- [x] set_highlight_settings()実装

## Phase 2: SettingsDialog改修

- [x] Highlight Settingsフレーム追加
- [x] Color入力フィールド
  - [x] HEXカラーコード入力
  - [x] バリデーション
  - [x] 色プレビュー
- [x] Line Widthスライダー
  - [x] 1-10の範囲
  - [x] 値表示ラベル
- [x] Width/Heightスライダー
  - [x] 1-20の範囲
  - [x] 値表示ラベル
- [x] Fillチェックボックス
- [x] 設定の読み込み・保存

## Phase 3: Screenshot拡張

- [x] click_positionフィールド追加
- [x] SessionManager: save_session()でclick_position保存
- [x] SessionManager: load_session()でclick_position読み込み

## Phase 4: FrameExtractor改修

- [x] クリック位置をScreenshot.click_positionに保存

## Phase 5: ExportView改修

- [x] "Highlight Click Positions"チェックボックス追加
- [x] generate_ppt()でhighlight_enabledを渡す

## Phase 6: PPTGenerator改修

- [x] generate()にhighlight_enabled引数追加
- [x] add_highlight()メソッド実装
  - [x] 相対位置計算
  - [x] 楕円追加
  - [x] スタイル設定
- [x] hex_to_rgb()ユーティリティ実装

## Phase 7: 統合テスト

- [x] 設定画面で楕円スタイル設定
- [x] Export画面でチェックボックス確認
- [x] PowerPoint生成
- [x] クリック位置に楕円が表示されることを確認
- [x] 色・サイズ・枠線が設定通りか確認
