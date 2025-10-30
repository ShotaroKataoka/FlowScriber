# Tasks: Export画面の視認性改善

## Phase 1: ExportScreenshotCard実装

- [x] ExportScreenshotCard作成
  - [x] 350px幅のサムネイル表示
  - [x] スライド番号とタイムスタンプ表示
  - [x] クリックイベント
  - [x] ホバーエフェクト

## Phase 2: ExportView改修

- [x] グリッドレイアウト実装
  - [x] 3列グリッド
  - [x] ScrollableFrame
  - [x] ExportScreenshotCard配置
- [x] 既存のプレビューリスト削除
- [x] ヘッダー調整

## Phase 3: FullscreenImageDialog実装

- [x] モーダルダイアログ作成
  - [x] 全画面表示
  - [x] 画像表示（元の解像度）
  - [x] 情報表示（スライド番号、タイムスタンプ）
- [x] 閉じる機能
  - [x] 閉じるボタン
  - [x] ESCキー
- [x] ExportViewと統合

## Phase 4: ナビゲーション機能

- [x] 矢印キーナビゲーション
  - [x] 左キーで前へ
  - [x] 右キーで次へ
- [x] ナビゲーションボタン
  - [x] ◀ボタン
  - [x] ▶ボタン
- [x] スムーズな切り替え
  - [x] ダイアログを閉じずに画像のみ更新

## Phase 5: UI/UX改善

- [x] ホバーエフェクト
- [x] カーソル変更（pointer）
- [x] スムーズなスクロール
- [x] エラーハンドリング
