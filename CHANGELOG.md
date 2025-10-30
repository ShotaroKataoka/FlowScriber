# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2025-10-30

### Added
- 🎥 画面録画機能
  - 全画面録画
  - クリック検知とタイムスタンプ記録
  - 録画品質設定（Standard/High）
- 📸 自動スクリーンショット抽出
  - クリック時点のフレームを自動抽出
  - Click Offset設定（-0.6秒デフォルト）
- ✏️ 動画プレビュー編集
  - 動画プレーヤー（再生/一時停止、シークバー）
  - 速度調整（0.5x, 1x, 1.5x, 2x）
  - スクリーンショット選択/非選択
  - サムネイルクリックで動画ジャンプ
- 📊 PowerPoint生成
  - 選択した画像から自動でスライド作成
  - 16:9フォーマット、画像中央配置
- 📁 プロジェクト管理
  - プロジェクト一覧表示
  - サムネイル、録画時間、スクリーンショット数表示
  - プロジェクト名変更機能
  - プロジェクト削除機能（確認ダイアログ付き）
  - プロジェクト名入力機能（新規作成時）
- ⚙️ 設定機能
  - Click Offset設定
  - 録画品質設定
- 🎨 モダンなUI
  - ダークテーマ
  - ワークフローバー（Projects/Record/Select/Export）
  - ホバーエフェクト

### Technical
- Python 3.12対応
- CustomTkinter使用
- SPEC駆動開発
- Git管理

### Known Issues
- Mac専用（Windows未対応）
- 画面録画権限とアクセシビリティ権限が必要
- Python 3.13では動画プレーヤーが動作しない

## [Unreleased]

### Planned
- DMGファイル作成
- アプリケーションアイコン
- 自動アップデート機能
- 手動スクリーンショット追加
- 画像への注釈・矢印追加
- スライドへの説明文自動追加
- 画像の順序入れ替え
- 特定ウィンドウのみ録画
- Windows対応
