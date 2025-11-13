# Requirements: Copy Frame to Clipboard
**Related SPECs**: copy-frame-to-clipboard

## Background & Context

### User Problems
- 全フレームをPowerPointにエクスポートするほどではないが、特定のフレームだけ欲しい場合がある
- Slack、ドキュメント、プレゼン資料などに個別フレームを貼り付けたい
- 現状は全てPowerPointにエクスポートするしかなく、使いづらい

### Related Issues
- 個別フレームの取得が不便
- 軽量な共有方法が必要

## Objectives
現在表示中の動画フレームをクリップボードにコピーする機能を実装し、ユーザーが素早く個別フレームを取得できるようにする。

## Scope

### In Scope
- 現在表示中の動画フレームをクリップボードにコピー
- PNG形式での出力
- Video Preview下のControlsエリアにボタン配置
- 元の動画フレームのみ（マーカーなし）

### Out of Scope
- 複数フレームの一括コピー
- マーカー付きフレームのコピー
- Frame Card内の個別コピーボタン（将来的に検討可能）

## Detailed Requirements

### 機能要件
1. **コピーボタン**
   - 配置: Add Frameボタンの左側
   - デザイン: 既存ボタンと統一（白背景、ホバーエフェクト）
   - アイコン: Clipboard/Copy系
   - ラベル: "Copy Frame"

2. **コピー処理**
   - 現在表示中の動画フレームを取得
   - Canvas経由でPNG形式に変換
   - クリップボードに書き込み
   - 成功時: トースト通知（"Frame copied to clipboard"）
   - 失敗時: エラー通知

3. **技術実装**
   - フロントエンド: HTML5 Canvas APIで動画フレームをキャプチャ
   - バックエンド: Tauri clipboard-manager pluginで画像をクリップボードに書き込み
   - 権限: `clipboard-manager:allow-write-image`を追加

### 非機能要件
- パフォーマンス: コピー処理は1秒以内
- 画質: 元の動画解像度を維持
- UX: ボタンクリック後、即座にフィードバック

---
**Created**: 2025-11-13
