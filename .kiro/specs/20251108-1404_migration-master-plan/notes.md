# Notes: FlowScriber技術スタック移行 - マスタープラン

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 14:04] 大SPEC作成

FlowScriberの技術スタック移行を検討するマスタープランを作成。

**背景**:
- CustomTkinterの制限を経験（大量画像表示で130枚前後が限界）
- UIの古臭さ
- 将来の拡張性への懸念

**重要な決定事項**:
1. **AI開発**: 開発速度・スキルは考慮不要
2. **クロスプラットフォーム希望**: Mac + Windows対応
3. **必須機能**: 画面録画、クリック検知、マイク録音

**SPEC構造**:
- 大SPEC: 全体計画とPhase 1の詳細定義
- Phase 1: 調査・評価（確定）
- Phase 2以降: 骨格のみ定義、詳細は小SPEC-3で確定

**候補技術**:
1. Tauri (Rust + Web)
2. Flutter (Dart)
3. Electron (再検討)

**次のステップ**:
小SPEC-1（技術選定調査）を作成して調査開始

---
**Created**: 2025-11-08
