# Requirements: Settings Modal

**Related SPECs**: settings-modal

## Background & Context

### User Problems

設定機能が未実装で、現在はアラート表示のみです。
ユーザーが録画品質や保存先などをカスタマイズできません。

### Related Issues

- ユーザー体験の完成度
- プロフェッショナルな印象
- 世界標準アプリとの競争力

## Objectives

緻密に計算された「魔法のような」設定モーダルを実装する。

**魔法の正体**:
- 即座に保存（待たせない）
- 明確な説明（迷わせない）
- 美しいデザイン（信頼感）
- スムーズなアニメーション（心地よい）

## Scope

### In Scope

**Phase 1: 基本設定**
1. Recording設定
   - Frame Rate (30fps / 60fps / 120fps)
   - Quality (High / Medium / Low)
   
2. Storage設定
   - Save Location

3. General設定
   - Launch at startup

4. About
   - Version情報

### Out of Scope

- テーマ設定（将来的に）
- 言語設定（将来的に）
- 高度な設定（キャッシュ管理等）
- ライブプレビュー（過剰）

## Detailed Requirements

### 1. モーダルデザイン

**レイアウト**: シングルページ（Figma型）
- グラスモーフィズム
- スクロール可能
- Helpモーダルと統一感

**サイズ**:
- max-w-2xl
- max-h-[80vh]

### 2. Recording設定

#### Frame Rate
- **UI**: ラジオボタン（3択）
- **選択肢**: 30fps / 60fps / 120fps
- **デフォルト**: 60fps
- **説明**: "Higher frame rate = smoother video"
- **保存**: 即座にlocalStorage

#### Quality
- **UI**: ラジオボタン（3択）
- **選択肢**: High / Medium / Low
- **デフォルト**: High
- **説明**: "Affects file size and performance"
- **保存**: 即座にlocalStorage

### 3. Storage設定

#### Save Location
- **UI**: テキスト + Changeボタン
- **デフォルト**: ~/Movies/FlowScriber
- **機能**: Tauriのdialog.openでフォルダ選択
- **保存**: 即座にlocalStorage

### 4. General設定

#### Launch at startup
- **UI**: トグルスイッチ
- **デフォルト**: false
- **機能**: Tauriのautolaunch設定
- **保存**: 即座にlocalStorage

### 5. About

- **表示**: FlowScriber v1.0.0
- **静的情報**

### 6. インタラクション

**保存フィードバック**:
- 設定変更時に小さなチェックマークアニメーション（0.3秒）
- 「Saved」テキストがフェードイン→フェードアウト

**アニメーション**:
- モーダル開閉: slide-in-from-top-4 + fade-in + zoom-in-95
- トグル: スムーズなスライド
- ラジオボタン: スケールアニメーション

## Design Principles

### シンプル + 洗練
- 過剰な装飾なし
- 必要な情報のみ
- 美しいタイポグラフィ

### 即座のフィードバック
- 変更 → 即保存 → 視覚的確認
- 待たせない

### 明確な説明
- 各設定に簡潔な説明
- 専門用語を避ける

---
**Created**: 2025-11-11
