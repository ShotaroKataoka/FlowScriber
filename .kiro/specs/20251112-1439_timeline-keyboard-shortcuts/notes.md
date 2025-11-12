# Notes: TimelineCanvas Keyboard Shortcuts Implementation

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-12 14:39] SPEC作成完了
コマンドパレットと実装の齟齬を解消するSPECを作成した。

**調査結果**:
- コマンドパレットに`C`, `Delete`が表示されているが未実装
- TimelineCanvasに`←`, `→`が実装されているがコマンドパレットに未表示
- 削除対象はオレンジ枠（現在時刻に最も近いフレーム）

**実装方針**:
- Undo機能は今回スコープ外（YAGNIの原則）
- 既存のコールバック（`onCaptureFrame`, `onDeleteFrame`）を活用
- 入力フィールドフォーカス時は無視（既存実装と同様）

次は実装フェーズに進む。

---
**Created**: 2025-11-12
