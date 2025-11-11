# Notes: ネイティブ動画処理への移行

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-11 11:13] SPEC作成完了 📋

**Q-SPECインタビュー結果**:
- ffmpeg依存の完全削除
- AVFoundation一択（世界レベルの品質）
- Platform abstraction layer（録画実装と統一）
- フレーム抽出 + 解像度取得

**実装方針**:
- Phase 1: Platform Abstraction Layer（1時間）
- Phase 2: macOS実装 (AVFoundation)（2-3時間）
- Phase 3: 既存コード統合（1時間）
- Phase 4: ffmpeg完全削除（30分）

**想定総時間**: 4.5-5.5時間

**参考実装**: 20251111-0915_screencapturekit-migration（録画実装）

**技術選定の理由**:
- AVAssetImageGenerator: ピクセル完璧、ハードウェアデコード
- AVAsset: 動画・画像両対応、メタデータ完全取得
- 録画実装と同じSwift FFIパターン
- Loom, ScreenFlow, CleanShot Xと同じアプローチ

次のステップ: Phase 1 Platform Abstraction Layer実装開始

---
**Created**: 2025-11-11
