# Requirements: TimelineCanvas Keyboard Shortcuts Implementation

## Background & Context

### User Problems
- コマンドパレットに表示されているショートカット（`C`, `Delete`）が実装されていない
- 実装されているショートカット（`←`, `→`）がコマンドパレットに表示されていない
- ユーザーがコマンドパレットを見ても実際の動作と一致しない

### Related Issues
- コマンドパレット: `src/components/CommandPalette/commands.ts`
- TimelineCanvas実装: `src/components/pages/TimelineCanvas.tsx` (159-254行目)

## Objectives
コマンドパレット表示と実装の齟齬を解消し、一貫したキーボードショートカット体験を提供する

## Scope

### In Scope
- `C`キー: 現在時刻でフレームを手動追加
- `Delete`キー: 最も近いフレーム（オレンジ枠）を削除
- `←`/`→`キー: コマンドパレットに表示を追加

### Out of Scope
- Undo/Redo機能（将来的な改善として別SPEC）
- その他の新規ショートカット追加

## Detailed Requirements

### 1. `C`キー - フレーム手動追加
**背景**: 録画中のクリック以外にも、編集中に任意のタイミングでフレームを追加したい

**要件**:
- 現在の再生時刻でフレームを追加
- 既存の`onCaptureFrame`コールバックを呼び出す
- 入力フィールドフォーカス時は無視

### 2. `Delete`キー - フレーム削除
**背景**: 不要なフレームを素早く削除したい

**要件**:
- 現在時刻に最も近いフレーム（オレンジ枠）を削除
- 既存の削除ロジックを使用（edits.jsonに記録）
- 入力フィールドフォーカス時は無視

**削除対象の判定**:
- Frame Cardのハイライトロジックと同じ
- Orange border = Closest frame to current time

### 3. `←`/`→`キー - コマンドパレット表示
**背景**: 実装済みだがコマンドパレットに表示されていない

**要件**:
- `commands.ts`に追加
- ショートカット表示: `←` / `→`
- ラベル: "Rewind 0.1s" / "Forward 0.1s"

---
**Created**: 2025-11-12
