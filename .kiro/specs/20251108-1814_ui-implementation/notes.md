# Notes: UI実装

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 18:16] SPEC作成完了
requirements.md, design.md, tasks.mdを作成しました。

**実装方針**:
- Phase 1: TailwindCSS + デザインシステム構築
- Phase 2: レイアウト + 状態管理
- Phase 3: 各ページ実装
- Phase 4: 統合・調整

**デザインコンセプト**:
- Glassmorphism + AWS Orange + ダークグレー
- Apple品質のモダンなUI
- 一貫したデザイン言語

次のステップ: Phase 1の実装開始

### [2025-11-08 18:30] Phase 1完了
TailwindCSSのセットアップと共通コンポーネントを作成しました。

**実装内容**:
- TailwindCSS + PostCSS導入
- カラーパレット設定（Glassmorphism + AWS Orange）
- 共通コンポーネント作成:
  - Button (primary/secondary variants)
  - Card (glassmorphic style)
  - Modal (backdrop + ESC key support)
  - Checkbox (custom styled)

**技術的な決定**:
- `npx tailwindcss init`が動作しなかったため、手動でconfig作成
- index.cssをTailwindディレクティブに完全置き換え
- glass-card, glass-hoverをutilityクラスとして定義

次のステップ: Phase 2（レイアウト + 状態管理）の実装

### [2025-11-08 18:35] Phase 2 & 3完了
レイアウト、状態管理、全ページを実装しました。

**Phase 2実装内容**:
- AppLayout: メインコンテンツ + TabNavigation
- TabNavigation: 4つのタブ、アクティブ状態、disabled制御
- useNavigation: ページ遷移管理
- useProject: プロジェクト選択管理

**Phase 3実装内容**:
- ProjectsPage: プロジェクト一覧 + 新規作成モーダル
- RecordPage: 録画中UI（タイマー、クリック回数、停止ボタン）
- SelectPage: 動画プレイヤー + スクショリスト（左右分割）
- ExportPage: スクショグリッド + オプション + 進行状況 + 拡大モーダル

**App.tsx統合**:
- 全ページをAppLayoutで統合
- ページ遷移ロジック実装
- プロジェクト選択時の自動遷移

次のステップ: Phase 4（統合・調整）とテスト

### [2025-11-08 18:38] TailwindCSS v4対応
開発サーバー起動時にTailwindCSS v4の互換性問題が発覚し、修正しました。

**問題**:
- `@tailwind` ディレクティブがv4で非推奨
- PostCSSプラグインが`@tailwindcss/postcss`に移動
- `@layer`構文がv4で変更

**解決策**:
1. `@tailwindcss/postcss`をインストール
2. `postcss.config.js`を更新
3. `index.css`を`@import "tailwindcss"`に変更
4. カスタムスタイルを通常のCSSで記述

**学び**:
- TailwindCSS v4は大きな破壊的変更あり
- 公式ドキュメントの確認が重要
- Viteプラグイン(`@tailwindcss/vite`)の方がPostCSSより推奨

**追加アクション**:
- `.kiro/steering/tailwindcss-v4.md`を作成
- v3→v4の主要な変更点をドキュメント化
- ベストプラクティスをまとめた

次のステップ: 開発サーバーで動作確認

---
**Created**: 2025-11-08
