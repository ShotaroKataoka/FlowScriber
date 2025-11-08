# Notes: 画面録画完全実装

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 16:27] 画面録画実装完了！

**動作確認成功**:
- ✅ 録画開始/停止が正常に動作
- ✅ MP4ファイルが保存される（3.8MB）
- ✅ 録画内容が正常に再生可能

**実装内容**:
- ffmpegコマンド方式で実装
- macOS: `-f avfoundation -i 1` で画面キャプチャ
- 30fps、H.264エンコード、MP4出力
- 標準入力に`q`を送信して正常終了

**解決した問題**:
1. **Stop Recordingが反応しない**: SIGINTではなく、標準入力に`q`を送信する方式に変更
2. **アプリが再起動する**: 録画ファイルの保存先を`src-tauri/`の外（`../recordings/`）に変更

**技術選定の結論**:
- scap + video-rsではなく、ffmpegコマンド方式を採用
- 理由: 最速で動作確認でき、クロスプラットフォーム対応可能
- 配布時の対応は Phase 3 で決定（ffmpegバイナリ同梱 or video-rs移行）

**成果物**:
- `core/recorder.rs`: ScreenRecorder実装
- `commands/recording.rs`: Tauriコマンド
- `models/recording.rs`: データ構造
- 録画ファイル: `poc-tauri/recordings/recording_20251108_162621.mp4`

**次のステップ**: 小SPEC-5（クリック検知完全実装）


