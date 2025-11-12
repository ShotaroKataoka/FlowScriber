# Notes: UI Design Refinement

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-12 17:19] SPEC Created
Q-SPEC Frameworkに従ってインタビューを実施し、UI Design RefinementのSPECを作成した。

**背景**:
- ProjectCardやButtonのデザインが世界トップクラス（Linear、Notion、Figma）レベルに達していない
- グラデーション、ホバー効果が派手すぎる
- デザインの一貫性が不足

**決定事項**:
1. カラー戦略: Accent（オレンジ）1色 + Semantic Colors（赤/緑/青）
2. Button: 白背景、グラデーション削除、rounded-lg
3. ProjectCard: 控えめなホバー効果（-translate-y-1）、rounded-2xl
4. Animation: 250ms統一

**次のステップ**: 実装開始

### [2025-11-12 18:05] EmptyState.tsx Animation Timing Update
EmptyState.tsxのStart Recordingボタンのアニメーションタイミングを統一した。

**変更内容**:
- duration: 200ms → 250ms（2箇所）
- 既にButtonコンポーネントと同じスタイル（bg-white、rounded-lg、hover:-translate-y-1）を使用していた

**実装完了**: Button.tsx、ProjectCard.tsx、EmptyState.tsx
**次のステップ**: テスト実施

---
**Created**: 2025-11-12
