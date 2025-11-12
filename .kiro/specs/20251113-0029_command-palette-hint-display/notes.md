# Notes: コマンドパレットヒント表示

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-13 00:29] SPEC作成完了
Q-SPECフレームワークに従ってインタビューを実施し、コマンドパレットヒント表示のSPECを作成した。

**決定事項**:
- 全画面で統一的にヒント表示
- 右上固定（top-4 right-4）
- 通知トーストとの共存（縦に並ぶ）
- Raycast/Linearスタイルの控えめなデザイン

**技術選択**:
- MutationObserverでToast表示検知
- グローバルイベントでコマンドパレット起動
- CSS Transitionでスムーズなアニメーション

次のステップ: Phase 1の実装開始。

---
**Created**: 2025-11-13
