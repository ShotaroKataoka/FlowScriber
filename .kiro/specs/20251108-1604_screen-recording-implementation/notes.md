# Notes: 画面録画完全実装

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 16:18] 技術選定とffmpegコマンド方式実装完了

**技術選定の経緯**:

最初はscap crateを検討したが、重要な問題を発見：
- scapはフレームキャプチャのみ（動画ファイル保存機能なし）
- MP4保存にはvideo-rs（ffmpegライブラリ）が必要
- video-rsもffmpegライブラリへの依存が必要

**最終成果物の要件**:
- DMG/MSIインストーラーでの配布
- 外部依存の最小化が望ましい
- しかし、どの方法でもffmpegは必要

**選択した方針**:
- 小SPEC-4: ffmpegコマンド方式で実装（最速で動作確認）
- Phase 3: 配布方法を再検討（バイナリ同梱 or video-rs移行）
- YAGNI原則に従い、早すぎる最適化を避ける

**実装内容**:
- `core/recorder.rs`: ffmpegコマンドでプロセス起動
- macOS: `-f avfoundation -i 1` で画面キャプチャ
- 30fps、H.264エンコード、MP4出力
- SIGINT送信で正常終了

**確認事項**:
- ✅ ffmpegインストール済み（v7.1.1）
- ✅ ビルド成功
- ⏳ 動作確認（次のステップ）

**クロスプラットフォーム対応**:
- Windows: `-f gdigrab -i desktop`
- Linux: `-f x11grab -i :0.0`
- 現時点ではmacOSのみ実装（YAGNI）

**次のステップ**: アプリ起動して録画テスト


