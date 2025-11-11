# Notes: 権限管理とOnboarding

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-11 11:47] SPEC作成完了 📋

**Q-SPECインタビュー結果**:
- 初回起動時の権限管理
- Loom, ScreenFlowと同等のUX
- 必要な権限: Screen Recording, Accessibility, Input Monitoring
- Onboarding画面でステップバイステップ案内

**実装方針**:
- Phase 1: 権限チェック機能（Rust）（1時間）
- Phase 2: Onboarding画面（React）（2時間）
- Phase 3: 権限状態管理（localStorage）（30分）
- Phase 4: 統合（App.tsx）（30分）

**想定総時間**: 4時間

**参考実装**: Loom, ScreenFlow, CleanShot X

**技術選定の理由**:
- macOS標準API使用
- システム設定へのディープリンク
- 権限取得待機（ポーリング）
- localStorage for 永続化

次のステップ: Phase 1 権限チェック機能実装開始

---
**Created**: 2025-11-11
