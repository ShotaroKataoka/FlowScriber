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

### [2025-11-13 00:33] Phase 1-3 実装完了
CommandPaletteHintコンポーネントを実装し、全画面に統合した。

**実装内容**:
1. CommandPaletteHint.tsx作成
   - MutationObserverでToast検知
   - グローバルKeyboardEventでコマンドパレット起動
   - アクセシビリティ対応（role, aria-label, keyboard navigation）
   
2. Toast.tsxに `data-toast` 属性追加
   - MutationObserverの検知対象として使用
   
3. App.tsxに統合
   - CommandPaletteと同じレベルに配置
   - 全画面で表示される

**技術的な発見**:
- KeyboardEventに `bubbles: true` を指定することで、既存のCommandPaletteのリスナーが正しく反応する
- MutationObserverは `childList: true, subtree: true` で全体を監視
- CSS Transitionで `top-4` → `top-[88px]` の切り替えがスムーズ

次のステップ: Phase 4のテスト実施。

---
**Created**: 2025-11-13
