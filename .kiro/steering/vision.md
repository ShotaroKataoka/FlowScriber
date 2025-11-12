# Vision

## Problem Statement

技術者が操作手順書を作成する際、以下の課題がある：
- 操作しながら手動でスクリーンショットを撮る作業が煩雑
- 撮影タイミングを逃すと操作をやり直す必要がある
- スクショをPowerPointに貼り付ける作業が時間を消費
- 結果として、手順書作成に膨大な時間がかかる

## Solution

画面録画と操作記録を同期させ、操作時点のスクリーンショットを自動抽出してPowerPointに変換する。

**重要な価値**: 画面録画を保持しているため、後からスクショタイミングの修正やスクショの追加が可能。撮影タイミングを逃しても、操作をやり直す必要がない。

## Target Users

- **Primary**: 自分自身（アーリーユーザー）
- **Secondary**: 同じ職種の社員（社内配布）
- **Tertiary**: 同様の課題を持つ技術者・エンジニア

### Distribution Scope
基本的には社内配布を想定。良いものができれば社内で広める。

## Core Values

### シンプルさ
- 導入が簡単（インストール後すぐ使える）
- 使用方法がシンプル（録画開始→操作→停止→編集→出力）

### 効率化
- 手順書作成時間を劇的に削減
- 操作のやり直しをゼロにする
- 自分と同僚の生産性向上

### 柔軟性
- 不要なスクショを削除できる
- 後から再編集可能

## Future Direction

### AI支援機能（将来的に検討）
- 音声文字起こし（Amazon Transcribe）
- 自動説明文生成（Amazon Bedrock）
- スライド構造の最適化

**方針**: ローカルファーストを維持しつつ、必要に応じてAWSリソースを直接呼び出す。クラウド同期やSaaS化は行わない。

## Out of Scope

このプロジェクトが**やらないこと**：
- リアルタイム配信・ストリーミング
- 動画編集ツールとしての機能
- クラウド同期・SaaSサービス化

---

## Recent Achievements

### 2025-11-10: 世界トップクラスのプロジェクト管理UI

**SPEC**: 20251110-1735_project-management-world-class

世界トップクラス（Linear, Notion, Figma, Netflix, Spotify, Arc Browser）のUI/UXを実現。

**Key Features**:
- 2画面分離設計（First Launch / Project Dashboard）
- 横スクロールカルーセル（Netflix/Spotifyパターン）
- Microinteractions（滑らかで心地よい）
- Action-first Design（録画ボタンが最優先）

**Impact**:
- Delightful Efficiency（効率性と喜びの両立）
- Intuitive Interactions（直感的なインタラクション）
- Surprising Details（驚きのディテール）
- World-Class Visual（世界レベルのビジュアル）

---
**Created**: 2025-11-08  
**Updated**: 2025-11-10
