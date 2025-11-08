# Notes: 動画処理実装

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 16:55] SPEC作成

**背景**:
- Python実装でフレームドロップ問題を経験
- 解決策: フレームタイムスタンプ記録 + 最近傍フレーム検索
- Tauri実装でも同じ知見を活かす

**設計判断**:
- **相対時刻アプローチを採用**
- 理由: ffmpegコマンド方式では実時間タイムスタンプを取得できない
- 録画開始時刻を記録し、クリックタイムスタンプから相対時刻を計算

**技術的課題**:
- ffprobeでは動画内の相対時刻しか取得できない（Unix timestampは不可）
- 解決策: 録画開始時刻 + 相対時刻で対応

### [2025-11-08 17:04] 実装開始

**Phase 1-3完了**:
- ✅ Models Layer: `ClickEvent`に`relative_time`追加、`FrameInfo`作成
- ✅ Core Layer: `SessionManager`と`ClickDetector`更新、`VideoProcessor`作成
- ✅ Commands Layer: `process_session_frames`コマンド作成

**実装内容**:
- `SessionManager.start()`で録画開始時刻を記録
- `ClickDetector.start_with_time()`で開始時刻を渡す
- クリック検知時に相対時刻を計算: `current_time - start_time`
- `VideoProcessor`でffmpegを使用してフレーム抽出とサムネイル生成

### [2025-11-08 17:10] デバッグ: SessionId問題

**問題**:
- UIから`sessionId`が`"s"`（最初の1文字）しか渡されない
- 原因: `SessionId(String)`はtuple structで、`{"0": "session_..."}`としてシリアライズされる
- UIで`session_id[0]`としてアクセスしていたが、文字列の最初の文字を取得していた

**解決策**:
- `SessionId`に`#[serde(transparent)]`を追加
- これにより`SessionId`は文字列として直接シリアライズされる
- UIで`session_id`として直接アクセス可能

### [2025-11-08 17:15] デバッグ: ffmpegコマンド順序

**問題**:
- フレーム抽出が失敗（ファイルが作成されない）
- 最初は`-ss`を`-i`の前に配置していた

**試行錯誤**:
1. `-ss`を`-i`の前: 失敗（Output file is empty）
2. `-ss`を`-i`の後: 同じく失敗

**根本原因**:
- クリックの`relative_time`が動画の長さを超えていた
- 例: クリック0.683秒、動画0.533秒
- 理由: クリック後に録画を停止したため、そのクリックのフレームが録画されていない

**解決策**:
- ffprobeで動画の長さを取得
- `relative_time`が動画の長さを超える場合は、最後から0.1秒前にclamp
- これにより、動画の範囲内でフレームを抽出

### [2025-11-08 17:23] 実装完了

**動作確認結果**:
- ✅ 4クリック → 4フレーム抽出成功
- ✅ 4サムネイル生成成功
- ✅ 動画長さ超過時のclamp処理が動作
- ✅ 相対時刻アプローチが正常に機能

**生成されたファイル**:
```
session_20251108_172224/thumbnails/
├── frame_0.549.png (531KB)
├── frame_1.271.png (531KB)
├── frame_2.832.png (1.1MB)
├── frame_4.713.png (619KB) ← clampされた
├── thumb_frame_0.549.png (8.7KB)
├── thumb_frame_1.271.png (8.7KB)
├── thumb_frame_2.832.png (11KB)
└── thumb_frame_4.713.png (8.8KB)
```

**技術的発見**:
1. **相対時刻アプローチの有効性**:
   - ffmpegコマンド方式でも相対時刻で十分正確
   - 短時間録画ではフレームドロップの影響は小さい

2. **動画長さ超過の対応**:
   - クリック後に録画停止すると、そのクリックのフレームが録画されない
   - clamp処理で最後のフレームを使用することで対応

3. **ffmpegコマンドの順序**:
   - `-ss`を`-i`の後に置くことで正確なシーク
   - ただし、動画の範囲内である必要がある

**Python実装との比較**:
- Python: 各フレームの実時間タイムスタンプを記録
- Tauri: 相対時刻アプローチ
- 両方とも正常に動作するが、アプローチが異なる

**フレームドロップ問題の検証**:
- 今回のテスト（4.5秒録画）ではフレームドロップは観測されず
- 長時間録画での検証が必要
- 問題が発生した場合は、ffmpeg進捗パースまたはscap移行を検討

**所要時間**: 約1時間

**次のステップ**:
- コミット
- SPECクローズ
- 小SPEC-8（UI実装）へ進む

---
**Created**: 2025-11-08
