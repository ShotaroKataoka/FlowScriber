# Notes: マルチディスプレイ対応 - Visual Display Picker

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-13 11:20] SPEC作成完了

Q-SPECフレームワークに従って、マルチディスプレイ対応のSPECを作成した。

**ヒアリングのポイント**:
- 最初はドロップダウンを提案したが、sktokさんから「プレビューして選べると嬉しい」という要望
- 世界を獲るためには、CleanShot X レベルの洗練されたUXが必要と判断
- レイアウトシフトを避けるため、Modal + Overlay パターンを採用
- Progressive Disclosure の原則に従い、ボタン → Modal の2段階表示

**技術的な決定**:
- 永続化: localStorage ではなく Tauri Store を使用（既存の設定管理と統合）
- ディスプレイ変更対応: 起動時 + EmptyState表示時に再検出、録画中は無視
- フォールバック: 保存ID → メインディスプレイ → 最初のディスプレイ

**UI/UX の工夫**:
- シングルディスプレイ時はボタン非表示（不要なUIを見せない）
- プレビュー画像で視覚的に選択（解像度だけでは分かりにくい）
- Stagger animation でカードを順番に表示（心地よいリズム）
- レイアウトシフトなし（CLS = 0）

**次のステップ**:
1. Backend: DisplayManager 実装（macOS ScreenCaptureKit API）
2. Frontend: useDisplays hook 実装
3. UI Components: DisplayCard, DisplayPickerModal, DisplayButton
4. Integration: EmptyState に統合

---
**Created**: 2025-11-13
