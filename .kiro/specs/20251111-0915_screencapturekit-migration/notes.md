# Notes: ScreenCaptureKit移行

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-11 09:15] SPEC作成完了 📋

**Q-SPECインタビュー結果**:
- macOS専用で世界最高品質を目指す
- ScreenCaptureKit + VideoToolbox
- ffmpeg依存の排除
- 配布可能なアプリの実現

**実装方針**:
- Phase 1: 技術調査（2-3時間）
- Phase 2: 実装方針決定（1時間）
- Phase 3: 実装（4-6時間）
- Phase 4: 統合テスト（1-2時間）

**想定総時間**: 8-12時間（1-2日）

**競合アプリ**:
- Loom: 瞬時起動、高品質、軽量
- ScreenFlow: プロ向け、高機能
- CleanShot X: 軽量、高速、macOS最適化

**目標品質**:
- 動画品質: 1080p, 30fps, 5Mbps
- CPU使用率: < 30%
- メモリ使用量: < 500MB
- 録画開始: < 500ms

次のステップ: Phase 1 技術調査開始

---
**Created**: 2025-11-11
