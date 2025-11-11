# Requirements: Command Palette Completion

**Related SPECs**: command-palette-completion

## Background & Context

### User Problems

コマンドパレットが未完成の状態です：
- デザインが世界水準に達していない
- 一部の機能が未実装（Search Projects, Settings, Help）
- 視覚的フィードバックが弱い

世界標準のアプリ（Linear, Raycast, Spotlight）と比較して、完成度が低い状態です。

### Related Issues

- ユーザー体験の一貫性
- キーボード中心のワークフロー
- プロフェッショナルな印象

## Objectives

コマンドパレットを世界水準のクオリティラインで完成させる。

## Scope

### In Scope

**Phase 1: デザイン洗練化**
1. グラスモーフィズム強化
2. アイコンアニメーション
3. 選択状態の視覚的フィードバック強化
4. Recent/Commandsセクションのデザイン改善
5. キーボードショートカット表示の改善

**Phase 2: 機能完成**
1. Search Projects実装
2. Settings表示（既存のダイアログ呼び出し）
3. Help表示（情報モーダル）
4. コマンドのcontext別フィルタリング確認

### Out of Scope

- 新しいコマンドの追加（既存コマンドの完成に集中）
- 高度な検索機能（ファジー検索等）
- コマンド履歴の永続化

## Detailed Requirements

### Phase 1: デザイン洗練化

#### 1. パレット全体
- グラスモーフィズム強化（backdrop-blur-xl）
- より深い影（0_20px_60px）
- スムーズなアニメーション（slide-in, fade-in）

#### 2. コマンドアイテム
- ホバー時のグロー効果
- 選択時のアクセントカラー強調
- アイコンのスケールアニメーション
- 実行中のローディング表示

#### 3. セクション
- Recent/Commandsの視覚的区別
- セクションヘッダーのデザイン改善

#### 4. キーボードショートカット
- より目立つ表示
- アクセントカラーの活用

### Phase 2: 機能完成

#### 1. Search Projects
- EmptyStateの検索機能と連携
- プロジェクト一覧を表示
- 選択でプロジェクトを開く

#### 2. Settings
- 既存のSettingsDialogを呼び出し
- コマンドパレットを閉じてから表示

#### 3. Help
- キーボードショートカット一覧を表示
- モーダルまたはトースト

#### 4. コマンドフィルタリング
- 現在のscreenに応じたコマンドのみ表示
- globalコマンドは常に表示

## Design Principles

### 世界標準の参考
- **Linear**: 美しいグラスモーフィズム、スムーズなアニメーション
- **Raycast**: 高速な検索、明確な視覚的フィードバック
- **Spotlight**: シンプルで直感的、キーボード中心

### 統一感
- TimelineHeaderと同じデザイン言語
- グラスモーフィズム、グロー効果、スムーズなアニメーション

---
**Created**: 2025-11-11
