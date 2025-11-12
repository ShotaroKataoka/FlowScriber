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

### [2025-11-12 14:42] 実装完了
Phase 1とPhase 2の実装を完了した。

**変更内容**:
1. `TimelineCanvas.tsx`: `C`キーと`Delete`キーのハンドラを追加
   - `C`/`c`: `commandCallbacks.onCaptureFrame()`を呼び出し
   - `Delete`/`Backspace`: 最も近いフレームを検索して`commandCallbacks.onDeleteFrame(closestFrame.id)`を呼び出し
   
2. `commands.ts`: `ArrowLeft`, `ArrowRight`アイコンをインポートし、`←`/`→`コマンドを追加
   - `onRewind`, `onForward`パラメータを追加
   - "Rewind 0.1s" / "Forward 0.1s" コマンドを追加

3. `App.tsx`: `createCommands`呼び出しに空実装のコールバックを追加
   - 実際の動作はTimelineCanvasで既に実装済み

**実装のポイント**:
- `Delete`と`Backspace`の両方に対応（macOSではBackspaceキーがDelete）
- 大文字小文字両方に対応（`c`と`C`）
- 既存のコールバック機構を活用してコードの重複を避けた

次はテストフェーズ。

---
**Created**: 2025-11-12
