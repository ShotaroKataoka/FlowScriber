# Notes: edits.json永続化修正

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-11 06:36] SPEC作成 📋

Command Palette実装中（20251111-0605）に発見した問題を記録。

**問題の発見経緯**:
1. Command Paletteから"Capture Frame"実行
2. フレームが追加され、`edits.json`に保存される
3. アプリ再起動
4. 追加したフレームが消えている

**根本原因**:
- `process_session_frames`（Rust）が`clicks.json`のみ読み込み
- `edits.json`を無視している
- 手動追加フレーム、削除、調整が反映されない

**影響範囲**:
- Command Palette導入前から存在する問題
- 既存のフレーム編集機能すべてに影響

**優先度**: 高（ユーザーの編集内容が失われる）

**想定実装時間**: 1-2時間

次のステップ: Command Palette Phase 3完了後に着手

---
**Created**: 2025-11-11
