# Requirements: コマンドパレットヒント表示
**Related SPECs**: command-palette-hint-display

## Background & Context

### User Problems
- コマンドパレット（⌘K）は便利な機能だが、ショートカットキーの存在をどこにも記載していない
- ユーザーが⌘Kの存在に気づかず、機能を活用できていない
- キーボードファーストのUXを目指しているが、その入り口が見えていない

### Related Issues
- UI/UX Principles: Keyboard-First Navigation, Progressive Disclosure
- 世界最高レベルのアプリ（Raycast, Linear）を参考にした実装

## Objectives
- 全画面で統一的にコマンドパレットの存在をユーザーに認知させる
- 邪魔にならず、常に気づける控えめなヒント表示を実現
- 通知トーストとの自然な共存

## Scope

### In Scope
- 右上に常時表示される⌘Kヒントコンポーネントの作成
- 通知トーストとの位置調整ロジック
- Hover時の詳細表示
- クリック時のコマンドパレット起動
- 全画面（EmptyState, RecordingScreen, TimelineCanvas）への適用

### Out of Scope
- 初回起動時の特別なチュートリアル
- 他のショートカットキーのヒント表示
- ヘルプメニューへの記載（別SPEC）

## Detailed Requirements

### FR-1: ヒント表示
**背景**: ユーザーが⌘Kの存在に常に気づける必要がある

**要件**:
- 右上（top-4 right-4）に固定表示
- テキスト: "⌘K  Commands"
- スタイル: 半透明背景、小さいテキスト、控えめな影（shadow-md）
- 全画面で統一的に表示

### FR-2: インタラクション
**背景**: 視覚的なヒントだけでなく、クリックでも起動できるべき

**要件**:
- Hover: 少し明るく、"Open command palette"をツールチップ表示
- Click: コマンドパレットを開く（⌘Kと同じ動作）
- アニメーション: 200-300ms ease-out

### FR-3: 通知トーストとの共存
**背景**: 右上は通知トーストも表示されるエリア

**要件**:
- 通知トーストが表示された時、ヒントは自動的に下にスライド
- トーストが消えたら、ヒントは元の位置に戻る
- スムーズなアニメーション（200-300ms ease-out）
- 両方が同時に見える状態を維持

### NFR-1: パフォーマンス
- 60fps維持
- GPU acceleration使用（transform, opacity）

### NFR-2: アクセシビリティ
- キーボードフォーカス対応
- ARIA labels設定

---
**Created**: 2025-11-13
