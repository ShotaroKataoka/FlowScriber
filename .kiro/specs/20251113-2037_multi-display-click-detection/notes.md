# Notes: マルチディスプレイ対応クリック検知

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-13 20:37] SPEC作成

**背景**:
- PowerPointエクスポート時にクリック位置に図形を挿入している
- 現在は画面全体の絶対座標のみを記録
- マルチディスプレイ環境で座標が不正確

**要件確認**:
- 録画ディスプレイ内での相対座標が必要
- 録画ディスプレイ外のクリックをフレーム生成するか設定可能に

**設計方針**:
- ClickEvent に display_id, display_width, display_height 追加
- Session に recording_display_id, recording_display_width, recording_display_height 追加
- クリック検知時に macOS NSScreen API でディスプレイ特定
- フレーム生成時に録画ディスプレイとクリックディスプレイを比較

**影響範囲調査**:
- 🔴 High Impact: click_detector.rs, session_manager.rs, video_processor.rs, pptx_generator.rs
- 🟡 Medium Impact: models/click.rs, models/session.rs, Settings
- 🟢 Low Impact: Frontend (TimelineCanvas)

**技術的考慮**:
- 後方互換性: `#[serde(default)]` でデフォルト値設定
- Swift bridge: DisplayManagerBridge.swift に `swift_get_display_at_point` 追加
- パフォーマンス: ディスプレイ特定は O(n) だが、通常 1-3 個なので問題なし

**次のステップ**:
- Phase 1: データ構造の拡張から開始
- 既存コードの詳細確認が必要（特に pptx_generator.rs）

---
**Created**: 2025-11-13
