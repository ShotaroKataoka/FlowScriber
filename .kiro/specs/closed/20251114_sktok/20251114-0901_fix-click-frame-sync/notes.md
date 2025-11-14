# Notes: クリックタイミングと動画フレームの同期ズレ修正

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-14 09:01] SPEC作成完了

ユーザーからの報告で、エクスポート時にクリックタイミングと動画フレームが約0.2秒ずれていることが判明。マーカー位置とスクショのマウス位置のズレで発覚した。

コードを調査した結果、録画開始時のAVFoundation初期化遅延が原因と特定：
- Rust側: `recording_start_time = SystemTime::now()`（録画開始命令時）
- Swift側: `recordingStartTime = Date().now`（最初のフレーム受信時）
- この2つに約0.2秒の差がある

当初は`frame_timestamps.json`を使って補正する案を検討したが、Swift側の実装を確認したところ、最初のフレームを基準0としているため、録画開始遅延が記録されていないことが判明。

解決策として、Rust側の録画開始時刻をSwift側に渡し、Swift側で最初のフレーム受信時に遅延を計算して`frame_timestamps.json`に記録する方式を採用。Rust側で`frame_timestamps.json`を読み込み、全クリックの`relative_time`を補正する。

SPEC作成完了：
- requirements.md: 問題の背景、根本原因、解決策の詳細を記載
- design.md: アーキテクチャ、データフロー、エラーハンドリングを詳細に設計
- tasks.md: 実装チェックリストを5フェーズに分けて作成

次のステップ: 実装開始

### [2025-11-14 09:13] エクスポートのバグ修正

手動テストで新たな問題を発見：
- クリックタイムスタンプの補正は正しく動作している
- TimelineCanvasでのタイムスタンプ調整も正しく動作している
- しかし、エクスポート時に調整後のサムネイルが反映されない

**原因**:
`export.rs`で`original_timestamp`のサムネイルを使用していた：
```rust
let timestamp = f.original_timestamp.unwrap_or(f.adjusted_timestamp);
```

**修正**:
`adjusted_timestamp`のサムネイルを使用するように変更：
```rust
f.adjusted_timestamp
```

これにより、ユーザーがTimelineCanvasで調整したタイムスタンプのサムネイルが正しくエクスポートされる。

ビルド成功。次のステップ: 最終確認

---
**Created**: 2025-11-14
