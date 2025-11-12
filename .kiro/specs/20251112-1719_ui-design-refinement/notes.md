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

### [2025-11-12 18:03] Delete Button Research & Implementation
世界トップクラスのアプリの削除ボタンデザインを調査し、ProjectCardの削除ボタンを改善した。

**調査結果**:
- Gmail: Undo Snackbar（即座に削除、5-10秒でUndo可能）
- Notion: Soft Delete（Trashフォルダに移動、後で復元可能）
- Instagram: Confirmation + 30日間の復元期間
- Figma: 確認なし、Undo History

**削除ボタンのベストプラクティス**:
1. アイコンのみ（背景なし or 最小限）
2. Trash Icon（ゴミ箱）が標準（赤い"X"は「閉じる」と混同）
3. 段階的な視覚フィードバック（デフォルト透明 → カードホバーで表示 → ボタンホバーで色変化）

**実装内容**:
- 背景削除（デフォルトは透明）
- text-white/60 → hover:text-status-error（色変化）
- hover:bg-status-error/10（薄い背景）
- hover:scale-110（小さな拡大）
- rounded-md、p-1.5（コンパクト）
- top-3 right-3（余白調整）

**次のステップ**: EmptyState.tsxの確認

---
**Created**: 2025-11-12
